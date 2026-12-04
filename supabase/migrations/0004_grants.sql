-- Droits d'accès de l'API (la sécurité ligne par ligne reste assurée par les politiques RLS).
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
-- Tables techniques et vues réservées aux membres connectés
revoke select on public.offer_feed from anon;
revoke all on public.spatial_ref_sys from anon, authenticated;
