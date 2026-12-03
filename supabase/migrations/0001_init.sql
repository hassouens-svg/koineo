-- ════════════════════════════════════════════════════════════════════
-- KOINÉO — Schéma initial (Phase 1 MVP) · Supabase / PostgreSQL + PostGIS
-- À exécuter dans Supabase > SQL Editor (ou `supabase db push`).
-- ════════════════════════════════════════════════════════════════════
create extension if not exists postgis;
create extension if not exists pg_trgm;

-- ─── Types ───────────────────────────────────────────────────────────
create type account_type as enum ('particulier', 'pro', 'entreprise', 'eglise');
create type trust_level  as enum ('profil_cree', 'identite_verifiee', 'pro_verifie', 'entreprise_verifiee', 'structure_verifiee');
create type app_role     as enum ('membre', 'moderateur', 'gestionnaire_pro', 'gestionnaire_communaute', 'super_admin');
create type listing_kind as enum ('prestation', 'produit', 'location', 'devis');
create type listing_status as enum ('brouillon', 'en_attente', 'publie', 'suspendu', 'archive');
create type contact_policy as enum ('tous', 'connexions', 'personne');

-- ─── Profils ─────────────────────────────────────────────────────────
create table public.profiles (
  id             uuid primary key references auth.users on delete cascade,
  account_type   account_type not null default 'particulier',
  public_name    text not null check (char_length(public_name) between 2 and 60),
  avatar_url     text,
  bio            text check (char_length(bio) <= 1000),
  country        text default 'FR',
  city           text,
  skills         text[] default '{}',
  interests      text[] default '{}',
  trust          trust_level not null default 'profil_cree',
  role           app_role not null default 'membre',
  contact_policy contact_policy not null default 'connexions',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Consentements RGPD (traçables, distincts — art. 7 & 9)
create table public.consents (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles on delete cascade,
  kind        text not null check (kind in ('cgu', 'map_visibility', 'religious_data', 'marketing')),
  granted     boolean not null,
  created_at  timestamptz not null default now()
);

-- Présence carte : stockée séparément, jamais l'adresse exacte (zone ~500 m)
create table public.map_presence (
  user_id     uuid primary key references public.profiles on delete cascade,
  visible     boolean not null default false,
  area        geography(point, 4326) not null,  -- point déjà « flouté » côté serveur
  categories  text[] default '{}',
  updated_at  timestamptz not null default now()
);
create index map_presence_area_idx on public.map_presence using gist (area);

-- Floute une position : arrondi sur une grille ~500 m
create or replace function public.set_my_position(lat double precision, lng double precision, is_visible boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into map_presence (user_id, visible, area, updated_at)
  values (auth.uid(), is_visible,
          st_setsrid(st_makepoint(round(lng::numeric, 2)::float8 + 0.002, round(lat::numeric, 2)::float8 + 0.002), 4326)::geography,
          now())
  on conflict (user_id) do update set visible = excluded.visible, area = excluded.area, updated_at = now();
end $$;

-- ─── Organisations (entreprises, églises, associations) ─────────────
create table public.organizations (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles on delete cascade,
  kind        text not null check (kind in ('entreprise', 'eglise', 'association')),
  name        text not null,
  description text,
  city        text,
  location    geography(point, 4326),
  verified    boolean not null default false,
  created_at  timestamptz not null default now()
);
create index organizations_location_idx on public.organizations using gist (location);

-- ─── Marketplace ─────────────────────────────────────────────────────
create table public.categories (
  id    serial primary key,
  slug  text unique not null,
  label text not null,
  emoji text
);

create table public.listings (
  id          uuid primary key default gen_random_uuid(),
  seller_id   uuid not null references public.profiles on delete cascade,
  category_id int references public.categories,
  kind        listing_kind not null default 'prestation',
  title       text not null check (char_length(title) between 4 and 120),
  description text,
  price_cents int check (price_cents >= 0),
  price_unit  text,
  city        text,
  location    geography(point, 4326),
  photos      text[] default '{}',
  status      listing_status not null default 'en_attente',
  created_at  timestamptz not null default now()
);
create index listings_location_idx on public.listings using gist (location);
create index listings_search_idx on public.listings using gin ((title || ' ' || coalesce(description, '')) gin_trgm_ops);

create table public.favorites (
  user_id    uuid references public.profiles on delete cascade,
  listing_id uuid references public.listings on delete cascade,
  primary key (user_id, listing_id)
);

-- ─── Connexions & messagerie ─────────────────────────────────────────
create table public.connections (
  requester uuid references public.profiles on delete cascade,
  addressee uuid references public.profiles on delete cascade,
  status    text not null default 'pending' check (status in ('pending', 'accepted', 'blocked')),
  created_at timestamptz not null default now(),
  primary key (requester, addressee)
);

create table public.conversations (
  id         uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings on delete set null,
  created_at timestamptz not null default now()
);
create table public.conversation_members (
  conversation_id uuid references public.conversations on delete cascade,
  user_id         uuid references public.profiles on delete cascade,
  primary key (conversation_id, user_id)
);
create table public.messages (
  id              bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations on delete cascade,
  sender_id       uuid not null references public.profiles on delete cascade,
  body            text,
  attachment_url  text,
  created_at      timestamptz not null default now()
);

-- ─── Avis (liés à une interaction authentifiée) ─────────────────────
create table public.reviews (
  id              uuid primary key default gen_random_uuid(),
  author_id       uuid not null references public.profiles on delete cascade,
  target_id       uuid not null references public.profiles on delete cascade,
  conversation_id uuid not null references public.conversations on delete cascade,
  rating          int not null check (rating between 1 and 5),
  comment         text,
  created_at      timestamptz not null default now(),
  unique (author_id, conversation_id)
);

-- ─── Événements & signalements ──────────────────────────────────────
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid references public.organizations on delete cascade,
  author_id   uuid not null references public.profiles on delete cascade,
  title       text not null,
  starts_at   timestamptz not null,
  location    geography(point, 4326),
  city        text,
  description text
);
create table public.reports (
  id          bigint generated always as identity primary key,
  reporter_id uuid references public.profiles on delete set null,
  target_type text not null,
  target_id   text not null,
  reason      text not null,
  status      text not null default 'ouvert' check (status in ('ouvert', 'traite', 'rejete')),
  created_at  timestamptz not null default now()
);
create table public.admin_log (
  id         bigint generated always as identity primary key,
  admin_id   uuid references public.profiles,
  action     text not null,
  payload    jsonb,
  created_at timestamptz not null default now()
);

-- ─── Fonctions utilitaires ───────────────────────────────────────────
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('moderateur', 'gestionnaire_pro', 'gestionnaire_communaute', 'super_admin'));
$$;

