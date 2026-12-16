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
-- KOINÉO — 0014 : avis clients, signalements, site premium des vendeurs, journal des e-mails.
-- Le script peut être relancé sans risque.

-- ─── 1. Avis sur les boutiques (seulement après une commande remise) ───
create table if not exists public.shop_reviews (
  id             uuid primary key default gen_random_uuid(),
  order_shop_id  uuid not null unique references public.order_shops on delete cascade,
  shop_id        uuid not null references public.shops on delete cascade,
  author_id      uuid not null default auth.uid() references public.profiles on delete cascade,
  author_name    text,
  rating         int not null check (rating between 1 and 5),
  comment        text check (char_length(comment) <= 1500),
  reply          text check (char_length(reply) <= 1000),
  replied_at     timestamptz,
  hidden         boolean not null default false,
  created_at     timestamptz not null default now()
);
create index if not exists shop_reviews_shop on public.shop_reviews (shop_id, created_at desc);

create or replace function public.can_review(p uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from order_shops os join orders o on o.id = os.order_id
                 where os.id = p and o.buyer_id = auth.uid() and o.status = 'payee' and os.status = 'livree');
$$;

-- Ce qui ne vient pas du navigateur : boutique, auteur et nom affiché sont relus ; chacun ne modifie que sa partie.
create or replace function public.protect_review() returns trigger language plpgsql security definer set search_path = public as $$
declare owner uuid;
begin
  if auth.role() = 'service_role' then return new; end if;
  if tg_op = 'INSERT' then
    new.author_id := auth.uid();
    select os.shop_id into new.shop_id from order_shops os where os.id = new.order_shop_id;
    select split_part(public_name, ' ', 1) into new.author_name from profiles where id = auth.uid();
    new.reply := null; new.replied_at := null; new.hidden := false;
    return new;
  end if;
  select owner_id into owner from shops where id = old.shop_id;
  new.id := old.id; new.order_shop_id := old.order_shop_id; new.shop_id := old.shop_id;
  new.author_id := old.author_id; new.author_name := old.author_name; new.created_at := old.created_at;
  if public.is_staff() then return new; end if;
  new.hidden := old.hidden;
  if auth.uid() = old.author_id then
    new.reply := old.reply; new.replied_at := old.replied_at;
  elsif auth.uid() = owner then
    new.rating := old.rating; new.comment := old.comment;
    if new.reply is distinct from old.reply then new.replied_at := now(); else new.replied_at := old.replied_at; end if;
  else
    return old;
  end if;
  return new;
end $$;
drop trigger if exists protect_review on public.shop_reviews;
create trigger protect_review before insert or update on public.shop_reviews for each row execute function public.protect_review();
drop trigger if exists shop_reviews_no_contact on public.shop_reviews;
create trigger shop_reviews_no_contact before insert or update on public.shop_reviews for each row execute function public.no_contact('comment', 'reply');

alter table public.shop_reviews enable row level security;
drop policy if exists "avis visibles" on public.shop_reviews;
drop policy if exists "j'écris un avis" on public.shop_reviews;
drop policy if exists "je modifie mon avis ou je réponds" on public.shop_reviews;
drop policy if exists "je retire mon avis" on public.shop_reviews;
create policy "avis visibles" on public.shop_reviews for select using (not hidden or author_id = auth.uid() or public.owns_shop(shop_id) or public.is_staff());
create policy "j'écris un avis" on public.shop_reviews for insert to authenticated with check (author_id = auth.uid() and public.can_review(order_shop_id));
create policy "je modifie mon avis ou je réponds" on public.shop_reviews for update to authenticated using (author_id = auth.uid() or public.owns_shop(shop_id) or public.is_staff());
create policy "je retire mon avis" on public.shop_reviews for delete to authenticated using (author_id = auth.uid() or public.is_staff());
grant select on public.shop_reviews to anon;
grant select, insert, update, delete on public.shop_reviews to authenticated;
grant all on public.shop_reviews to service_role;

-- ─── 2. Signalements (table existante, complétée) ───
alter table public.reports add column if not exists details text check (char_length(details) <= 1000);
alter table public.reports add column if not exists url text check (char_length(url) <= 500);
alter table public.reports add column if not exists note text;
create or replace function public.protect_report() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_staff() or auth.role() = 'service_role' then return new; end if;
  new.reporter_id := auth.uid(); new.status := 'ouvert'; new.note := null;
  return new;
end $$;
drop trigger if exists protect_report on public.reports;
create trigger protect_report before insert on public.reports for each row execute function public.protect_report();
grant select, insert, update on public.reports to authenticated;
grant all on public.reports to service_role;

-- ─── 3. Site premium du vendeur (modèle, couleurs, sections, galerie, FAQ) ───
alter table public.shops add column if not exists site jsonb;
alter table public.shops drop constraint if exists shops_site_size;
alter table public.shops add constraint shops_site_size check (site is null or pg_column_size(site) < 60000);

create or replace function public.site_text(s jsonb) returns text language sql immutable as $$
  select concat_ws(' ', s -> 'hero' ->> 'title', s -> 'hero' ->> 'subtitle', s -> 'hero' ->> 'cta', s ->> 'about', s ->> 'hours',
    (select string_agg(coalesce(x ->> 'q', '') || ' ' || coalesce(x ->> 'a', ''), ' ')
       from jsonb_array_elements(case when jsonb_typeof(s -> 'faq') = 'array' then s -> 'faq' else '[]'::jsonb end) x));
$$;
create or replace function public.site_no_contact() returns trigger language plpgsql as $$
begin
  if new.site is not null and (tg_op = 'INSERT' or new.site is distinct from old.site) and public.has_contact(public.site_text(new.site)) then
    raise exception 'Pour la sécurité de tous, les numéros de téléphone, e-mails et liens de messagerie ne sont pas autorisés. Tout se passe sur KOINÉO.'
      using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists shops_site_no_contact on public.shops;
create trigger shops_site_no_contact before insert or update on public.shops for each row execute function public.site_no_contact();

-- ─── 4. Journal des e-mails envoyés (évite les doublons) ───
create table if not exists public.email_log (
  key        text primary key,
  created_at timestamptz not null default now()
);
alter table public.email_log enable row level security;
revoke all on public.email_log from anon, authenticated;
grant all on public.email_log to service_role;
