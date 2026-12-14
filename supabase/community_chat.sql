-- Oromo Health Network: members-only real-time community chat
-- Run this complete script once in Supabase SQL Editor.

create table if not exists public.community_chat_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null default 'Member',
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists community_chat_messages_created_at_idx
  on public.community_chat_messages (created_at desc);

alter table public.community_chat_messages enable row level security;

drop policy if exists "Signed-in members can read community chat" on public.community_chat_messages;
create policy "Signed-in members can read community chat"
  on public.community_chat_messages for select
  to authenticated using (true);

drop policy if exists "Members can send their own chat messages" on public.community_chat_messages;
create policy "Members can send their own chat messages"
  on public.community_chat_messages for insert
  to authenticated with check (sender_id = (select auth.uid()));

revoke all on public.community_chat_messages from anon;
grant select, insert on public.community_chat_messages to authenticated;

-- Set the sender name from the verified Supabase account, not from browser input.
create or replace function public.set_community_chat_sender()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null or new.sender_id <> auth.uid() then
    raise exception 'You can only send messages as your own account.';
  end if;

  select coalesce(
    nullif(btrim(raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(email, '@', 1), ''),
    'Member'
  )
  into new.sender_name
  from auth.users
  where id = auth.uid();

  new.sender_name := coalesce(new.sender_name, 'Member');
  new.message := btrim(new.message);
  return new;
end;
$$;

drop trigger if exists set_community_chat_sender_before_insert on public.community_chat_messages;
create trigger set_community_chat_sender_before_insert
before insert on public.community_chat_messages
for each row execute function public.set_community_chat_sender();

-- Enable Supabase Realtime for this table (safe to run more than once).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'community_chat_messages'
  ) then
    alter publication supabase_realtime add table public.community_chat_messages;
  end if;
end $$;
