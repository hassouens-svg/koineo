-- ════════════════════════════════════════════════════════════════════
-- KOINÉO — Boutiques, produits, panier et commandes (Stripe Connect)
-- Les vendeurs ouvrent une boutique ; leur IBAN et leur identité sont
-- saisis chez Stripe (jamais stockés ici). Les paiements arrivent sur le
-- compte Stripe de KOINÉO, puis la part de chaque vendeur lui est
-- virée automatiquement dès que la commande est payée.
-- ════════════════════════════════════════════════════════════════════

create table public.marketplace_settings (
  id           int primary key default 1 check (id = 1),
  enabled      boolean not null default true,
  fee_percent  numeric(5,2) not null default 0 check (fee_percent between 0 and 50),
  updated_at   timestamptz not null default now()
);
insert into public.marketplace_settings (id) values (1) on conflict do nothing;

create table public.shops (
  id                 uuid primary key default gen_random_uuid(),
  owner_id           uuid not null unique references public.profiles on delete cascade,
  name               text not null check (char_length(name) between 2 and 60),
  slug               text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  tagline            text check (char_length(tagline) <= 140),
  description        text check (char_length(description) <= 2000),
  logo_url           text,
  cover_url          text,
  city               text,
  pickup             boolean not null default true,
  pickup_info        text check (char_length(pickup_info) <= 300),
  delivery           boolean not null default false,
  delivery_cents     int not null default 0 check (delivery_cents >= 0),
  free_from_cents    int check (free_from_cents >= 0),
  stripe_account_id  text unique,
  charges_enabled    boolean not null default false,
  payouts_enabled    boolean not null default false,
  details_submitted  boolean not null default false,
  status             text not null default 'active' check (status in ('active', 'suspendue')),
  created_at         timestamptz not null default now()
);

create table public.products (
  id           uuid primary key default gen_random_uuid(),
  shop_id      uuid not null references public.shops on delete cascade,
  title        text not null check (char_length(title) between 2 and 100),
  description  text check (char_length(description) <= 3000),
  price_cents  int not null check (price_cents between 50 and 1000000),
  stock        int check (stock >= 0),            -- null = illimité
  photos       text[] not null default '{}',
  category     text,
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);
create index on public.products (shop_id);

create table public.orders (
  id                  uuid primary key default gen_random_uuid(),
  number              bigint generated always as identity,
  buyer_id            uuid not null references public.profiles on delete restrict,
  buyer_email         text,
  status              text not null default 'en_attente' check (status in ('en_attente', 'payee', 'annulee', 'remboursee')),
  total_cents         int not null,
  fee_cents           int not null default 0,
  checkout_session_id text unique,
  payment_intent_id   text,
  charge_id           text,
  shipping_address    jsonb,
  created_at          timestamptz not null default now(),
  paid_at             timestamptz
);
create index on public.orders (buyer_id);

create table public.order_shops (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid not null references public.orders on delete cascade,
  shop_id         uuid not null references public.shops on delete restrict,
  subtotal_cents  int not null,
  shipping_cents  int not null default 0,
  fee_cents       int not null default 0,
  payout_cents    int not null,
  delivery        text not null check (delivery in ('retrait', 'livraison')),
  status          text not null default 'en_attente' check (status in ('en_attente', 'a_preparer', 'expediee', 'prete', 'livree', 'annulee')),
  tracking        text,
  transfer_id     text,
  transfer_error  text,
  created_at      timestamptz not null default now()
);
create index on public.order_shops (shop_id);
create index on public.order_shops (order_id);

create table public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders on delete cascade,
  order_shop_id  uuid not null references public.order_shops on delete cascade,
  product_id     uuid references public.products on delete set null,
  title          text not null,
  photo          text,
  unit_cents     int not null,
  qty            int not null check (qty between 1 and 99)
);

-- ─── Fonctions ───────────────────────────────────────────────────────
create or replace function public.owns_shop(s uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from shops where id = s and owner_id = auth.uid());
$$;
create or replace function public.sells_in_order(o uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from order_shops os join shops s on s.id = os.shop_id where os.order_id = o and s.owner_id = auth.uid());
$$;

-- Un vendeur ne peut pas s'attribuer lui-même les droits Stripe ni réactiver une boutique suspendue.
create or replace function public.protect_shop() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_staff() or auth.role() = 'service_role' then return new; end if;
  if tg_op = 'INSERT' then
    new.owner_id := auth.uid(); new.stripe_account_id := null; new.charges_enabled := false;
    new.payouts_enabled := false; new.details_submitted := false; new.status := 'active';
  else
    new.owner_id := old.owner_id; new.stripe_account_id := old.stripe_account_id; new.charges_enabled := old.charges_enabled;
    new.payouts_enabled := old.payouts_enabled; new.details_submitted := old.details_submitted; new.status := old.status;
  end if;
  return new;
