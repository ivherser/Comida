-- Web de comidas: registro de comidas/cenas y ajustes de propuesta.
-- Idempotente: se puede ejecutar más de una vez en Supabase → SQL Editor.
create table if not exists public.meal_log (
  fecha date not null,
  tipo text not null check (tipo in ('comida','cena')),
  plato text not null,
  grupo text not null,
  legumbre boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (fecha, tipo)
);
create table if not exists public.meal_plan_overrides (
  fecha date primary key,
  plato text not null,
  grupo text not null,
  legumbre boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.meal_log enable row level security;
alter table public.meal_plan_overrides enable row level security;
drop policy if exists "meal_log anon todo" on public.meal_log;
create policy "meal_log anon todo" on public.meal_log
  for all to anon using (true) with check (true);
drop policy if exists "meal_plan_overrides anon todo" on public.meal_plan_overrides;
create policy "meal_plan_overrides anon todo" on public.meal_plan_overrides
  for all to anon using (true) with check (true);
