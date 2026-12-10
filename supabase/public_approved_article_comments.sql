-- OROMO HEALTH: public-safe approved comments and replies
-- Run this script once in Supabase SQL Editor.
-- Only approved comments are exposed. A writer's name/profession is shown
-- only when their professional profile is also approved by OHN.
-- Other writers appear as "Dubbisaa". No user ID, email, or private fields
-- are exposed by this view.

create or replace view public.public_approved_article_comments
with (security_barrier = true)
as
select
  c.id,
  c.article_id,
  c.parent_comment_id,
  c.comment_text,
  c.created_at,
  case
    when p.user_id is not null then p.full_name
    else 'Dubbisaa'
  end as author_name,
  p.profession as author_profession
from public.article_comments as c
left join public.professional_profiles as p
  on p.user_id = c.user_id
 and p.status = 'approved'
where c.status = 'approved'
  and (
    c.parent_comment_id is null
    or exists (
      select 1
      from public.article_comments as parent
      where parent.id = c.parent_comment_id
        and parent.article_id = c.article_id
        and parent.status = 'approved'
    )
  );

grant select on public.public_approved_article_comments to anon, authenticated;

comment on view public.public_approved_article_comments is
'Public-safe approved comments. Approved OHN professional names are displayed; all other writers appear as Dubbisaa. Private identifiers are not exposed.';
