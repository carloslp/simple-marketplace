alter table public.users_profiles enable row level security;
alter table public.products enable row level security;

drop policy if exists "Users can read their own profile" on public.users_profiles;
create policy "Users can read their own profile"
on public.users_profiles
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own profile" on public.users_profiles;
create policy "Users can insert their own profile"
on public.users_profiles
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own profile" on public.users_profiles;
create policy "Users can update their own profile"
on public.users_profiles
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
on public.products
for select
to public
using (status = 'active');

drop policy if exists "Users can read their own products" on public.products;
create policy "Users can read their own products"
on public.products
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own products" on public.products;
create policy "Users can insert their own products"
on public.products
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own products" on public.products;
create policy "Users can update their own products"
on public.products
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own products" on public.products;
create policy "Users can delete their own products"
on public.products
for delete
to authenticated
using (auth.uid() = user_id);