-- Évite la récursion RLS sur conversation_members
create or replace function public.is_member(conv uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from conversation_members where conversation_id = conv and user_id = auth.uid());
$$;

-- Recherche « Autour de moi » (rayon en km)
create or replace function public.nearby_members(lat double precision, lng double precision, radius_km double precision)
returns table (id uuid, public_name text, city text, account_type account_type, skills text[], lat double precision, lng double precision, distance_km double precision)
language sql stable security definer set search_path = public as $$
  select p.id, p.public_name, p.city, p.account_type, p.skills,
         st_y(m.area::geometry), st_x(m.area::geometry),
         st_distance(m.area, st_makepoint(lng, lat)::geography) / 1000
  from map_presence m join profiles p on p.id = m.user_id
  where m.visible
    and st_dwithin(m.area, st_makepoint(lng, lat)::geography, radius_km * 1000)
  order by 8 limit 300;
$$;

-- Profil créé automatiquement à l'inscription
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, public_name, account_type)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
          coalesce((new.raw_user_meta_data->>'account_type')::account_type, 'particulier'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ─── RLS ─────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.consents enable row level security;
alter table public.map_presence enable row level security;
alter table public.organizations enable row level security;
alter table public.categories enable row level security;
alter table public.listings enable row level security;
alter table public.favorites enable row level security;
alter table public.connections enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.events enable row level security;
alter table public.reports enable row level security;
alter table public.admin_log enable row level security;

create policy "profils lisibles par les membres" on public.profiles for select to authenticated using (true);
create policy "je modifie mon profil" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Un membre ne peut pas modifier son propre rôle ni son niveau de confiance
create or replace function public.protect_profile_fields() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (new.role <> old.role or new.trust <> old.trust) and not public.is_staff() then
    raise exception 'Modification réservée aux administrateurs';
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger profiles_protect before update on public.profiles for each row execute function public.protect_profile_fields();

create policy "mes consentements" on public.consents for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Présence : lecture directe réservée à soi (les autres passent par nearby_members, qui filtre visible = true)
create policy "ma présence" on public.map_presence for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "orgs publiques" on public.organizations for select using (true);
create policy "orgs : propriétaire" on public.organizations for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "catégories publiques" on public.categories for select using (true);

create policy "annonces publiées visibles" on public.listings for select using (status = 'publie' or seller_id = auth.uid() or public.is_staff());
create policy "je crée mes annonces" on public.listings for insert to authenticated with check (seller_id = auth.uid());
create policy "je gère mes annonces" on public.listings for update to authenticated using (seller_id = auth.uid() or public.is_staff());
create policy "je supprime mes annonces" on public.listings for delete to authenticated using (seller_id = auth.uid() or public.is_staff());

create policy "mes favoris" on public.favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "mes connexions" on public.connections for select to authenticated using (auth.uid() in (requester, addressee));
create policy "demander une connexion" on public.connections for insert to authenticated with check (requester = auth.uid());
create policy "répondre à une connexion" on public.connections for update to authenticated using (addressee = auth.uid());

create policy "mes conversations" on public.conversations for select to authenticated using (public.is_member(id));
create policy "membres de mes conversations" on public.conversation_members for select to authenticated using (public.is_member(conversation_id));
create policy "lire mes messages" on public.messages for select to authenticated using (public.is_member(conversation_id));
create policy "écrire dans mes conversations" on public.messages for insert to authenticated with check (sender_id = auth.uid() and public.is_member(conversation_id));

create policy "avis publics" on public.reviews for select using (true);
create policy "avis après interaction" on public.reviews for insert to authenticated with check (
  author_id = auth.uid() and author_id <> target_id
  and exists (select 1 from conversation_members a join conversation_members b on a.conversation_id = b.conversation_id
              where a.conversation_id = reviews.conversation_id and a.user_id = author_id and b.user_id = target_id));

create policy "événements publics" on public.events for select using (true);
create policy "je publie mes événements" on public.events for all to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());

create policy "signaler" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "modération lit les signalements" on public.reports for select to authenticated using (public.is_staff());
create policy "modération traite" on public.reports for update to authenticated using (public.is_staff());
create policy "journal admin" on public.admin_log for select to authenticated using (public.is_staff());

-- ─── Données de référence ────────────────────────────────────────────
insert into public.categories (slug, label, emoji) values
 ('informatique','Informatique et numérique','💻'), ('graphisme','Communication et graphisme','🎨'),
 ('beaute','Coiffure et beauté','💇🏾‍♀️'), ('evenementiel','Événementiel et décoration','🎉'),
 ('audiovisuel','Photographie et audiovisuel','🎥'), ('formation','Formation et accompagnement','🎓'),
 ('batiment','Bâtiment et bricolage','🛠️'), ('transport','Transport et logistique','🚚'),
 ('administratif','Services administratifs','📑'), ('immobilier','Immobilier','🏡'),
 ('restauration','Restauration et traiteur','🍽️'), ('bien-etre','Bien-être et accompagnement','🌿');
