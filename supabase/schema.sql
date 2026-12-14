create table if not exists public.athlete_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  display_name text not null default 'Jugador',
  weight_kg numeric(5,2) not null default 75.0,
  position text not null default 'Armador',
  updated_at timestamptz not null default now()
);

create table if not exists public.training_day_loads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  session_date date not null default current_date,
  day_type text not null check (day_type in ('descanso', 'moderado', 'partido', 'torneo')),
  source text not null default 'manual',
  created_at timestamptz not null default now(),
  unique (user_id, session_date)
);

create table if not exists public.foods_cl (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  serving_label text not null default '100 g',
  serving_grams numeric(6,2) not null default 100,
  kcal_100g numeric(6,2) not null,
  cho_100g numeric(6,2) not null,
  pro_100g numeric(6,2) not null,
  fat_100g numeric(6,2) not null,
  fiber_100g numeric(6,2) not null default 0,
  verified_decreto_977 boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.meal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  meal_slot text not null,
  dish_name text not null,
  cooking_method text not null default 'A la plancha',
  kcal numeric(7,2) not null,
  cho_g numeric(6,2) not null,
  pro_g numeric(6,2) not null,
  fat_g numeric(6,2) not null,
  fiber_g numeric(6,2) not null default 0,
  components jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.athlete_profiles enable row level security;
alter table public.training_day_loads enable row level security;
alter table public.meal_entries enable row level security;
alter table public.foods_cl enable row level security;

create policy "Own profile" on public.athlete_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Own training loads" on public.training_day_loads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Own meal entries" on public.meal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Public read foods_cl" on public.foods_cl
  for select using (true);
