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
