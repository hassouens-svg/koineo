-- KOINÉO — Lancement : réglage des contenus d'exemple et messages de contact.
alter table public.marketplace_settings add column if not exists show_examples boolean not null default true;

create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles on delete set null,
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) between 3 and 200),
  subject     text not null default 'Question générale' check (char_length(subject) <= 120),
  message     text not null default '' check (char_length(message) <= 5000),
  status      text not null default 'nouveau' check (status in ('nouveau', 'traite', 'archive')),
  created_at  timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
drop policy if exists "tout le monde écrit" on public.contact_messages;
drop policy if exists "l'équipe lit" on public.contact_messages;
drop policy if exists "l'équipe traite" on public.contact_messages;
create policy "tout le monde écrit" on public.contact_messages for insert to anon, authenticated with check (status = 'nouveau');
create policy "l'équipe lit" on public.contact_messages for select to authenticated using (public.is_staff());
create policy "l'équipe traite" on public.contact_messages for update to authenticated using (public.is_staff());
grant insert on public.contact_messages to anon, authenticated;
grant select, update on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
-- KOINÉO — Vendeurs : règles de confiance, prestations, page publique,
-- statut et justificatifs, demandes de virement validées par l'équipe,
-- messages de commande. Le script peut être relancé sans risque.

-- ─── 1. Règle de confiance : pas de téléphone, d'e-mail ni de lien de messagerie ───
create or replace function public.has_contact(t text) returns boolean language sql immutable as $$
  select t is not null and (
    t ~ '(^|[^0-9])0[1-9]([[:space:].-]?[0-9]{2}){4}($|[^0-9])'
    or t ~ '(^|[^0-9])(\+|00)[0-9]{2,3}[[:space:].-]?[0-9]([[:space:].-]?[0-9]){7,}'
    or t ~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'
    or t ~* '(wa\.me|whatsapp|t\.me/|telegram|snapchat|signal\.me)'
  );
$$;

create or replace function public.no_contact() returns trigger language plpgsql as $$
declare
  f text;
  v text;
  o text;
begin
  foreach f in array tg_argv loop
    v := to_jsonb(new) ->> f;
    o := case when tg_op = 'UPDATE' then to_jsonb(old) ->> f end;
    if v is distinct from o and public.has_contact(v) then
      raise exception 'Pour la sécurité de tous, les numéros de téléphone, e-mails et liens de messagerie ne sont pas autorisés. Tout se passe sur KOINÉO.'
        using errcode = 'P0001';
    end if;
  end loop;
  return new;
end $$;

-- ─── 2. Prestations de service ───
alter table public.products add column if not exists kind text not null default 'produit';
alter table public.products drop constraint if exists products_kind_check;
alter table public.products add constraint products_kind_check check (kind in ('produit', 'prestation'));
alter table public.products add column if not exists duration text;
alter table public.products drop constraint if exists products_duration_check;
alter table public.products add constraint products_duration_check check (char_length(duration) <= 60);
alter table public.products add column if not exists place text;
alter table public.products drop constraint if exists products_place_check;
alter table public.products add constraint products_place_check check (place in ('distance', 'sur_place', 'les_deux'));

alter table public.order_shops drop constraint if exists order_shops_delivery_check;
alter table public.order_shops add constraint order_shops_delivery_check check (delivery in ('retrait', 'livraison', 'prestation'));

-- ─── 3. Page publique personnalisable, statut et justificatifs ───
alter table public.shops add column if not exists theme text not null default 'nuit';
alter table public.shops drop constraint if exists shops_theme_check;
alter table public.shops add constraint shops_theme_check check (theme in ('nuit', 'bordeaux', 'or', 'ciel'));
alter table public.shops add column if not exists highlights text[] not null default '{}';
alter table public.shops add column if not exists published boolean;
update public.shops set published = true where published is null;
alter table public.shops alter column published set default false;
alter table public.shops alter column published set not null;
alter table public.shops add column if not exists legal_status text not null default 'particulier';
alter table public.shops drop constraint if exists shops_legal_status_check;
alter table public.shops add constraint shops_legal_status_check check (legal_status in ('particulier', 'micro', 'societe', 'association'));
alter table public.shops add column if not exists siret text;
alter table public.shops drop constraint if exists shops_siret_check;
alter table public.shops add constraint shops_siret_check check (siret ~ '^[0-9]{14}$');
alter table public.shops add column if not exists verification text not null default 'aucune';
alter table public.shops drop constraint if exists shops_verification_check;
alter table public.shops add constraint shops_verification_check check (verification in ('aucune', 'en_attente', 'validee', 'refusee'));
alter table public.shops add column if not exists verification_note text;
alter table public.shops add column if not exists documents jsonb not null default '[]';

