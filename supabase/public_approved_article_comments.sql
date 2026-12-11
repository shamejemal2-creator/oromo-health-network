-- OROMO HEALTH: public-safe approved comments and replies
-- Run this script once in Supabase SQL Editor.
-- Only approved comments connected to an approved root comment are exposed.
-- A reply is public only when every comment above it in the thread is approved.
-- A writer's name/profession is shown only when their professional profile is approved.
-- Other writers appear as "Dubbisaa". No user ID, email, or private fields are exposed.

create or replace view public.public_approved_article_comments
with (security_barrier = true)
as
with recursive approved_tree as (
  -- Approved top-level comments
  select
    c.id,
    c.article_id,
    c.user_id,
    c.parent_comment_id,
    c.comment_text,
    c.created_at
  from public.article_comments as c
  where c.status = 'approved'
    and c.parent_comment_id is null

  union all

  -- Approved replies whose immediate parent is already in the approved tree
  select
    child.id,
    child.article_id,
    child.user_id,
    child.parent_comment_id,
    child.comment_text,
    child.created_at
  from public.article_comments as child
  inner join approved_tree as parent
    on parent.id = child.parent_comment_id
   and parent.article_id = child.article_id
  where child.status = 'approved'
)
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
from approved_tree as c
left join public.professional_profiles as p
  on p.user_id = c.user_id
 and p.status = 'approved';

grant select on public.public_approved_article_comments to anon, authenticated;

comment on view public.public_approved_article_comments is
'Public-safe approved comments and replies. A reply is visible only when all its ancestors are approved. Approved OHN professional names are displayed; all other writers appear as Dubbisaa. Private identifiers are not exposed.';
