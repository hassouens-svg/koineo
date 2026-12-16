-- KOINÉO — Solidarité : dons d'objets, collectes, demandes d'aide, bénévolat,
-- échanges privés liés à ces annonces, et réglage des exemples de vitrine.
-- Le script peut être relancé sans risque.

-- Exemples de vitrine : 'auto' (disparaissent quand les vraies offres arrivent), 'on', 'off'
alter table public.marketplace_settings add column if not exists vitrine text not null default 'auto';
alter table public.marketplace_settings drop constraint if exists marketplace_settings_vitrine_check;
alter table public.marketplace_settings add constraint marketplace_settings_vitrine_check check (vitrine in ('auto', 'on', 'off'));

-- ─── Dons d'objets ───
create table if not exists public.gifts (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references public.profiles on delete cascade,
  title       text not null check (char_length(title) between 3 and 100),
  description text check (char_length(description) <= 2000),
  category    text not null default 'autre',
  condition   text not null default 'bon' check (condition in ('neuf', 'tres_bon', 'bon', 'a_reparer')),
  city        text not null check (char_length(city) between 2 and 60),
  photos      text[] not null default '{}',
  status      text not null default 'disponible' check (status in ('disponible', 'reserve', 'donne', 'retire')),
  created_at  timestamptz not null default now()
);
create index if not exists gifts_status on public.gifts (status, created_at desc);

-- ─── Collectes (églises, associations, membres) ───
create table if not exists public.drives (
  id          uuid primary key default gen_random_uuid(),
  created_by  uuid not null default auth.uid() references public.profiles on delete cascade,
  organizer   text not null check (char_length(organizer) between 2 and 80),
  title       text not null check (char_length(title) between 3 and 120),
  description text check (char_length(description) <= 3000),
  needs       text[] not null default '{}',
  city        text not null,
  place       text check (char_length(place) <= 200),
  goal        int check (goal > 0),
  photo       text,
  ends_on     date,
  status      text not null default 'en_attente' check (status in ('en_attente', 'publiee', 'terminee', 'refusee')),
  created_at  timestamptz not null default now()
);
create table if not exists public.drive_pledges (
  id         uuid primary key default gen_random_uuid(),
  drive_id   uuid not null references public.drives on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles on delete cascade,
  what       text not null check (char_length(what) between 2 and 300),
  created_at timestamptz not null default now()
);
create index if not exists drive_pledges_drive on public.drive_pledges (drive_id);

-- ─── Demandes d'aide (relues par l'équipe avant publication) ───
create table if not exists public.help_requests (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles on delete cascade,
  kind        text not null default 'autre' check (kind in ('materiel', 'alimentaire', 'demarches', 'transport', 'ecoute', 'autre')),
  title       text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 10 and 2000),
  city        text not null,
  status      text not null default 'en_attente' check (status in ('en_attente', 'publiee', 'resolue', 'refusee')),
  created_at  timestamptz not null default now()
);

-- ─── Bénévolat ───
create table if not exists public.missions (
  id          uuid primary key default gen_random_uuid(),
  created_by  uuid not null default auth.uid() references public.profiles on delete cascade,
  organizer   text not null check (char_length(organizer) between 2 and 80),
  title       text not null check (char_length(title) between 3 and 120),
  description text check (char_length(description) <= 2000),
  city        text not null,
  place       text check (char_length(place) <= 200),
  starts_at   timestamptz,
  places      int check (places between 1 and 500),
  status      text not null default 'en_attente' check (status in ('en_attente', 'publiee', 'terminee', 'refusee')),
  created_at  timestamptz not null default now()
);
create table if not exists public.mission_signups (
  mission_id uuid not null references public.missions on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (mission_id, user_id)
);

