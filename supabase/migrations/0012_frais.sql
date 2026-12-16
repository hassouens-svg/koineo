-- KOINÉO — 0012 : commission de 8 % nette, frais Stripe et frais de virement à la charge du vendeur.
-- Peut être relancé sans risque.
alter table public.marketplace_settings add column if not exists pass_stripe_fees boolean not null default true;
alter table public.marketplace_settings add column if not exists payout_fee_cents int not null default 100 check (payout_fee_cents between 0 and 2000);
alter table public.order_shops add column if not exists stripe_fee_cents int not null default 0;
alter table public.payout_requests add column if not exists fee_cents int not null default 0;
update public.marketplace_settings set fee_percent = 8, pass_stripe_fees = true, updated_at = now() where id = 1;
