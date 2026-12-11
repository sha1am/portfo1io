-- Public portfolio content with owner-only writes.
-- Paste this into Supabase Dashboard > SQL Editor after creating a project.

create table if not exists public.site_content (
  id text primary key check (id = 'portfolio'),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;
revoke all on table public.site_content from public, anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;

-- Requiring Google in app_metadata prevents an email/password account with an
-- unverified owner address from satisfying the write policies.
create or replace function public.is_portfolio_owner()
returns boolean
language sql
stable
as $$
  select
    lower(coalesce((select auth.jwt() ->> 'email'), '')) = 'shadab.connect17@gmail.com'
    and coalesce(
      ((select auth.jwt()) -> 'app_metadata' -> 'providers') @> '["google"]'::jsonb,
      false
    );
$$;

revoke all on function public.is_portfolio_owner() from public, anon;
grant execute on function public.is_portfolio_owner() to authenticated;

drop policy if exists "Anyone can read portfolio content" on public.site_content;
create policy "Anyone can read portfolio content"
  on public.site_content
  for select
  to anon, authenticated
  using (id = 'portfolio');

drop policy if exists "Portfolio owner can create content" on public.site_content;
create policy "Portfolio owner can create content"
  on public.site_content
  for insert
  to authenticated
  with check (
    id = 'portfolio'
    and (select public.is_portfolio_owner())
  );

drop policy if exists "Portfolio owner can update content" on public.site_content;
create policy "Portfolio owner can update content"
  on public.site_content
  for update
  to authenticated
  using (
    id = 'portfolio'
    and (select public.is_portfolio_owner())
  )
  with check (
    id = 'portfolio'
    and (select public.is_portfolio_owner())
  );

-- Public image reads are needed for the profile picture. Uploads and changes
-- remain restricted to the owner's authenticated Google account.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-assets',
  'portfolio-assets',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'portfolio-assets');

drop policy if exists "Portfolio owner can upload images" on storage.objects;
create policy "Portfolio owner can upload images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-assets'
    and (select public.is_portfolio_owner())
  );

drop policy if exists "Portfolio owner can update images" on storage.objects;
create policy "Portfolio owner can update images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'portfolio-assets'
    and (select public.is_portfolio_owner())
  )
  with check (
    bucket_id = 'portfolio-assets'
    and (select public.is_portfolio_owner())
  );

drop policy if exists "Portfolio owner can delete images" on storage.objects;
create policy "Portfolio owner can delete images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'portfolio-assets'
    and (select public.is_portfolio_owner())
  );