end $$;
create trigger protect_shop before insert or update on public.shops for each row execute function public.protect_shop();

-- Le vendeur ne change que le suivi de sa part de commande.
create or replace function public.protect_order_shop() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_staff() or auth.role() = 'service_role' then return new; end if;
  if new.status not in ('a_preparer', 'expediee', 'prete', 'livree') or old.status in ('en_attente', 'annulee') then
    raise exception 'Statut non autorisé';
  end if;
  new.order_id := old.order_id; new.shop_id := old.shop_id; new.subtotal_cents := old.subtotal_cents; new.shipping_cents := old.shipping_cents;
  new.fee_cents := old.fee_cents; new.payout_cents := old.payout_cents; new.delivery := old.delivery;
  new.transfer_id := old.transfer_id; new.transfer_error := old.transfer_error;
  return new;
end $$;
create trigger protect_order_shop before update on public.order_shops for each row execute function public.protect_order_shop();

-- Stock décrémenté au paiement (appelé par le serveur)
create or replace function public.take_stock(p uuid, n int) returns void language sql security definer set search_path = public as $$
  update products set stock = greatest(stock - n, 0) where id = p and stock is not null;
$$;
revoke execute on function public.take_stock(uuid, int) from anon, authenticated, public;

-- ─── Sécurité ligne par ligne ────────────────────────────────────────
alter table public.marketplace_settings enable row level security;
alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_shops enable row level security;
alter table public.order_items enable row level security;

create policy "réglages lisibles" on public.marketplace_settings for select using (true);
create policy "réglages par l'équipe" on public.marketplace_settings for update to authenticated using (public.is_staff());

create policy "boutiques visibles" on public.shops for select using (status = 'active' or owner_id = auth.uid() or public.is_staff());
create policy "j'ouvre ma boutique" on public.shops for insert to authenticated with check (owner_id = auth.uid());
create policy "je gère ma boutique" on public.shops for update to authenticated using (owner_id = auth.uid() or public.is_staff());
create policy "l'équipe supprime" on public.shops for delete to authenticated using (public.is_staff());

create policy "produits visibles" on public.products for select using (
  (active and exists (select 1 from shops s where s.id = shop_id and s.status = 'active')) or public.owns_shop(shop_id) or public.is_staff());
create policy "j'ajoute mes produits" on public.products for insert to authenticated with check (public.owns_shop(shop_id));
create policy "je modifie mes produits" on public.products for update to authenticated using (public.owns_shop(shop_id) or public.is_staff());
create policy "je supprime mes produits" on public.products for delete to authenticated using (public.owns_shop(shop_id) or public.is_staff());

create policy "mes commandes" on public.orders for select to authenticated using (buyer_id = auth.uid() or public.sells_in_order(id) or public.is_staff());
create policy "parts visibles" on public.order_shops for select to authenticated using (
  public.owns_shop(shop_id) or public.is_staff() or exists (select 1 from orders o where o.id = order_id and o.buyer_id = auth.uid()));
create policy "le vendeur suit sa part" on public.order_shops for update to authenticated using (public.owns_shop(shop_id) or public.is_staff());
create policy "articles visibles" on public.order_items for select to authenticated using (
  public.is_staff() or exists (select 1 from orders o where o.id = order_id and o.buyer_id = auth.uid())
  or exists (select 1 from order_shops os where os.id = order_shop_id and public.owns_shop(os.shop_id)));

-- Les commandes ne sont créées que par le serveur (clé service), jamais depuis le navigateur.
revoke insert, delete on public.orders, public.order_shops, public.order_items from authenticated;
revoke update on public.orders, public.order_items from authenticated;
revoke select on public.orders, public.order_shops, public.order_items from anon;

-- ─── Photos des boutiques ────────────────────────────────────────────
insert into storage.buckets (id, name, public) values ('boutiques', 'boutiques', true) on conflict (id) do nothing;
create policy "photos boutiques publiques" on storage.objects for select using (bucket_id = 'boutiques');
create policy "le vendeur envoie ses photos" on storage.objects for insert to authenticated with check (bucket_id = 'boutiques' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "le vendeur supprime ses photos" on storage.objects for delete to authenticated using (bucket_id = 'boutiques' and (storage.foldername(name))[1] = auth.uid()::text);
