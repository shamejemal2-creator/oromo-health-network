-- OROMO HEALTH: safe public directory for approved healthcare professionals
-- Run this once in Supabase SQL Editor.
-- The view exposes only public fields and only rows approved by the OHN admin.
-- Do not grant public SELECT access to the underlying professional_profiles table.

create or replace view public.public_professional_directory
with (security_barrier = true)
as
select
  full_name,
  profession,
  workplace
from public.professional_profiles
where status = 'approved';

grant select on public.public_professional_directory to anon, authenticated;

comment on view public.public_professional_directory is
'Public OROMO HEALTH directory. Contains only approved profiles and non-sensitive display fields.';
