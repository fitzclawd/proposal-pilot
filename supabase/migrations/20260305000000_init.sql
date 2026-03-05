-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  logo_url text,
  brand_color text default '#6366f1',
  default_hourly_rate integer default 150,
  services text[] default array[]::text[],
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Templates table
create table public.templates (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  category text not null check (category in ('web-dev', 'design', 'consulting', 'marketing', 'custom')),
  description text,
  content jsonb not null default '{}'::jsonb,
  is_builtin boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Proposals table
create table public.proposals (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  template_id uuid references public.templates(id) on delete set null,
  title text not null,
  client_name text,
  client_email text,
  status text not null default 'draft' check (status in ('draft', 'sent', 'viewed', 'accepted', 'rejected')),
  raw_brief text,
  content jsonb not null default '{}'::jsonb,
  share_token uuid default uuid_generate_v4() unique,
  share_views integer default 0,
  last_viewed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Waitlist table (for landing page)
create table public.waitlist (
  id uuid default uuid_generate_v4() primary key,
  email text not null unique,
  name text,
  created_at timestamptz default now()
);

-- RLS
alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.proposals enable row level security;
alter table public.waitlist enable row level security;

-- Profiles policies
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Templates policies
create policy "Users can view own and builtin templates" on public.templates for select using (is_builtin = true or auth.uid() = user_id);
create policy "Users can create own templates" on public.templates for insert with check (auth.uid() = user_id);
create policy "Users can update own templates" on public.templates for update using (auth.uid() = user_id);
create policy "Users can delete own templates" on public.templates for delete using (auth.uid() = user_id);

-- Proposals policies
create policy "Users can view own proposals" on public.proposals for select using (auth.uid() = user_id);
create policy "Users can create own proposals" on public.proposals for insert with check (auth.uid() = user_id);
create policy "Users can update own proposals" on public.proposals for update using (auth.uid() = user_id);
create policy "Users can delete own proposals" on public.proposals for delete using (auth.uid() = user_id);

-- Public share access (no auth)
create policy "Anyone can view shared proposals" on public.proposals for select using (share_token is not null);

-- Waitlist (anyone can insert)
create policy "Anyone can join waitlist" on public.waitlist for insert with check (true);
create policy "Anyone can view waitlist count" on public.waitlist for select using (true);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Seed built-in templates
insert into public.templates (user_id, name, category, description, content, is_builtin) values
(null, 'Web Development Project', 'web-dev', 'Full-stack web development proposal template', '{
  "sections": [
    {"id": "executive_summary", "title": "Executive Summary", "content": ""},
    {"id": "project_overview", "title": "Project Overview", "content": ""},
    {"id": "scope_of_work", "title": "Scope of Work", "content": ""},
    {"id": "technical_approach", "title": "Technical Approach", "content": ""},
    {"id": "timeline", "title": "Project Timeline", "content": ""},
    {"id": "pricing", "title": "Investment", "content": ""},
    {"id": "terms", "title": "Terms & Conditions", "content": ""}
  ]
}'::jsonb, true),
(null, 'Design Project', 'design', 'Brand design and visual identity proposal template', '{
  "sections": [
    {"id": "executive_summary", "title": "Executive Summary", "content": ""},
    {"id": "design_brief", "title": "Design Brief", "content": ""},
    {"id": "deliverables", "title": "Deliverables", "content": ""},
    {"id": "creative_process", "title": "Creative Process", "content": ""},
    {"id": "timeline", "title": "Timeline", "content": ""},
    {"id": "pricing", "title": "Investment", "content": ""},
    {"id": "terms", "title": "Terms & Conditions", "content": ""}
  ]
}'::jsonb, true),
(null, 'Consulting Engagement', 'consulting', 'Business consulting and advisory proposal template', '{
  "sections": [
    {"id": "executive_summary", "title": "Executive Summary", "content": ""},
    {"id": "situation_analysis", "title": "Situation Analysis", "content": ""},
    {"id": "approach", "title": "Our Approach", "content": ""},
    {"id": "deliverables", "title": "Deliverables", "content": ""},
    {"id": "timeline", "title": "Engagement Timeline", "content": ""},
    {"id": "pricing", "title": "Investment", "content": ""},
    {"id": "terms", "title": "Terms & Conditions", "content": ""}
  ]
}'::jsonb, true);
