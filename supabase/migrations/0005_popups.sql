-- ════════════════════════════════════════════════════════════════════
-- Pop-ups administrables : message, photo ou vidéo, bouton, fréquence, période, public.
-- Certaines pop-ups contiennent un formulaire (ex. « Faites un don de vêtements ») :
-- les réponses arrivent dans popup_responses, visibles par l'équipe.
-- ════════════════════════════════════════════════════════════════════
create table public.popups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,                          -- nom interne
  kind        text not null default 'annonce' check (kind in ('annonce', 'don', 'evenement', 'collecte', 'nouveaute', 'appel')),
  title       text not null,
  body        text,
  media_type  text not null default 'aucun' check (media_type in ('aucun', 'photo', 'video')),
  media_url   text,
  cta_label   text,
  cta_url     text,
  form        boolean not null default false,         -- formulaire de réponse dans la pop-up
  form_fields jsonb not null default '[]',            -- [{name, label, type, options?, required?}]
  audience    text not null default 'tous' check (audience in ('tous', 'visiteurs', 'membres', 'pros')),
  pages       text[] not null default '{*}',          -- '*' = partout ; sinon chemins ('/', '/annonces'…)
  frequency   text not null default 'une_fois' check (frequency in ('une_fois', 'chaque_visite', 'chaque_jour', 'chaque_semaine', 'tous_les_n_jours')),
  every_days  int not null default 3 check (every_days between 1 and 90),
  delay_sec   int not null default 4 check (delay_sec between 0 and 120),
  position    text not null default 'centre' check (position in ('centre', 'bas')),
  starts_at   timestamptz,
  ends_at     timestamptz,
  active      boolean not null default false,
  priority    int not null default 0,
  views       int not null default 0,
  clicks      int not null default 0,
  created_by  uuid references public.profiles on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index popups_active_idx on public.popups (active, priority desc);

create table public.popup_responses (
  id         uuid primary key default gen_random_uuid(),
  popup_id   uuid not null references public.popups on delete cascade,
  user_id    uuid references public.profiles on delete set null,
  answers    jsonb not null default '{}',
  photo_url  text,
  status     text not null default 'nouveau' check (status in ('nouveau', 'traite', 'archive')),
  created_at timestamptz not null default now()
);
create index popup_responses_popup_idx on public.popup_responses (popup_id, created_at desc);

alter table public.popups enable row level security;
alter table public.popup_responses enable row level security;

create policy "pop-ups actives visibles" on public.popups for select using (active or public.is_staff());
create policy "l'équipe gère les pop-ups" on public.popups for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "répondre à une pop-up" on public.popup_responses for insert with check (user_id is null or user_id = auth.uid());
create policy "l'équipe lit les réponses" on public.popup_responses for select to authenticated using (public.is_staff() or user_id = auth.uid());
create policy "l'équipe traite les réponses" on public.popup_responses for update to authenticated using (public.is_staff());
create policy "l'équipe supprime les réponses" on public.popup_responses for delete to authenticated using (public.is_staff());

-- Compteurs de vues et de clics, appelables par tous sans ouvrir la table en écriture
create or replace function public.popup_hit(p uuid, what text) returns void language sql security definer set search_path = public as $$
  update popups set views = views + (what = 'view')::int, clicks = clicks + (what = 'click')::int where id = p and active;
$$;
grant execute on function public.popup_hit(uuid, text) to anon, authenticated;
grant select on public.popups to anon;
grant insert on public.popup_responses to anon;
grant select, insert, update, delete on public.popups, public.popup_responses to authenticated;

-- Médias des pop-ups (photos, vidéos) et photos jointes aux réponses
insert into storage.buckets (id, name, public) values ('popups', 'popups', true) on conflict (id) do nothing;
create policy "médias pop-ups publics" on storage.objects for select using (bucket_id = 'popups');
create policy "l'équipe envoie les médias" on storage.objects for insert to authenticated with check (bucket_id = 'popups' and (public.is_staff() or (storage.foldername(name))[1] = 'reponses'));
create policy "photos des réponses" on storage.objects for insert to anon with check (bucket_id = 'popups' and (storage.foldername(name))[1] = 'reponses');
create policy "l'équipe supprime les médias" on storage.objects for delete to authenticated using (bucket_id = 'popups' and public.is_staff());

-- Exemple prêt à activer : collecte de vêtements d'hiver
insert into public.popups (name, kind, title, body, media_type, media_url, cta_label, form, form_fields, frequency, every_days, delay_sec, active, priority) values
('Collecte vêtements hiver', 'don', 'C''est l''hiver : vos vêtements peuvent réchauffer quelqu''un',
 'Manteaux, pulls, couvertures, chaussures en bon état : décrivez ce que vous donnez, ajoutez une photo, une église partenaire vient le récupérer ou vous indique le point de dépôt le plus proche.',
 'photo', '/img/don-hiver.jpg', 'Je fais un don', true,
 '[{"name":"items","label":"Ce que vous donnez","type":"textarea","required":true,"placeholder":"Ex. 2 manteaux enfant 8 ans, 1 couverture"},{"name":"size","label":"Tailles","type":"text","placeholder":"Ex. 8 ans, M, 42"},{"name":"state","label":"État","type":"select","options":["Très bon état","Bon état","Usé mais propre"]},{"name":"city","label":"Ville","type":"text","required":true},{"name":"pickup","label":"Récupération","type":"select","options":["Je dépose moi-même","À récupérer chez moi"]},{"name":"contact","label":"Téléphone ou e-mail","type":"text","required":true}]',
 'tous_les_n_jours', 3, 5, false, 10);
