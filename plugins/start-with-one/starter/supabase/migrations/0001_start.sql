-- Accounts, feedback, and the Road to One.
-- Row-level security: people see only their own rows. Admins see everything here.
begin;

create schema if not exists private;

-- Who may open /admin. Nobody can add themselves: see scripts/make-admin.mjs.
create table private.admins (user_id uuid primary key references auth.users (id) on delete cascade);
alter table private.admins enable row level security;
revoke all on private.admins from public, anon, authenticated;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.admins where user_id = auth.uid()) $$;
revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  email text not null,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  -- How often the app really helped them, and when it last did.
  useful integer not null default 0,
  useful_at timestamptz
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (user_id) on delete cascade,
  kind text not null check (kind in ('idea', 'problem', 'love', 'score')),
  score text check (score in ('very', 'somewhat', 'not')),
  text text not null default '' check (length(text) <= 2000),
  page text not null check (length(page) <= 100),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  check ((kind = 'score') = (score is not null)),
  check (kind = 'score' or length(trim(text)) > 0)
);
create index on public.feedback (user_id, created_at);

-- One row, on purpose.
create table public.the_one (
  id integer primary key default 1 check (id = 1),
  name text not null check (length(trim(name)) between 1 and 80),
  problem text not null default '' check (length(problem) <= 1000),
  words text not null default '' check (length(words) <= 1000),
  gave text not null default 'nothing' check (gave in ('nothing', 'time', 'intro', 'money')),
  updated_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  person text not null check (length(trim(person)) between 1 and 80),
  -- Set when the person has an account.
  user_id uuid references public.profiles (user_id) on delete cascade,
  happened_on date not null,
  said text not null check (length(trim(said)) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index on public.conversations (user_id);
create index on public.conversations (happened_on);

alter table public.profiles enable row level security;
alter table public.feedback enable row level security;
alter table public.the_one enable row level security;
alter table public.conversations enable row level security;
revoke all on public.profiles, public.feedback, public.the_one, public.conversations from public, anon, authenticated;
grant select on public.profiles, public.feedback, public.the_one, public.conversations to authenticated;
grant update (answered_at) on public.feedback to authenticated;
grant insert, update on public.the_one to authenticated;
grant insert, delete on public.conversations to authenticated;

create policy "own profile, or admin" on public.profiles for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "own feedback, or admin" on public.feedback for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "admin answers" on public.feedback for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin only" on public.the_one for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin only" on public.conversations for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Opens the account the first time, and notes each visit after that.
create function public.arrive() returns table (name text, admin boolean)
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'NOT_LOGGED_IN'; end if;
  insert into public.profiles as p (user_id, name, email)
    select u.id, left(coalesce(nullif(trim(u.raw_user_meta_data ->> 'name'), ''), nullif(split_part(u.email, '@', 1), ''), 'Someone'), 80), coalesce(u.email, '')
    from auth.users u where u.id = auth.uid()
  on conflict (user_id) do update set seen_at = now() where p.seen_at < now() - interval '5 minutes';
  return query select p.name, private.is_admin() from public.profiles p where p.user_id = auth.uid();
end $$;

-- The app helped. Call it from useful() in the app.
create function public.count_useful() returns void
language sql security definer set search_path = ''
as $$ update public.profiles set useful = useful + 1, useful_at = now() where user_id = auth.uid() $$;

-- False means they've sent a lot today.
create function public.give_feedback(kind text, score text, words text, page text) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'NOT_LOGGED_IN'; end if;
  if (select count(*) from public.feedback f where f.user_id = auth.uid() and f.created_at > now() - interval '1 day') >= 20 then return false; end if;
  insert into public.feedback (user_id, kind, score, text, page) values (auth.uid(), give_feedback.kind, give_feedback.score, coalesce(words, ''), give_feedback.page);
  return true;
end $$;

-- Deletes the login, and with it everything above that belongs to them.
create function public.delete_my_account() returns void
language sql security definer set search_path = ''
as $$ delete from auth.users where id = auth.uid() $$;

-- Only the secret key can do this, from the builder's own computer.
create function public.make_admin(person_email text) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare who uuid;
begin
  -- Only a checked email, so nobody can sign up as someone else and be made admin.
  select id into who from auth.users where lower(email) = lower(trim(person_email)) and email_confirmed_at is not null;
  if who is null then return false; end if;
  insert into private.admins values (who) on conflict do nothing;
  return true;
end $$;

revoke all on function public.arrive(), public.count_useful(), public.give_feedback(text, text, text, text), public.delete_my_account(), public.make_admin(text) from public, anon, authenticated;
grant execute on function public.arrive(), public.count_useful(), public.give_feedback(text, text, text, text), public.delete_my_account() to authenticated;
grant execute on function public.make_admin(text) to service_role;

commit;
