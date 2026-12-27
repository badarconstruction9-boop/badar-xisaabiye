-- Badar Group: ku shub dhammaan faylkan Supabase > SQL Editor > Run (hal mar ama dhawr jeer, labadaba waa OK)

-- Ha ku socodsiin mashruuc leh system kale
do $$ declare t text; begin
  foreach t in array array['profiles','debtors','payments','notes','expenses','settings'] loop
    if to_regclass('public.'||t) is not null and obj_description(to_regclass('public.'||t),'pg_class') is distinct from 'badar' then
      raise exception 'Jadwalka "%" hore ayuu u jiray. Samee mashruuc Supabase cusub.', t;
    end if;
  end loop;
end $$;

create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'pending' check (role in ('admin','user','pending'))
);
create table if not exists public.debtors(
  id text primary key,
  data jsonb not null,
  phone_key text generated always as (
    regexp_replace(regexp_replace(regexp_replace(coalesce(data->>'phone',''),'\D','','g'),'^(00)?252',''),'^0','')
  ) stored,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create unique index if not exists debtors_phone on public.debtors(phone_key) where phone_key <> '';
create table if not exists public.payments(
  id text primary key,
  debtor_id text not null references public.debtors(id) on delete restrict,
  branch text not null,
  amount numeric(14,2) not null check (amount > 0),
  date date not null,
  method text, collector text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create table if not exists public.notes(
  id text primary key,
  debtor_id text not null references public.debtors(id) on delete cascade,
  date date not null, text text not null, promise date,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create table if not exists public.expenses(
  id text primary key, data jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists public.settings(
  id int primary key check (id = 1), data jsonb not null
);

comment on table public.profiles is 'badar';
comment on table public.debtors is 'badar';
comment on table public.payments is 'badar';
comment on table public.notes is 'badar';
comment on table public.expenses is 'badar';
comment on table public.settings is 'badar';

-- Qof kasta oo cusub = 'pending' (waxba ma arko) ilaa aad adigu ogolaato
create or replace function public.new_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id,email) values (new.id,new.email) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists badar_on_auth_user on auth.users;
create trigger badar_on_auth_user after insert on auth.users for each row execute function public.new_profile();
insert into public.profiles(id,email) select id,email from auth.users on conflict (id) do nothing;

create or replace function public.my_role() returns text language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid()
$$;

-- Laba PC isku mar ma qaadi karaan lacag ka badan haraaga
create or replace function public.check_payment() returns trigger language plpgsql security definer set search_path = public as $$
declare owed numeric; paid numeric;
begin
  if exists (select 1 from payments where id = new.id) then return new; end if;
  perform 1 from debtors where id = new.debtor_id for update;
  select coalesce(sum((d->>'amount')::numeric),0) into owed
    from debtors, jsonb_array_elements(data->'debts') d where debtors.id = new.debtor_id and d->>'branch' = new.branch;
  select coalesce(sum(amount),0) into paid from payments where debtor_id = new.debtor_id and branch = new.branch;
  if paid + new.amount > owed then raise exception 'Lacagtu way ka badan tahay haraaga (%).', owed - paid; end if;
  return new;
end $$;
drop trigger if exists payment_limit on public.payments;
create trigger payment_limit before insert on public.payments for each row execute function public.check_payment();

alter table public.profiles enable row level security;
alter table public.debtors  enable row level security;
alter table public.payments enable row level security;
alter table public.notes    enable row level security;
alter table public.expenses enable row level security;
alter table public.settings enable row level security;

revoke all on public.profiles, public.debtors, public.payments, public.notes, public.expenses, public.settings from anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.debtors, public.payments, public.notes, public.expenses, public.settings to authenticated;

do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies where schemaname='public' and tablename in ('profiles','debtors','payments','notes','expenses','settings') loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

create policy own on public.profiles for select to authenticated using (id = auth.uid());

create policy r on public.debtors for select to authenticated using (my_role() in ('admin','user'));
create policy c on public.debtors for insert to authenticated with check (my_role() in ('admin','user'));
create policy u on public.debtors for update to authenticated using (my_role()='admin') with check (my_role()='admin');
create policy d on public.debtors for delete to authenticated using (my_role()='admin');

create policy r on public.payments for select to authenticated using (my_role() in ('admin','user'));
create policy c on public.payments for insert to authenticated with check (my_role() in ('admin','user') and created_by = auth.uid());
create policy d on public.payments for delete to authenticated using (my_role()='admin');

create policy r on public.notes for select to authenticated using (my_role() in ('admin','user'));
create policy c on public.notes for insert to authenticated with check (my_role() in ('admin','user'));
create policy d on public.notes for delete to authenticated using (my_role()='admin');

create policy a on public.expenses for all to authenticated using (my_role()='admin') with check (my_role()='admin');

create policy r on public.settings for select to authenticated using (my_role() in ('admin','user'));
create policy c on public.settings for insert to authenticated with check (my_role()='admin');
create policy u on public.settings for update to authenticated using (my_role()='admin') with check (my_role()='admin');

-- Isla markiiba PC-yada kale ha arkaan isbeddelka
do $$ declare t text; begin
  foreach t in array array['debtors','payments','notes','expenses','settings'] loop
    if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
