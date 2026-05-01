-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users profile table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null,
  avatar_url text,
  role text not null check (role in ('seeker', 'employer')) default 'seeker',
  phone text,
  location text,
  bio text,
  skills text[],
  cv_url text,
  created_at timestamptz default now()
);

-- Companies table
create table public.companies (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  logo_url text,
  description text,
  website text,
  location text not null,
  industry text not null,
  size text,
  created_at timestamptz default now()
);

-- Jobs table
create table public.jobs (
  id uuid default uuid_generate_v4() primary key,
  company_id uuid references public.companies(id) on delete cascade,
  title text not null,
  description text not null,
  requirements text not null,
  salary_min numeric,
  salary_max numeric,
  salary_currency text default 'USD',
  job_type text not null check (job_type in ('full_time','part_time','contract','internship','remote')),
  category text not null,
  location text not null,
  deadline date not null,
  is_active boolean default true,
  views integer default 0,
  created_at timestamptz default now()
);

-- Applications table
create table public.applications (
  id uuid default uuid_generate_v4() primary key,
  job_id uuid references public.jobs(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  cover_letter text,
  cv_url text,
  status text not null check (status in ('pending','viewed','shortlisted','rejected','accepted')) default 'pending',
  created_at timestamptz default now(),
  unique(job_id, user_id)
);

-- Saved jobs table
create table public.saved_jobs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, job_id)
);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.saved_jobs enable row level security;

-- Profiles: users can read all, update own
create policy "Public profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can insert their own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Companies: public read, employer can manage own
create policy "Companies are viewable by everyone" on public.companies for select using (true);
create policy "Employers can insert companies" on public.companies for insert with check (auth.uid() = user_id);
create policy "Employers can update own company" on public.companies for update using (auth.uid() = user_id);
create policy "Employers can delete own company" on public.companies for delete using (auth.uid() = user_id);

-- Jobs: public read active jobs, employer manage own
create policy "Active jobs are viewable by everyone" on public.jobs for select using (is_active = true);
create policy "Employers can insert jobs" on public.jobs for insert with check (
  exists (select 1 from public.companies where id = company_id and user_id = auth.uid())
);
create policy "Employers can update own jobs" on public.jobs for update using (
  exists (select 1 from public.companies where id = company_id and user_id = auth.uid())
);
create policy "Employers can delete own jobs" on public.jobs for delete using (
  exists (select 1 from public.companies where id = company_id and user_id = auth.uid())
);

-- Applications: seekers see own, employers see for their jobs
create policy "Seekers can view own applications" on public.applications for select using (auth.uid() = user_id);
create policy "Seekers can insert applications" on public.applications for insert with check (auth.uid() = user_id);
create policy "Seekers can delete own applications" on public.applications for delete using (auth.uid() = user_id);
create policy "Employers can view applications to their jobs" on public.applications for select using (
  exists (select 1 from public.jobs j join public.companies c on j.company_id = c.id where j.id = job_id and c.user_id = auth.uid())
);
create policy "Employers can update application status" on public.applications for update using (
  exists (select 1 from public.jobs j join public.companies c on j.company_id = c.id where j.id = job_id and c.user_id = auth.uid())
);

-- Saved jobs: users manage own
create policy "Users can manage own saved jobs" on public.saved_jobs for all using (auth.uid() = user_id);

-- Function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
