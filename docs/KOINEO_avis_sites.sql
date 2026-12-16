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