-- ─── Échanges privés liés à un don, une demande d'aide ou une mission ───
create table if not exists public.threads (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null check (kind in ('don', 'aide', 'mission', 'collecte')),
  ref_id     uuid not null,
  owner_id   uuid not null references public.profiles on delete cascade,  -- auteur de l'annonce
  member_id  uuid not null default auth.uid() references public.profiles on delete cascade, -- personne qui écrit
  title      text not null,
  created_at timestamptz not null default now(),
  unique (kind, ref_id, member_id)
);
create table if not exists public.thread_messages (
  id         uuid primary key default gen_random_uuid(),
  thread_id  uuid not null references public.threads on delete cascade,
  sender_id  uuid not null default auth.uid() references public.profiles on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists thread_messages_thread on public.thread_messages (thread_id, created_at);

-- Le propriétaire et le titre d'un échange viennent de l'annonce, jamais du navigateur.
create or replace function public.fill_thread() returns trigger language plpgsql security definer set search_path = public as $$
declare o uuid; t text;
begin
  if new.kind = 'don' then select owner_id, title into o, t from gifts where id = new.ref_id and status in ('disponible', 'reserve');
  elsif new.kind = 'aide' then select user_id, title into o, t from help_requests where id = new.ref_id and status = 'publiee';
  elsif new.kind = 'mission' then select created_by, title into o, t from missions where id = new.ref_id and status = 'publiee';
  else select created_by, title into o, t from drives where id = new.ref_id and status = 'publiee';
  end if;
  if o is null then raise exception 'Annonce introuvable ou fermée'; end if;
  if o = auth.uid() then raise exception 'C''est votre propre annonce'; end if;
  new.owner_id := o; new.title := t; new.member_id := auth.uid();
  return new;
end $$;
drop trigger if exists fill_thread on public.threads;
create trigger fill_thread before insert on public.threads for each row execute function public.fill_thread();

create or replace function public.in_thread(t uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from threads where id = t and (owner_id = auth.uid() or member_id = auth.uid()));
$$;

-- Les champs de modération ne se changent pas depuis le navigateur.
create or replace function public.protect_moderated() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_staff() or auth.role() = 'service_role' then return new; end if;
  if tg_op = 'INSERT' then
    new.status := 'en_attente';
  elsif new.status is distinct from old.status then
    -- l'auteur peut seulement clore son annonce
    if not (old.status = 'publiee' and new.status in ('terminee', 'resolue')) then new.status := old.status; end if;
  end if;
  return new;
end $$;
drop trigger if exists drives_protect on public.drives;
create trigger drives_protect before insert or update on public.drives for each row execute function public.protect_moderated();
drop trigger if exists help_protect on public.help_requests;
create trigger help_protect before insert or update on public.help_requests for each row execute function public.protect_moderated();
drop trigger if exists missions_protect on public.missions;
create trigger missions_protect before insert or update on public.missions for each row execute function public.protect_moderated();

-- Règle de confiance (fonction no_contact créée par 0009)
drop trigger if exists gifts_no_contact on public.gifts;
create trigger gifts_no_contact before insert or update on public.gifts for each row execute function public.no_contact('title', 'description');
drop trigger if exists drives_no_contact on public.drives;
create trigger drives_no_contact before insert or update on public.drives for each row execute function public.no_contact('title', 'description', 'organizer');
drop trigger if exists help_no_contact on public.help_requests;
create trigger help_no_contact before insert or update on public.help_requests for each row execute function public.no_contact('title', 'description');
drop trigger if exists missions_no_contact on public.missions;
create trigger missions_no_contact before insert or update on public.missions for each row execute function public.no_contact('title', 'description', 'organizer');
drop trigger if exists pledges_no_contact on public.drive_pledges;
create trigger pledges_no_contact before insert on public.drive_pledges for each row execute function public.no_contact('what');
drop trigger if exists thread_messages_no_contact on public.thread_messages;
create trigger thread_messages_no_contact before insert on public.thread_messages for each row execute function public.no_contact('body');

-- ─── Sécurité ligne par ligne ───
alter table public.gifts enable row level security;
alter table public.drives enable row level security;
alter table public.drive_pledges enable row level security;
alter table public.help_requests enable row level security;
alter table public.missions enable row level security;
alter table public.mission_signups enable row level security;
alter table public.threads enable row level security;
alter table public.thread_messages enable row level security;

do $$ declare t text; p record; begin
  foreach t in array array['gifts', 'drives', 'drive_pledges', 'help_requests', 'missions', 'mission_signups', 'threads', 'thread_messages'] loop
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
  end loop;
end $$;

create policy "dons visibles" on public.gifts for select using (status <> 'retire' or owner_id = auth.uid() or public.is_staff());
create policy "je donne" on public.gifts for insert to authenticated with check (owner_id = auth.uid());
create policy "je gère mes dons" on public.gifts for update to authenticated using (owner_id = auth.uid() or public.is_staff());
create policy "je supprime mes dons" on public.gifts for delete to authenticated using (owner_id = auth.uid() or public.is_staff());

create policy "collectes visibles" on public.drives for select using (status in ('publiee', 'terminee') or created_by = auth.uid() or public.is_staff());
create policy "je propose une collecte" on public.drives for insert to authenticated with check (created_by = auth.uid());
create policy "je gère ma collecte" on public.drives for update to authenticated using (created_by = auth.uid() or public.is_staff());
create policy "participations visibles" on public.drive_pledges for select using (true);
create policy "je participe" on public.drive_pledges for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from drives d where d.id = drive_id and d.status = 'publiee'));
create policy "je retire ma participation" on public.drive_pledges for delete to authenticated using (user_id = auth.uid() or public.is_staff());

