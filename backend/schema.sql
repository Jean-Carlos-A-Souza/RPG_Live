create table public.rpg_accounts (
 login text primary key, salt text not null, digest text not null,
 role text not null default 'player' check (role in ('master','player')),
 created_at timestamptz not null default now()
);
create table public.rpg_sessions (
 token_hash text primary key, login text not null references public.rpg_accounts(login) on delete cascade,
 expires_at timestamptz not null
);
create index rpg_sessions_login_idx on public.rpg_sessions(login);
create table public.rpg_login_limits (
 login text primary key, attempts integer not null default 0, window_start timestamptz not null default now()
);
create table public.rpg_campaign (
 id integer primary key check (id=1), rev integer not null default 0, state jsonb
);
insert into public.rpg_campaign(id) values(1);
alter table public.rpg_accounts enable row level security;
alter table public.rpg_sessions enable row level security;
alter table public.rpg_login_limits enable row level security;
alter table public.rpg_campaign enable row level security;
revoke all on public.rpg_accounts,public.rpg_sessions,public.rpg_login_limits,public.rpg_campaign from anon,authenticated;
grant all on public.rpg_accounts,public.rpg_sessions,public.rpg_login_limits,public.rpg_campaign to service_role;
insert into storage.buckets(id,name,public,file_size_limit) values('rpg-media','rpg-media',false,31457280) on conflict(id) do nothing;
create or replace function public.rpg_attempt(p_login text)
returns integer language sql security invoker set search_path='' as $$
 insert into public.rpg_login_limits(login,attempts,window_start) values(p_login,1,now())
 on conflict(login) do update set
 attempts=case when public.rpg_login_limits.window_start < now()-interval '10 minutes' then 1 else public.rpg_login_limits.attempts+1 end,
 window_start=case when public.rpg_login_limits.window_start < now()-interval '10 minutes' then now() else public.rpg_login_limits.window_start end
 returning attempts;
$$;
revoke execute on function public.rpg_attempt(text) from public,anon,authenticated;
grant execute on function public.rpg_attempt(text) to service_role;

-- v0.8.1: personagens pré-mesa, migrados atomicamente na primeira abertura.
alter table public.rpg_campaign add column if not exists pending_characters jsonb not null default '[]'::jsonb;
