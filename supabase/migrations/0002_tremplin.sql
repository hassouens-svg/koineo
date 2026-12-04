-- ════════════════════════════════════════════════════════════════════
-- KOINÉO — Tremplin : les membres présentent leur projet, la communauté l'accompagne.
-- Projet → propositions d'accompagnement → rencontre (visio ou présentiel) → suite.
-- ════════════════════════════════════════════════════════════════════

create type project_stage as enum ('idee', 'prototype', 'premiers_clients', 'croissance');
create type support_kind  as enum ('rejoindre', 'conseiller', 'financer', 'reseau', 'lieu');

-- ─── Projets ─────────────────────────────────────────────────────────
create table public.projects (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles on delete cascade,
  name        text not null check (char_length(name) between 2 and 80),
  pitch       text not null check (char_length(pitch) between 10 and 220),
  sector      text,
  city        text,
  remote      boolean not null default false,
  stage       project_stage not null default 'idee',
  photo_url   text,
  problem     text check (char_length(problem) <= 1500),
  done        text[] not null default '{}',
  brings      text[] not null default '{}',
  values_text text,
  supports    support_kind[] not null default '{rejoindre}',  -- les formes d'accompagnement recherchées
  seeking     text,                                             -- ex. « une personne pour la vente »
  wants       text[] not null default '{}',                     -- compétences recherchées
  commitment  text,
  status      text not null default 'en_attente' check (status in ('en_attente', 'publie', 'masque')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index projects_status_idx on public.projects (status, created_at desc);

-- Détails partagés uniquement après une proposition acceptée
create table public.project_private (
  project_id uuid primary key references public.projects on delete cascade,
  figures    text,
  needs      text,
  next_step  text
);

-- ─── Propositions d'accompagnement ──────────────────────────────────
create table public.project_offers (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects on delete cascade,
  user_id      uuid not null references public.profiles on delete cascade,
  kind         support_kind not null,
  message      text not null check (char_length(message) between 10 and 2000),
  availability text,
  status       text not null default 'envoyee' check (status in ('envoyee', 'acceptee', 'declinee', 'retiree')),
  created_at   timestamptz not null default now(),
  answered_at  timestamptz,
  unique (project_id, user_id, kind)
);
create index project_offers_project_idx on public.project_offers (project_id);
create index project_offers_user_idx on public.project_offers (user_id);

-- ─── Rencontres (visio ou présentiel) ───────────────────────────────
create table public.project_meetings (
  id           uuid primary key default gen_random_uuid(),
  offer_id     uuid not null references public.project_offers on delete cascade,
  mode         text not null check (mode in ('visio', 'presentiel')),
  starts_at    timestamptz not null,
  duration_min int not null default 45 check (duration_min between 15 and 240),
  place        text,          -- présentiel : lieu public (café, locaux, église partenaire)
  visio_url    text,          -- visio : lien généré (Jitsi Meet, gratuit)
  note         text,
  proposed_by  uuid not null references public.profiles on delete cascade,
  status       text not null default 'proposee' check (status in ('proposee', 'confirmee', 'annulee', 'faite')),
  outcome      text check (outcome in ('continuer', 'en_rester_la')),
  created_at   timestamptz not null default now()
);
create index project_meetings_offer_idx on public.project_meetings (offer_id);

-- « Je soutiens » : un encouragement en un clic
create table public.project_cheers (
  project_id uuid references public.projects on delete cascade,
  user_id    uuid references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

-- ─── Fonctions ───────────────────────────────────────────────────────
create or replace function public.owns_project(p uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from projects where id = p and owner_id = auth.uid());
$$;

-- Le porteur, le staff, ou une personne dont la proposition a été acceptée
create or replace function public.can_see_private(p uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public.owns_project(p) or public.is_staff()
      or exists (select 1 from project_offers where project_id = p and user_id = auth.uid() and status = 'acceptee');
$$;

create or replace function public.in_offer(o uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from project_offers f join projects p on p.id = f.project_id
                 where f.id = o and (f.user_id = auth.uid() or p.owner_id = auth.uid()));
$$;

-- Compteurs publics (sans exposer qui a proposé quoi)
create or replace function public.project_stats(p uuid) returns table (offers bigint, cheers bigint) language sql stable security definer set search_path = public as $$
  select (select count(*) from project_offers where project_id = p and status <> 'retiree'),
         (select count(*) from project_cheers where project_id = p);
$$;

-- Un porteur ne publie pas lui-même : la modération passe le projet en « publie »
create or replace function public.protect_project() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then
    if tg_op = 'INSERT' then new.status := 'en_attente';
    elsif new.status = 'publie' and old.status <> 'publie' then raise exception 'Publication réservée à la modération';
    elsif new.owner_id <> old.owner_id then raise exception 'Propriétaire non modifiable';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger projects_protect before insert or update on public.projects for each row execute function public.protect_project();

-- Propositions : seul le porteur accepte ou décline ; l'auteur peut seulement retirer
create or replace function public.protect_offer() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if public.owns_project(new.project_id) then raise exception 'On ne propose pas son aide à son propre projet'; end if;
    new.status := 'envoyee';
    return new;
  end if;
  if new.status <> old.status then
    if new.status in ('acceptee', 'declinee') and not public.owns_project(new.project_id) then raise exception 'Réponse réservée au porteur du projet'; end if;
    if new.status = 'retiree' and new.user_id <> auth.uid() then raise exception 'Retrait réservé à l''auteur'; end if;
    new.answered_at := now();
  end if;
  if new.project_id <> old.project_id or new.user_id <> old.user_id or new.kind <> old.kind then raise exception 'Champs non modifiables'; end if;
  return new;
end $$;
create trigger offers_protect before insert or update on public.project_offers for each row execute function public.protect_offer();

-- Une rencontre ne se planifie qu'après une proposition acceptée
create or replace function public.protect_meeting() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from project_offers where id = new.offer_id and status = 'acceptee') then
    raise exception 'La proposition doit d''abord être acceptée';
  end if;
  if tg_op = 'INSERT' then new.proposed_by := auth.uid(); new.status := 'proposee'; end if;
  if new.mode = 'visio' and coalesce(new.visio_url, '') = '' then
    new.visio_url := 'https://meet.jit.si/koineo-' || replace(new.offer_id::text, '-', '') || '-' || to_char(new.starts_at, 'YYYYMMDDHH24MI');
  end if;
  return new;
end $$;
create trigger meetings_protect before insert or update on public.project_meetings for each row execute function public.protect_meeting();

-- ─── RLS ─────────────────────────────────────────────────────────────
alter table public.projects enable row level security;
alter table public.project_private enable row level security;
alter table public.project_offers enable row level security;
alter table public.project_meetings enable row level security;
alter table public.project_cheers enable row level security;

create policy "projets publiés visibles" on public.projects for select using (status = 'publie' or owner_id = auth.uid() or public.is_staff());
create policy "je présente mon projet" on public.projects for insert to authenticated with check (owner_id = auth.uid());
create policy "je modifie mon projet" on public.projects for update to authenticated using (owner_id = auth.uid() or public.is_staff());
create policy "je retire mon projet" on public.projects for delete to authenticated using (owner_id = auth.uid() or public.is_staff());

create policy "détails après accord" on public.project_private for select to authenticated using (public.can_see_private(project_id));
create policy "le porteur écrit ses détails" on public.project_private for all to authenticated using (public.owns_project(project_id)) with check (public.owns_project(project_id));

create policy "mes propositions et celles reçues" on public.project_offers for select to authenticated using (user_id = auth.uid() or public.owns_project(project_id) or public.is_staff());
create policy "proposer mon aide" on public.project_offers for insert to authenticated with check (user_id = auth.uid());
create policy "répondre ou retirer" on public.project_offers for update to authenticated using (user_id = auth.uid() or public.owns_project(project_id));

create policy "rencontres des participants" on public.project_meetings for select to authenticated using (public.in_offer(offer_id) or public.is_staff());
create policy "planifier une rencontre" on public.project_meetings for insert to authenticated with check (public.in_offer(offer_id));
create policy "mettre à jour une rencontre" on public.project_meetings for update to authenticated using (public.in_offer(offer_id));

create policy "encouragements publics" on public.project_cheers for select using (true);
create policy "j'encourage" on public.project_cheers for insert to authenticated with check (user_id = auth.uid());
create policy "je retire mon encouragement" on public.project_cheers for delete to authenticated using (user_id = auth.uid());

-- ─── Photos des projets (stockage public, un dossier par membre) ────
insert into storage.buckets (id, name, public) values ('projects', 'projects', true) on conflict (id) do nothing;
create policy "photos de projets publiques" on storage.objects for select using (bucket_id = 'projects');
create policy "j'envoie mes photos de projet" on storage.objects for insert to authenticated with check (bucket_id = 'projects' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "je supprime mes photos de projet" on storage.objects for delete to authenticated using (bucket_id = 'projects' and (storage.foldername(name))[1] = auth.uid()::text);

-- ─── Inscription : ville et consentements enregistrés dès la création du compte ───
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare c jsonb := coalesce(new.raw_user_meta_data->'consents', '{}'::jsonb);
begin
  insert into profiles (id, public_name, account_type, city)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
          coalesce((new.raw_user_meta_data->>'account_type')::account_type, 'particulier'),
          nullif(new.raw_user_meta_data->>'city', ''));
  insert into consents (user_id, kind, granted) values
    (new.id, 'cgu', coalesce((c->>'cgu')::boolean, false)),
    (new.id, 'map_visibility', coalesce((c->>'map')::boolean, false)),
    (new.id, 'religious_data', coalesce((c->>'faith')::boolean, false));
  return new;
end $$;
