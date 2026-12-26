-- 009: Agents who bring clients, and their commission on each loan.
-- Commission = interest earned x the agent's rate on that loan.
-- Safe to run more than once.

create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default public.default_tenant_id() references public.tenants(id) on delete cascade,
  name text not null,
  phone text,
  default_rate numeric not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists agents_tenant_id_idx on public.agents (tenant_id);

do $$ begin
  alter table public.agents add constraint agents_rate_range check (default_rate >= 0 and default_rate <= 100);
exception when duplicate_object then null; end $$;

alter table public.agents enable row level security;

-- Each business sees and edits only its own agents
drop policy if exists agents_tenant on public.agents;
create policy agents_tenant on public.agents for all to authenticated
  using (tenant_id = public.auth_tenant_id())
  with check (tenant_id = public.auth_tenant_id());

-- Suspended businesses can't change agents (same lock as loans)
drop policy if exists subscription_insert on public.agents;
drop policy if exists subscription_update on public.agents;
drop policy if exists subscription_delete on public.agents;
create policy subscription_insert on public.agents as restrictive for insert to authenticated with check (public.tenant_can_write());
create policy subscription_update on public.agents as restrictive for update to authenticated using (public.tenant_can_write()) with check (public.tenant_can_write());
create policy subscription_delete on public.agents as restrictive for delete to authenticated using (public.tenant_can_write());

-- Agent details on each loan (kept on the settled copy too)
alter table public.loans
  add column if not exists agent_id uuid references public.agents(id) on delete set null,
  add column if not exists agent_name text,
  add column if not exists agent_rate numeric,
  add column if not exists agent_paid_at timestamptz;

alter table public.settled_loans
  add column if not exists agent_id uuid references public.agents(id) on delete set null,
  add column if not exists agent_name text,
  add column if not exists agent_rate numeric,
  add column if not exists agent_paid_at timestamptz;

select 'agents ready' as status, (select count(*) from public.agents) as agents;
