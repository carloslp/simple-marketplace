create extension if not exists "pgcrypto";

create table if not exists public.users_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  account_type text not null default 'free' check (account_type in ('free', 'pro')),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 120),
  description text not null check (char_length(trim(description)) between 10 and 1000),
  price numeric(10, 2) not null check (price >= 0),
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists products_user_id_idx on public.products (user_id);
create index if not exists products_status_idx on public.products (status);
create index if not exists products_created_at_idx on public.products (created_at desc);
