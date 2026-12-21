-- =============================================================================
-- Shonali — Supabase schema
-- Run this in the Supabase Dashboard → SQL Editor (or via the Supabase CLI).
-- It is idempotent-ish: safe to re-run. Tables use "create table if not
-- exists" and every policy is dropped before it is (re)created.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  full_name text,
  country text,
  city text,
  language text default 'en',
  hero_points int default 0,
  created_at timestamptz default now()
);

create table if not exists public.problems (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  title text,
  description text,
  category text,
  image_url text,
  latitude double precision,
  longitude double precision,
  country text,
  city text,
  status text default 'open',
  ai_diagnosis text,
  upvotes int default 0,
  created_at timestamptz default now()
);

create table if not exists public.solutions (
  id uuid primary key default gen_random_uuid(),
  problem_id uuid references public.problems (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  country text,
  title text,
  description text,
  steps jsonb,
  verified boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.grants (
  id uuid primary key default gen_random_uuid(),
  provider text,
  title text,
  description text,
  amount_min numeric,
  amount_max numeric,
  categories jsonb,
  countries jsonb,
  deadline date,
  apply_url text,
  created_at timestamptz default now()
);

-- Helpful indexes for the common lookups (map, lists, joins).
create index if not exists problems_user_id_idx on public.problems (user_id);
create index if not exists problems_status_idx on public.problems (status);
create index if not exists problems_category_idx on public.problems (category);
create index if not exists problems_created_at_idx on public.problems (created_at desc);
create index if not exists solutions_problem_id_idx on public.solutions (problem_id);
create index if not exists solutions_user_id_idx on public.solutions (user_id);
create index if not exists grants_deadline_idx on public.grants (deadline);

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
-- Public read on every table. Authenticated users may insert/update/delete
-- only their own rows (profiles: id = auth.uid(); problems/solutions:
-- user_id = auth.uid()). Grants have no owner column, so they are read-only
-- for clients and are managed from the dashboard / service role.
-- Authenticated users may also update problems they do not own so they can
-- upvote; a trigger below restricts non-owners to changing only `upvotes`.

alter table public.profiles enable row level security;
alter table public.problems enable row level security;
alter table public.solutions enable row level security;
alter table public.grants enable row level security;

-- profiles --------------------------------------------------------------------
drop policy if exists "profiles: public read" on public.profiles;
create policy "profiles: public read"
  on public.profiles for select
  using (true);

drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "profiles: delete own" on public.profiles;
create policy "profiles: delete own"
  on public.profiles for delete
  to authenticated
  using (id = auth.uid());

-- problems --------------------------------------------------------------------
drop policy if exists "problems: public read" on public.problems;
create policy "problems: public read"
  on public.problems for select
  using (true);

drop policy if exists "problems: insert own" on public.problems;
create policy "problems: insert own"
  on public.problems for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "problems: update own" on public.problems;
create policy "problems: update own"
  on public.problems for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Upvoting: any signed-in user may update a problem row. The
-- guard_problem_upvote trigger below ensures non-owners can only change the
-- `upvotes` counter, so this policy cannot be used to edit someone else's
-- problem.
drop policy if exists "problems: upvote update for authenticated" on public.problems;
create policy "problems: upvote update for authenticated"
  on public.problems for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "problems: delete own" on public.problems;
create policy "problems: delete own"
  on public.problems for delete
  to authenticated
  using (user_id = auth.uid());

-- solutions -------------------------------------------------------------------
drop policy if exists "solutions: public read" on public.solutions;
create policy "solutions: public read"
  on public.solutions for select
  using (true);

drop policy if exists "solutions: insert own" on public.solutions;
create policy "solutions: insert own"
  on public.solutions for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "solutions: update own" on public.solutions;
create policy "solutions: update own"
  on public.solutions for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "solutions: delete own" on public.solutions;
create policy "solutions: delete own"
  on public.solutions for delete
  to authenticated
  using (user_id = auth.uid());

-- grants ----------------------------------------------------------------------
drop policy if exists "grants: public read" on public.grants;
create policy "grants: public read"
  on public.grants for select
  using (true);
-- No client insert/update/delete policies for grants: add and edit grant rows
-- from the Supabase dashboard (Table Editor) or with the service-role key,
-- which bypasses RLS.

-- -----------------------------------------------------------------------------
-- Guard: non-owners updating a problem may only change `upvotes`
-- -----------------------------------------------------------------------------
create or replace function public.guard_problem_upvote()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Service role / SQL editor (no auth.uid()) and the owner may change anything.
  if auth.uid() is null or old.user_id = auth.uid() then
    return new;
  end if;

  if new.id is distinct from old.id
     or new.user_id is distinct from old.user_id
     or new.title is distinct from old.title
     or new.description is distinct from old.description
     or new.category is distinct from old.category
     or new.image_url is distinct from old.image_url
     or new.latitude is distinct from old.latitude
     or new.longitude is distinct from old.longitude
     or new.country is distinct from old.country
     or new.city is distinct from old.city
     or new.status is distinct from old.status
     or new.ai_diagnosis is distinct from old.ai_diagnosis
     or new.created_at is distinct from old.created_at then
    raise exception 'Only the problem owner can edit this problem; other users may only upvote.';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_problem_upvote_trigger on public.problems;
create trigger guard_problem_upvote_trigger
  before update on public.problems
  for each row execute function public.guard_problem_upvote();

-- -----------------------------------------------------------------------------
-- Auto-create a profile when a new auth user signs up
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, full_name, country, city, language)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'username', ''),
      split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 6)
    ),
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'country',
    new.raw_user_meta_data ->> 'city',
    coalesce(nullif(new.raw_user_meta_data ->> 'language', ''), 'en')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Storage: 'problem-images' bucket (public read, authenticated upload)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('problem-images', 'problem-images', true)
