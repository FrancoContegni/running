-- Migration 0001_initial.sql
-- Phase 1: Core tables — profiles and leads only (D-06: progressive migrations)

-- Profiles table (extends auth.users)
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  level       text check (level in ('beginner', 'intermediate', 'advanced')),
  role        text not null default 'member' check (role in ('member', 'admin')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Users can only read/update their own profile
create policy "profiles: users read own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: users update own"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on user signup (D-05: post-payment first login creates profile)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Leads table (no auth.users link — pre-payment, D-01)
create table public.leads (
  id              uuid primary key default gen_random_uuid(),
  email           text not null,
  funnel_stage    text not null default 'email_captured'
                    check (funnel_stage in (
                      'email_captured',
                      'assessment_started',
                      'assessment_completed',
                      'checkout_started',
                      'converted'
                    )),
  assessment_data jsonb,           -- full answers blob (D-02)
  assigned_level  text check (assigned_level in ('beginner', 'intermediate', 'advanced')),
  locale          text,            -- es | es-AR | es-MX
  converted_user_id uuid references public.profiles(id),  -- ACCS-07: set when lead -> user
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.leads enable row level security;

-- Leads are write-only from public (anonymous inserts via service role in Server Actions)
-- No SELECT for authenticated users — admin reads via service_role key
-- Anon/public can insert (lead capture):
create policy "leads: anon insert"
  on public.leads for insert
  to anon
  with check (true);

-- Admins can read all leads (checked via profiles.role)
create policy "leads: admin read"
  on public.leads for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );
