-- Nom et photo du porteur recopiés sur le projet : visibles par les visiteurs non connectés
-- (la table profiles n'est lisible que par les membres connectés).
alter table public.projects add column if not exists owner_name text, add column if not exists owner_photo text, add column if not exists owner_role text;

create or replace function public.protect_project() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then
    if tg_op = 'INSERT' then new.status := 'en_attente';
    elsif new.status = 'publie' and old.status <> 'publie' then raise exception 'Publication réservée à la modération';
    elsif new.owner_id <> old.owner_id then raise exception 'Propriétaire non modifiable';
    end if;
  end if;
  select public_name, avatar_url into new.owner_name, new.owner_photo from profiles where id = new.owner_id;
  new.updated_at := now();
  return new;
end $$;

-- Rencontres : chaque participant voit le nom de l'autre via les profils (membres connectés).
-- Vue pratique des propositions avec le projet et les deux personnes.
create or replace view public.offer_feed with (security_invoker = true) as
select f.id, f.project_id, f.user_id, f.kind, f.message, f.availability, f.status, f.created_at, f.answered_at,
       p.name as project_name, p.photo_url as project_photo, p.owner_id, p.owner_name, p.owner_photo,
       u.public_name as helper_name, u.avatar_url as helper_photo, u.city as helper_city
from public.project_offers f
join public.projects p on p.id = f.project_id
join public.profiles u on u.id = f.user_id;
grant select on public.offer_feed to authenticated;