-- Une demande d'aide publiée est visible des membres connectés seulement, sans le nom de la personne.
create policy "demandes visibles" on public.help_requests for select to authenticated using (status = 'publiee' or user_id = auth.uid() or public.is_staff());
create policy "je demande de l'aide" on public.help_requests for insert to authenticated with check (user_id = auth.uid());
create policy "je gère ma demande" on public.help_requests for update to authenticated using (user_id = auth.uid() or public.is_staff());
create policy "je retire ma demande" on public.help_requests for delete to authenticated using (user_id = auth.uid() or public.is_staff());

create policy "missions visibles" on public.missions for select using (status in ('publiee', 'terminee') or created_by = auth.uid() or public.is_staff());
create policy "je propose une mission" on public.missions for insert to authenticated with check (created_by = auth.uid());
create policy "je gère ma mission" on public.missions for update to authenticated using (created_by = auth.uid() or public.is_staff());
create policy "inscriptions visibles" on public.mission_signups for select using (true);
create policy "je m'inscris" on public.mission_signups for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from missions m where m.id = mission_id and m.status = 'publiee'));
create policy "je me désinscris" on public.mission_signups for delete to authenticated using (user_id = auth.uid() or public.is_staff());

create policy "mes échanges" on public.threads for select to authenticated using (owner_id = auth.uid() or member_id = auth.uid() or public.is_staff());
create policy "j'ouvre un échange" on public.threads for insert to authenticated with check (true);
create policy "messages de mes échanges" on public.thread_messages for select to authenticated using (public.in_thread(thread_id) or public.is_staff());
create policy "j'écris dans mes échanges" on public.thread_messages for insert to authenticated with check (sender_id = auth.uid() and public.in_thread(thread_id));

grant select on public.gifts, public.drives, public.drive_pledges, public.missions, public.mission_signups to anon;
grant select, insert, update, delete on public.gifts, public.drives, public.drive_pledges, public.help_requests, public.missions, public.mission_signups to authenticated;
grant select, insert on public.threads, public.thread_messages to authenticated;
grant all on public.gifts, public.drives, public.drive_pledges, public.help_requests, public.missions, public.mission_signups, public.threads, public.thread_messages to service_role;

-- Photos des dons et des collectes : même dossier public que les boutiques (bucket « boutiques »).
