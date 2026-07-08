create or replace function public.enforce_active_products_limit()
returns trigger
language plpgsql
as $$
declare
  active_products_count integer;
  current_account_type text;
begin
  if new.status <> 'active' then
    return new;
  end if;

  select coalesce(account_type, 'free')
  into current_account_type
  from public.users_profiles
  where user_id = new.user_id;

  if coalesce(current_account_type, 'free') <> 'free' then
    return new;
  end if;

  select count(*)
  into active_products_count
  from public.products
  where user_id = new.user_id
    and status = 'active'
    and (tg_op = 'INSERT' or id <> new.id);

  if active_products_count >= 5 then
    raise exception 'Solo puedes tener hasta 5 productos activos con una cuenta free.'
      using errcode = 'P0001',
            hint = 'Cambia un producto existente a inactive antes de publicar otro activo.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_active_products_limit on public.products;

create trigger trg_enforce_active_products_limit
before insert or update of status, user_id
on public.products
for each row
execute function public.enforce_active_products_limit();