on conflict (id) do nothing;

drop policy if exists "problem-images: public read" on storage.objects;
create policy "problem-images: public read"
  on storage.objects for select
  using (bucket_id = 'problem-images');

drop policy if exists "problem-images: authenticated upload" on storage.objects;
create policy "problem-images: authenticated upload"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'problem-images');

drop policy if exists "problem-images: owner update" on storage.objects;
create policy "problem-images: owner update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'problem-images' and owner = auth.uid())
  with check (bucket_id = 'problem-images' and owner = auth.uid());

drop policy if exists "problem-images: owner delete" on storage.objects;
create policy "problem-images: owner delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'problem-images' and owner = auth.uid());

-- -----------------------------------------------------------------------------
-- Seed grants (example rows — replace with real programmes before launch)
-- -----------------------------------------------------------------------------
insert into public.grants
  (provider, title, description, amount_min, amount_max, categories, countries, deadline, apply_url)
select *
from (
  values
    (
      'Community Innovation Fund',
      'Neighbourhood Fix-It Grant',
      'Small grants for community-led repairs: broken footpaths, street lighting, drainage, and public-space clean-ups.',
      500, 5000,
      '["infrastructure", "environment"]'::jsonb,
      '["global"]'::jsonb,
      (current_date + interval '90 days')::date,
      'https://example.org/grants/neighbourhood-fix-it'
    ),
    (
      'Clean Water Alliance',
      'Safe Water Access Grant',
      'Funding for water filtration, well repair, and safe drinking-water points in underserved communities.',
      1000, 25000,
      '["water", "health"]'::jsonb,
      '["global"]'::jsonb,
      (current_date + interval '120 days')::date,
      'https://example.org/grants/safe-water'
    ),
    (
      'Green Streets Initiative',
      'Urban Greening Micro-Grant',
      'Micro-grants for tree planting, community gardens, and waste-sorting points in dense neighbourhoods.',
      250, 3000,
      '["environment", "waste"]'::jsonb,
      '["global"]'::jsonb,
      (current_date + interval '60 days')::date,
      'https://example.org/grants/urban-greening'
    ),
    (
      'Digital Inclusion Trust',
      'Community Connectivity Grant',
      'Support for public Wi-Fi points, device libraries, and digital-literacy programmes run by local groups.',
      2000, 15000,
      '["technology", "education"]'::jsonb,
      '["global"]'::jsonb,
      (current_date + interval '150 days')::date,
      'https://example.org/grants/connectivity'
    )
) as seed (provider, title, description, amount_min, amount_max, categories, countries, deadline, apply_url)
where not exists (
  select 1 from public.grants g
  where g.provider = seed.provider and g.title = seed.title
);

-- Atomic upvote increment (called from the app via supabase.rpc)
create or replace function public.increment_problem_upvotes(problem_id uuid)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.problems set upvotes = upvotes + 1 where id = problem_id returning upvotes;
$$;
grant execute on function public.increment_problem_upvotes(uuid) to anon, authenticated;
