-- Oromo Health Network: secure member document library
-- Run this complete script in Supabase SQL Editor.
-- Private bucket: signed-in members can read/download; only OHN admin can upload/update/delete.

create table if not exists public.ohn_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 180),
  description text not null default '',
  file_name text not null,
  storage_path text not null unique,
  file_type text not null check (file_type in ('PDF','DOC','DOCX','XLS','XLSX','PPT','PPTX')),
  file_size bigint not null check (file_size > 0 and file_size <= 20971520),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

alter table public.ohn_documents enable row level security;
grant select, insert, update, delete on public.ohn_documents to authenticated;

drop policy if exists "Signed in members can read OHN documents" on public.ohn_documents;
create policy "Signed in members can read OHN documents"
on public.ohn_documents for select to authenticated
using (auth.uid() is not null);

drop policy if exists "Only OHN admin can add document records" on public.ohn_documents;
create policy "Only OHN admin can add document records"
on public.ohn_documents for insert to authenticated
with check (public.ohn_is_admin() and created_by = auth.uid());

drop policy if exists "Only OHN admin can update document records" on public.ohn_documents;
create policy "Only OHN admin can update document records"
on public.ohn_documents for update to authenticated
using (public.ohn_is_admin())
with check (public.ohn_is_admin());

drop policy if exists "Only OHN admin can delete document records" on public.ohn_documents;
create policy "Only OHN admin can delete document records"
on public.ohn_documents for delete to authenticated
using (public.ohn_is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ohn-documents',
  'ohn-documents',
  false,
  20971520,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
)
on conflict (id) do update set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Signed in members can download OHN documents" on storage.objects;
create policy "Signed in members can download OHN documents"
on storage.objects for select to authenticated
using (bucket_id = 'ohn-documents' and auth.uid() is not null);

drop policy if exists "Only OHN admin can upload OHN documents" on storage.objects;
create policy "Only OHN admin can upload OHN documents"
on storage.objects for insert to authenticated
with check (bucket_id = 'ohn-documents' and public.ohn_is_admin());

drop policy if exists "Only OHN admin can update OHN documents" on storage.objects;
create policy "Only OHN admin can update OHN documents"
on storage.objects for update to authenticated
using (bucket_id = 'ohn-documents' and public.ohn_is_admin())
with check (bucket_id = 'ohn-documents' and public.ohn_is_admin());

drop policy if exists "Only OHN admin can delete OHN documents" on storage.objects;
create policy "Only OHN admin can delete OHN documents"
on storage.objects for delete to authenticated
using (bucket_id = 'ohn-documents' and public.ohn_is_admin());
