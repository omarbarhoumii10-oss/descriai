-- ============================================================================
--  BASE DE DONNÉES DESCRIAI — Tables historique & quotas
--  À coller dans Supabase : menu "SQL Editor" > "New query" > colle > "Run".
--  À exécuter UNE SEULE FOIS.
-- ============================================================================

-- ----------------------------------------------------------------------------
--  TABLE 1 : generations
--  Garde l'historique de chaque description générée par chaque utilisateur.
-- ----------------------------------------------------------------------------
create table if not exists public.generations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  nom         text not null,
  matiere     text,
  mots_cles   text,
  ton         text,
  descriptions jsonb not null,        -- les 3 descriptions générées
  created_at  timestamptz not null default now()
);

-- Index pour retrouver vite l'historique d'un utilisateur, du plus récent au plus ancien.
create index if not exists idx_generations_user
  on public.generations (user_id, created_at desc);

-- ----------------------------------------------------------------------------
--  TABLE 2 : usage_mensuel
--  Compte combien de générations chaque utilisateur a faites dans le mois.
--  Sert à faire respecter le quota du forfait.
-- ----------------------------------------------------------------------------
create table if not exists public.usage_mensuel (
  user_id     uuid not null references auth.users(id) on delete cascade,
  mois        text not null,          -- format "2026-09"
  nb          integer not null default 0,
  primary key (user_id, mois)
);

-- ----------------------------------------------------------------------------
--  SÉCURITÉ : Row Level Security (RLS)
--  Garantit que chaque utilisateur ne peut voir et modifier QUE ses données.
--  Un utilisateur ne pourra jamais lire l'historique d'un autre.
-- ----------------------------------------------------------------------------
alter table public.generations enable row level security;
alter table public.usage_mensuel enable row level security;

-- Politiques pour generations : chacun ne touche que ses propres lignes.
create policy "lecture de ses generations"
  on public.generations for select
  using (auth.uid() = user_id);

create policy "insertion de ses generations"
  on public.generations for insert
  with check (auth.uid() = user_id);

-- Politiques pour usage_mensuel : idem.
create policy "lecture de son usage"
  on public.usage_mensuel for select
  using (auth.uid() = user_id);

create policy "insertion de son usage"
  on public.usage_mensuel for insert
  with check (auth.uid() = user_id);

create policy "maj de son usage"
  on public.usage_mensuel for update
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
--  FONCTION : incrémenter le compteur du mois de façon atomique.
--  Évite les erreurs si deux générations arrivent en même temps.
-- ----------------------------------------------------------------------------
create or replace function public.incrementer_usage(p_user uuid, p_mois text)
returns integer
language plpgsql
security definer
as $$
declare
  nouveau_nb integer;
begin
  insert into public.usage_mensuel (user_id, mois, nb)
  values (p_user, p_mois, 1)
  on conflict (user_id, mois)
  do update set nb = public.usage_mensuel.nb + 1
  returning nb into nouveau_nb;
  return nouveau_nb;
end;
$$;
