-- Allow signed-in readers to see only their own comments,
-- including pending and rejected comments, in their account page.
-- Existing public comment visibility remains controlled by the existing policies/views.

grant select on table public.article_comments to authenticated;

drop policy if exists "Users can read own comments" on public.article_comments;

create policy "Users can read own comments"
on public.article_comments
for select
to authenticated
using (auth.uid() = user_id);
