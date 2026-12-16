-- KOINÉO — 0011 : premier paramétrage du compte, options d'articles (tailles…), agenda et rendez-vous.
-- Peut être relancé sans risque.

-- ─── Profil : questions d'accueil ───
alter table public.profiles add column if not exists onboarded_at timestamptz;
alter table public.profiles add column if not exists goals text[] not null default '{}';
alter table public.profiles add column if not exists activity text check (char_length(activity) <= 200);
alter table public.profiles add column if not exists revenue_estimate text;
alter table public.profiles add column if not exists heard_from text check (char_length(heard_from) <= 100);
-- Les comptes créés avant cette mise à jour ne repassent pas par l'accueil.
update public.profiles set onboarded_at = coalesce(onboarded_at, created_at) where created_at < now() - interval '1 minute' and onboarded_at is null;

-- ─── Articles : options (tailles, pointures, couleurs…) ───
-- [{ "name": "Taille", "values": ["S", "M", "L"] }]
alter table public.products add column if not exists options jsonb not null default '[]'::jsonb;
alter table public.order_items add column if not exists variant text check (char_length(variant) <= 120);

-- ─── Agenda du vendeur ───
-- availability : { "1": ["09:00-12:00", "14:00-18:00"], … } (1 = lundi … 7 = dimanche)
alter table public.shops add column if not exists availability jsonb not null default '{}'::jsonb;
alter table public.shops add column if not exists slot_minutes int not null default 60 check (slot_minutes between 15 and 480);
alter table public.shops add column if not exists booking_mode text not null default 'demande' check (booking_mode in ('demande', 'direct'));
alter table public.shops add column if not exists booking_notice_hours int not null default 24 check (booking_notice_hours between 0 and 720);

create table if not exists public.bookings (
  id          uuid primary key default gen_random_uuid(),
  shop_id     uuid not null references public.shops on delete cascade,
  product_id  uuid references public.products on delete set null,
  buyer_id    uuid not null default auth.uid() references public.profiles on delete cascade,
  title       text not null default '',
  starts_at   timestamptz not null,
  note        text check (char_length(note) <= 1000),
  seller_note text check (char_length(seller_note) <= 1000),
  status      text not null default 'demandee' check (status in ('demandee', 'acceptee', 'refusee', 'annulee', 'payee', 'terminee')),
  created_at  timestamptz not null default now()
);
create index if not exists bookings_shop_idx on public.bookings (shop_id, starts_at);
create index if not exists bookings_buyer_idx on public.bookings (buyer_id, starts_at);
-- Un créneau ne peut être pris qu'une fois.
create unique index if not exists bookings_slot_unique on public.bookings (shop_id, starts_at) where status in ('demandee', 'acceptee', 'payee');
alter table public.order_items add column if not exists booking_id uuid references public.bookings on delete set null;

-- Règles : à la création, on remplit la boutique et le statut selon le mode du vendeur ;
-- ensuite, le client peut seulement annuler, le vendeur accepte, refuse ou termine.
create or replace function public.protect_booking() returns trigger language plpgsql security definer set search_path = public as $$
declare p record; s record; is_owner boolean;
begin
  if auth.role() = 'service_role' then return new; end if;
  if tg_op = 'INSERT' then
    select * into p from products where id = new.product_id and active and kind = 'prestation';
    if p is null then raise exception 'Prestation introuvable'; end if;
    select * into s from shops where id = p.shop_id and status = 'active' and published;
    if s is null then raise exception 'Cette boutique n''est pas ouverte'; end if;
    if s.owner_id = auth.uid() then raise exception 'C''est votre propre prestation'; end if;
    if new.starts_at < now() + make_interval(hours => s.booking_notice_hours) then raise exception 'Ce créneau est trop proche, choisissez-en un autre'; end if;
    new.shop_id := s.id; new.title := p.title; new.buyer_id := auth.uid(); new.seller_note := null;
    new.status := case when s.booking_mode = 'direct' then 'acceptee' else 'demandee' end;
    return new;
  end if;
  -- UPDATE
  if new.shop_id <> old.shop_id or new.buyer_id <> old.buyer_id or new.product_id is distinct from old.product_id or new.title <> old.title then raise exception 'Modification non autorisée'; end if;
  select owner_id = auth.uid() into is_owner from shops where id = old.shop_id;
  if is_owner or public.is_staff() then
    new.note := old.note;
    if new.starts_at <> old.starts_at and old.status not in ('demandee', 'acceptee') then new.starts_at := old.starts_at; end if;
    if new.status <> old.status and not (
      (old.status = 'demandee' and new.status in ('acceptee', 'refusee')) or
      (old.status = 'acceptee' and new.status in ('refusee', 'annulee')) or
      (old.status = 'payee' and new.status = 'terminee')) then new.status := old.status; end if;
  elsif old.buyer_id = auth.uid() then
    new.seller_note := old.seller_note; new.starts_at := old.starts_at;
    if new.status <> old.status and not (old.status in ('demandee', 'acceptee') and new.status = 'annulee') then new.status := old.status; end if;
  else
    raise exception 'Modification non autorisée';
  end if;
  return new;
