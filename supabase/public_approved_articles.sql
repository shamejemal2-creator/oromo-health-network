-- OROMO HEALTH: public-safe approved articles with verified OHN author profile
-- Run this SQL once in Supabase SQL Editor.
-- Only approved articles written by professionals with approved OHN profiles are exposed.
-- No email, license number, credential proof URL, or auth user ID is exposed.

create or replace view public.public_approved_articles
with (security_barrier = true)
as
select
  a.id,
  a.title,
  a.category,
  a.language,
  a.content,
  a.created_at,
  p.full_name as author_name,
  p.profession as author_profession,
  p.workplace as author_workplace
from public.article_submissions as a
inner join public.professional_profiles as p
  on p.user_id = a.user_id
where a.status = 'approved'
  and p.status = 'approved';

grant select on public.public_approved_articles to anon, authenticated;

comment on view public.public_approved_articles is
'Public OROMO HEALTH articles with author name, profession and workplace, only when both article and professional profile are approved.';
