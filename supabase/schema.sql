create extension if not exists pgcrypto;

create type public.profile_role as enum ('user', 'admin');
create type public.study_set_status as enum ('pending', 'published', 'rejected');
create type public.question_type as enum ('multiple_choice', 'essay', 'flashcard');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role public.profile_role not null default 'user',
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create table public.study_sets (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  subject text not null check (char_length(subject) between 1 and 100),
  description text,
  document_path text not null,
  status public.study_set_status not null default 'pending',
  created_by uuid not null references public.profiles(id),
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  study_set_id uuid not null references public.study_sets(id) on delete cascade,
  created_by uuid not null references public.profiles(id),
  type public.question_type not null,
  prompt text not null check (char_length(prompt) between 1 and 2000),
  options jsonb not null default '[]'::jsonb,
  answer_key text,
  rubric text,
  explanation text,
  created_at timestamptz not null default now(),
  constraint question_answer_check check (
    (
      type = 'multiple_choice'
      and answer_key is not null
      and jsonb_typeof(options) = 'array'
      and case
        when jsonb_typeof(options) = 'array' then jsonb_array_length(options) >= 2
        else false
      end
      and options ? answer_key
    )
    or (type = 'essay' and rubric is not null)
    or (type = 'flashcard' and answer_key is not null)
  )
);

alter table public.profiles enable row level security;
alter table public.study_sets enable row level security;
alter table public.questions enable row level security;

create policy "Users can view their own profile; admins can view all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Users can see published or owned study sets"
  on public.study_sets for select to anon, authenticated
  using (
    status = 'published'
    or (select auth.uid()) is not null
       and (created_by = (select auth.uid()) or (select public.is_admin()))
  );

create policy "Authenticated users can submit pending study sets"
  on public.study_sets for insert to authenticated
  with check (created_by = (select auth.uid()) and status = 'pending');

create policy "Admins can review study sets"
  on public.study_sets for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Owners can remove their pending submissions"
  on public.study_sets for delete to authenticated
  using (created_by = (select auth.uid()) and status = 'pending');

create policy "Questions visible with their published or owned set"
  on public.questions for select to anon, authenticated
  using (
    exists (
      select 1 from public.study_sets s
      where s.id = study_set_id
      and (
        s.status = 'published'
        or (select auth.uid()) is not null
           and (s.created_by = (select auth.uid()) or (select public.is_admin()))
      )
    )
  );

create policy "Owners can add questions to their pending set"
  on public.questions for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and exists (
      select 1 from public.study_sets s
      where s.id = study_set_id and s.created_by = (select auth.uid()) and s.status = 'pending'
    )
  );

create policy "Admins can remove submitted questions"
  on public.questions for delete to authenticated
  using ((select public.is_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'study-outlines',
  'study-outlines',
  false,
  10485760,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can upload their own outline files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'study-outlines'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can read published files or their own submissions"
  on storage.objects for select to anon, authenticated
  using (
    bucket_id = 'study-outlines'
    and (
      exists (
        select 1 from public.study_sets s
        where s.document_path = name and s.status = 'published'
      )
      or (
        (select auth.uid()) is not null
        and (
          (storage.foldername(name))[1] = (select auth.uid())::text
          or (select public.is_admin())
        )
      )
    )
  );

create policy "Owners can delete their own outline files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'study-outlines'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

