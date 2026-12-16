-- KOINÉO — 0013 : frais de service payés par le client (par défaut), au choix de chaque vendeur.
-- Le client paie les frais Stripe estimés + la commission KOINÉO. Peut être relancé sans risque.
alter table public.marketplace_settings add column if not exists stripe_pct numeric(4,2) not null default 1.5 check (stripe_pct between 0 and 10);
alter table public.marketplace_settings add column if not exists stripe_fixed_cents int not null default 25 check (stripe_fixed_cents between 0 and 200);
alter table public.shops add column if not exists fees_payer text not null default 'client' check (fees_payer in ('client', 'vendeur'));
alter table public.order_shops add column if not exists service_cents int not null default 0;
alter table public.orders add column if not exists service_cents int not null default 0;
update public.marketplace_settings set fee_percent = 3, updated_at = now() where id = 1;