-- Le vendeur ne s'attribue ni les droits Stripe, ni la validation de ses justificatifs.
create or replace function public.protect_shop() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_staff() or auth.role() = 'service_role' then return new; end if;
  if tg_op = 'INSERT' then
    new.owner_id := auth.uid(); new.stripe_account_id := null; new.charges_enabled := false;
    new.payouts_enabled := false; new.details_submitted := false; new.status := 'active';
    new.verification := 'aucune'; new.verification_note := null;
  else
    new.owner_id := old.owner_id; new.stripe_account_id := old.stripe_account_id; new.charges_enabled := old.charges_enabled;
    new.payouts_enabled := old.payouts_enabled; new.details_submitted := old.details_submitted; new.status := old.status;
    new.verification_note := old.verification_note;
    if not (new.verification = 'en_attente' and old.verification in ('aucune', 'refusee')) then
      new.verification := old.verification;
    end if;
    -- Changer de statut ou de SIRET après validation : nouvelle vérification.
    if old.verification = 'validee' and (new.siret is distinct from old.siret or new.legal_status <> old.legal_status) then
      new.verification := 'en_attente';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists shops_no_contact on public.shops;
create trigger shops_no_contact before insert or update on public.shops for each row
  execute function public.no_contact('name', 'tagline', 'description', 'pickup_info', 'highlights');
drop trigger if exists products_no_contact on public.products;
create trigger products_no_contact before insert or update on public.products for each row
  execute function public.no_contact('title', 'description', 'duration');
drop trigger if exists profiles_no_contact on public.profiles;
create trigger profiles_no_contact before insert or update on public.profiles for each row
  execute function public.no_contact('public_name', 'bio');

-- Seules les pages publiées sont visibles du public.
drop policy if exists "boutiques visibles" on public.shops;
create policy "boutiques visibles" on public.shops for select using ((status = 'active' and published) or owner_id = auth.uid() or public.is_staff());
drop policy if exists "produits visibles" on public.products;
create policy "produits visibles" on public.products for select using (
  (active and exists (select 1 from shops s where s.id = shop_id and s.status = 'active' and s.published)) or public.owns_shop(shop_id) or public.is_staff());

-- Justificatifs : dossier privé, visible du vendeur et de l'équipe seulement.
insert into storage.buckets (id, name, public) values ('justificatifs', 'justificatifs', false) on conflict (id) do nothing;
drop policy if exists "je dépose mes justificatifs" on storage.objects;
drop policy if exists "je vois mes justificatifs" on storage.objects;
drop policy if exists "je retire mes justificatifs" on storage.objects;
create policy "je dépose mes justificatifs" on storage.objects for insert to authenticated with check (bucket_id = 'justificatifs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "je vois mes justificatifs" on storage.objects for select to authenticated using (bucket_id = 'justificatifs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));
create policy "je retire mes justificatifs" on storage.objects for delete to authenticated using (bucket_id = 'justificatifs' and (storage.foldername(name))[1] = auth.uid()::text);

-- ─── 4. Demandes de virement ───
alter table public.marketplace_settings add column if not exists payout_limit_cents int not null default 200000;

create table if not exists public.payout_requests (
  id            uuid primary key default gen_random_uuid(),
  shop_id       uuid not null references public.shops on delete restrict,
  amount_cents  int not null check (amount_cents > 0),
  parts         uuid[] not null,
  status        text not null default 'demandee' check (status in ('demandee', 'payee', 'refusee', 'erreur')),
  note          text,
  created_at    timestamptz not null default now(),
  decided_at    timestamptz
);
create index if not exists payout_requests_shop on public.payout_requests (shop_id);
alter table public.payout_requests enable row level security;
drop policy if exists "mes demandes de virement" on public.payout_requests;
create policy "mes demandes de virement" on public.payout_requests for select to authenticated using (public.owns_shop(shop_id) or public.is_staff());
grant select on public.payout_requests to authenticated;
grant all on public.payout_requests to service_role;

-- ─── 5. Messages entre acheteur et vendeur, sur la commande ───
create table if not exists public.order_messages (
  id             uuid primary key default gen_random_uuid(),
  order_shop_id  uuid not null references public.order_shops on delete cascade,
  sender_id      uuid not null default auth.uid() references public.profiles on delete cascade,
  body           text not null check (char_length(body) between 1 and 2000),
  created_at     timestamptz not null default now()
);
create index if not exists order_messages_part on public.order_messages (order_shop_id);
create or replace function public.in_order_part(p uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from order_shops os join orders o on o.id = os.order_id join shops s on s.id = os.shop_id
                 where os.id = p and o.status <> 'en_attente' and (o.buyer_id = auth.uid() or s.owner_id = auth.uid()));
$$;
alter table public.order_messages enable row level security;
drop policy if exists "messages de ma commande" on public.order_messages;
drop policy if exists "j'écris sur ma commande" on public.order_messages;
create policy "messages de ma commande" on public.order_messages for select to authenticated using (public.in_order_part(order_shop_id) or public.is_staff());
create policy "j'écris sur ma commande" on public.order_messages for insert to authenticated with check (sender_id = auth.uid() and public.in_order_part(order_shop_id));
drop trigger if exists order_messages_no_contact on public.order_messages;
create trigger order_messages_no_contact before insert on public.order_messages for each row execute function public.no_contact('body');
grant select, insert on public.order_messages to authenticated;
grant all on public.order_messages to service_role;
