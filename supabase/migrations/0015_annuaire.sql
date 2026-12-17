-- KOINÉO — 0015 : stock par taille, annuaire (entreprises, églises, emploi, événements)
-- et carte. Le script peut être relancé sans risque, il ne supprime aucune donnée.

-- ─── 1. Stock par taille / combinaison d'options ───
-- { "Taille : M": 3, "Taille : L": 0 }  (clé absente = illimité)
alter table public.products add column if not exists variant_stock jsonb;
create or replace function public.take_variant_stock(p uuid, v text, n int) returns void language sql security definer set search_path = public as $$
  update products set variant_stock = jsonb_set(variant_stock, array[v], to_jsonb(greatest((variant_stock ->> v)::int - n, 0)))
  where id = p and variant_stock ? v and jsonb_typeof(variant_stock -> v) = 'number';
$$;
revoke execute on function public.take_variant_stock(uuid, text, int) from anon, authenticated, public;

-- ─── 2. Annuaire : une fiche = une entreprise, une église, une offre d'emploi ou un événement ───
create table if not exists public.directory (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('entreprise', 'eglise', 'emploi', 'evenement')),
  owner_id    uuid not null default auth.uid() references public.profiles on delete cascade,
  title       text not null check (char_length(title) between 2 and 120),
  summary     text check (char_length(summary) <= 300),
  description text check (char_length(description) <= 5000),
  category    text check (char_length(category) <= 60),
  city        text check (char_length(city) <= 80),
  postcode    text check (char_length(postcode) <= 10),
  lat         double precision check (lat between -90 and 90),
  lng         double precision check (lng between -180 and 180),
  photo       text check (char_length(photo) <= 500),
  website     text check (website is null or website ~* '^https://[^ ]{3,300}$'),
  details     jsonb not null default '{}'::jsonb check (pg_column_size(details) < 20000),
  starts_at   timestamptz,
  ends_at     timestamptz,
  status      text not null default 'en_attente' check (status in ('en_attente', 'publiee', 'refusee', 'archivee')),
  moderation_note text check (char_length(moderation_note) <= 500),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists directory_list on public.directory (kind, status, created_at desc);
create index if not exists directory_owner on public.directory (owner_id);
alter table public.directory enable row level security;

-- Texte lisible des détails (horaires, salaire…) pour la règle « pas de téléphone ».
create or replace function public.directory_text(d jsonb) returns text language sql immutable as $$
  select coalesce(string_agg(value, ' '), '') from jsonb_each_text(coalesce(d, '{}'::jsonb));
$$;

-- Règles : à la création la fiche part en vérification ; ensuite l'auteur peut la modifier
-- (une fiche refusée repart en vérification) ou l'archiver. L'équipe publie ou refuse.
create or replace function public.protect_directory() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.has_contact(new.title) or public.has_contact(new.summary) or public.has_contact(new.description) or public.has_contact(public.directory_text(new.details)) then
    raise exception 'Pour la sécurité de tous, les numéros de téléphone, e-mails et liens de messagerie ne sont pas autorisés. Tout se passe sur KOINÉO.' using errcode = 'P0001';
  end if;
  new.updated_at := now();
  if public.is_staff() or auth.role() = 'service_role' then return new; end if;
  if tg_op = 'INSERT' then
    new.owner_id := auth.uid(); new.status := 'en_attente'; new.moderation_note := null;
    return new;
  end if;
  if old.owner_id <> auth.uid() then raise exception 'Modification non autorisée'; end if;
  new.owner_id := old.owner_id; new.kind := old.kind; new.moderation_note := old.moderation_note; new.created_at := old.created_at;
  if new.status <> old.status and new.status <> 'archivee' and not (old.status = 'archivee' and new.status = 'en_attente') then new.status := old.status; end if;
  if old.status = 'refusee' and new.status = 'refusee' then new.status := 'en_attente'; end if;
  return new;
end $$;
drop trigger if exists directory_protect on public.directory;
create trigger directory_protect before insert or update on public.directory for each row execute function public.protect_directory();

drop policy if exists "annuaire visible" on public.directory;
create policy "annuaire visible" on public.directory for select using (status = 'publiee' or owner_id = auth.uid() or public.is_staff());
drop policy if exists "je publie une fiche" on public.directory;
create policy "je publie une fiche" on public.directory for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists "je modifie ma fiche" on public.directory;
create policy "je modifie ma fiche" on public.directory for update to authenticated using (owner_id = auth.uid() or public.is_staff());
drop policy if exists "je supprime ma fiche" on public.directory;
create policy "je supprime ma fiche" on public.directory for delete to authenticated using (owner_id = auth.uid() or public.is_staff());
grant select on public.directory to anon, authenticated;
grant insert, update, delete on public.directory to authenticated;
grant all on public.directory to service_role;

-- ─── 3. Échanges : on peut écrire à l'auteur d'une fiche (postuler, se renseigner) ───
alter table public.threads drop constraint if exists threads_kind_check;
alter table public.threads add constraint threads_kind_check check (kind in ('don', 'aide', 'mission', 'collecte', 'entreprise', 'eglise', 'emploi', 'evenement'));
create or replace function public.fill_thread() returns trigger language plpgsql security definer set search_path = public as $$
declare o uuid; t text;
begin
  if new.kind = 'don' then select owner_id, title into o, t from gifts where id = new.ref_id and status in ('disponible', 'reserve');
  elsif new.kind = 'aide' then select user_id, title into o, t from help_requests where id = new.ref_id and status = 'publiee';
  elsif new.kind = 'mission' then select created_by, title into o, t from missions where id = new.ref_id and status = 'publiee';
  elsif new.kind = 'collecte' then select created_by, title into o, t from drives where id = new.ref_id and status = 'publiee';
  else select owner_id, title into o, t from directory where id = new.ref_id and kind = new.kind and status = 'publiee';
  end if;
  if o is null then raise exception 'Annonce introuvable ou fermée'; end if;
  if o = auth.uid() then raise exception 'C''est votre propre annonce'; end if;
  new.owner_id := o; new.title := t; new.member_id := auth.uid();
  return new;
end $$;

-- ─── 4. Carte : position approximative des boutiques (ville, jamais l'adresse) ───
alter table public.shops add column if not exists lat double precision;
alter table public.shops add column if not exists lng double precision;

-- ─── 5. Rendez-vous : le serveur peut écrire la raison d'une expiration ───
grant all on public.bookings to service_role;