end $$;
drop trigger if exists bookings_protect on public.bookings;
create trigger bookings_protect before insert or update on public.bookings for each row execute function public.protect_booking();
drop trigger if exists bookings_no_contact on public.bookings;
create trigger bookings_no_contact before insert or update on public.bookings for each row execute function public.no_contact('note', 'seller_note');

alter table public.bookings enable row level security;
drop policy if exists "mes rendez-vous" on public.bookings;
drop policy if exists "je demande un rendez-vous" on public.bookings;
drop policy if exists "je gère mes rendez-vous" on public.bookings;
create policy "mes rendez-vous" on public.bookings for select to authenticated using (buyer_id = auth.uid() or exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()) or public.is_staff());
create policy "je demande un rendez-vous" on public.bookings for insert to authenticated with check (true);
create policy "je gère mes rendez-vous" on public.bookings for update to authenticated using (buyer_id = auth.uid() or exists (select 1 from shops s where s.id = shop_id and s.owner_id = auth.uid()) or public.is_staff());
grant select, insert, update on public.bookings to authenticated;
grant all on public.bookings to service_role;

-- Créneaux déjà pris d'une boutique (sans dire par qui), pour l'affichage de l'agenda public.
create or replace function public.taken_slots(shop uuid) returns setof timestamptz language sql stable security definer set search_path = public as $$
  select starts_at from bookings where shop_id = shop and status in ('demandee', 'acceptee', 'payee') and starts_at > now();
$$;
grant execute on function public.taken_slots(uuid) to anon, authenticated;
-- KOINÉO — 0012 : commission de 8 % nette, frais Stripe et frais de virement à la charge du vendeur.
-- Peut être relancé sans risque.
alter table public.marketplace_settings add column if not exists pass_stripe_fees boolean not null default true;
alter table public.marketplace_settings add column if not exists payout_fee_cents int not null default 100 check (payout_fee_cents between 0 and 2000);
alter table public.order_shops add column if not exists stripe_fee_cents int not null default 0;
alter table public.payout_requests add column if not exists fee_cents int not null default 0;
update public.marketplace_settings set fee_percent = 8, pass_stripe_fees = true, updated_at = now() where id = 1;
-- KOINÉO — 0013 : frais de service payés par le client (par défaut), au choix de chaque vendeur.
-- Le client paie les frais Stripe estimés + la commission KOINÉO. Peut être relancé sans risque.
alter table public.marketplace_settings add column if not exists stripe_pct numeric(4,2) not null default 1.5 check (stripe_pct between 0 and 10);
alter table public.marketplace_settings add column if not exists stripe_fixed_cents int not null default 25 check (stripe_fixed_cents between 0 and 200);
alter table public.shops add column if not exists fees_payer text not null default 'client' check (fees_payer in ('client', 'vendeur'));
alter table public.order_shops add column if not exists service_cents int not null default 0;
alter table public.orders add column if not exists service_cents int not null default 0;
update public.marketplace_settings set fee_percent = 3, updated_at = now() where id = 1;
