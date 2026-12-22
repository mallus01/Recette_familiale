-- V5 · Sprint 15 : journal de cuisine et rangées personnelles de l'accueil (US-66, US-67).
-- À coller après 20261223090000_accueil_inspirant.sql.
-- Rejouable : peut être collée plusieurs fois dans SQL Editor sans erreur.

-- US-66 : une ligne par recette cuisinée et par jour. Privé comme Favoris : chacun ne
-- voit et ne modifie que son journal, l'administrateur non plus ne voit pas celui des
-- autres. La mesure anonyme du test A/B (mesure_ab) reste à part.
create table if not exists public.cuisson (
  id bigint generated always as identity primary key,
  membre_id uuid not null default auth.uid() references public.membre (id) on delete cascade,
  recette_id bigint not null references public.recette (id) on delete cascade,
  cuisinee_le date not null default public.aujourdhui(),
  unique (membre_id, recette_id, cuisinee_le)
);

create index if not exists cuisson_recette_idx on public.cuisson (recette_id);

alter table public.cuisson enable row level security;
grant select, insert, delete on public.cuisson to authenticated;
revoke all on public.cuisson from anon;
grant usage on sequence public.cuisson_id_seq to authenticated;

drop policy if exists "chacun son journal" on public.cuisson;
create policy "chacun son journal" on public.cuisson
  for all to authenticated
  using (membre_id = auth.uid())
  with check (
    membre_id = auth.uid()
    -- Seulement une recette que le membre peut voir (publiée pour un lecteur).
    and exists (select 1 from public.recette r where r.id = recette_id)
  );

-- Un assistant IA n'écrit rien dans le journal (règle de la migration acces_ia).
drop policy if exists "assistant ia sans insert" on public.cuisson;
create policy "assistant ia sans insert" on public.cuisson
  as restrictive for insert to authenticated with check (not public.acces_ia());
drop policy if exists "assistant ia sans update" on public.cuisson;
create policy "assistant ia sans update" on public.cuisson
  as restrictive for update to authenticated using (not public.acces_ia());
drop policy if exists "assistant ia sans delete" on public.cuisson;
create policy "assistant ia sans delete" on public.cuisson
  as restrictive for delete to authenticated using (not public.acces_ia());

-- Note la recette comme cuisinée aujourd'hui (fin du mode cuisine ou « Je l'ai
-- cuisinée »). Une seule fois par jour : un second appel ne change rien.
create or replace function public.noter_cuisson(p_recette_id bigint)
returns void
language sql
volatile
security invoker
set search_path = public
as $$
  insert into public.cuisson (membre_id, recette_id)
  values (auth.uid(), p_recette_id)
  on conflict (membre_id, recette_id, cuisinee_le) do nothing;
$$;

grant execute on function public.noter_cuisson(bigint) to authenticated;

-- Ingrédients principaux d'une recette, pour rapprocher deux recettes : nom sans accents
-- ni majuscules, sans « s » final, et sans les ingrédients de base qu'on trouve partout.
create or replace function public.ingredients_principaux()
returns table (recette_id bigint, nom text)
language sql
stable
security invoker
set search_path = public
as $$
  select distinct g.recette_id, regexp_replace(public.sans_accents(trim(i.nom)), 's$', '')
  from public.groupe_ingredients g
  join public.ingredient i on i.groupe_id = g.id
  where not (public.sans_accents(trim(i.nom)) like any (array[
    'sel%', 'poivre%', 'sucre%', 'farine%', 'beurre%', 'oeuf%', 'jaune%', 'blanc%',
    'lait%', 'eau%', 'huile%', 'levure%', 'maizena%', 'fecule%'
  ]));
$$;

grant execute on function public.ingredients_principaux() to authenticated;

-- US-67 : « Parce que tu as aimé… ». Les sources sont les recettes cuisinées ces 6 derniers
-- mois (poids 2) et les Favoris (poids 1). Chaque recette publiée qui n'est pas une source
-- ni cuisinée ces 30 derniers jours reçoit, pour chaque source, un score de proximité :
-- même type de repas 3, chaque occasion commune 2, chaque ingrédient principal commun 2,
-- même cahier 1, même « transmis par » 1. On garde sa meilleure source, qui sert de raison
-- (« Comme le Gâteau au yaourt ») ; un score sous 3 est trop faible pour être proposé.
create or replace function public.parce_que_tu_as_aime(p_nombre integer default 8)
returns table (
  id bigint, titre text, statut public.statut_recette, classique boolean,
  type_repas_id bigint, cree_le timestamptz, cahier_id bigint, page_numero integer,
  vignette_chemin text, duree_minutes integer, type_repas_nom text,
  raison_id bigint, raison_titre text, score integer
)
language sql
volatile
security invoker
set search_path = public
as $$
  with sources as (
    select s.recette_id, max(s.poids) as poids
    from (
      select c.recette_id, 2 as poids from public.cuisson c
      where c.membre_id = auth.uid() and c.cuisinee_le >= public.aujourdhui() - 180
      union all
      select l.recette_id, 1 from public.liste_perso l
      where l.membre_id = auth.uid() and l.type = 'favori'
    ) s
    group by s.recette_id
  ),
  recentes as (
    select c.recette_id from public.cuisson c
    where c.membre_id = auth.uid() and c.cuisinee_le >= public.aujourdhui() - 30
  ),
  principaux as (select * from public.ingredients_principaux()),
  candidats as (
    select rr.*, r.transmis_par
    from public.recette_resume rr
    join public.recette r on r.id = rr.id
    where rr.statut = 'publiee'
      and rr.id not in (select recette_id from sources)
      and rr.id not in (select recette_id from recentes)
  ),
  paires as (
    select c.id as cid, s.recette_id as sid, rs.titre as stitre,
      s.poids * (
        case when c.type_repas_id = rs.type_repas_id then 3 else 0 end
        + 2 * (select count(*) from public.recette_occasion a
               join public.recette_occasion b on b.occasion_id = a.occasion_id
               where a.recette_id = c.id and b.recette_id = s.recette_id)
        + 2 * (select count(*) from principaux a
               join principaux b on b.nom = a.nom
               where a.recette_id = c.id and b.recette_id = s.recette_id)
        + case when c.cahier_id = rs.cahier_id then 1 else 0 end
        + case when nullif(trim(c.transmis_par), '') is not null
                and public.sans_accents(trim(c.transmis_par)) = public.sans_accents(trim(src.transmis_par))
               then 1 else 0 end
      )::int as score
    from candidats c
    cross join sources s
    join public.recette_resume rs on rs.id = s.recette_id
    join public.recette src on src.id = s.recette_id
  ),
  meilleure as (
    select distinct on (p.cid) p.cid, p.sid, p.stitre, p.score
    from paires p
    order by p.cid, p.score desc, p.sid
  )
  select c.id, c.titre, c.statut, c.classique, c.type_repas_id, c.cree_le, c.cahier_id,
    c.page_numero, c.vignette_chemin, c.duree_minutes, c.type_repas_nom,
    m.sid, m.stitre, m.score
  from meilleure m
  join candidats c on c.id = m.cid
  where m.score >= 3
  order by m.score desc, random()
  limit least(greatest(coalesce(p_nombre, 8), 1), 30);
$$;

grant execute on function public.parce_que_tu_as_aime(integer) to authenticated;

-- US-67 : « À redécouvrir ». Recettes cuisinées pour la dernière fois il y a plus de
-- 2 mois, et Favoris ajoutés il y a plus de 2 mois sans avoir été cuisinés depuis.
-- Les plus anciennes d'abord.
create or replace function public.a_redecouvrir(p_nombre integer default 8)
returns setof public.recette_resume
language sql
stable
security invoker
set search_path = public
as $$
  with derniere as (
    select x.recette_id, max(x.le) as le
    from (
      select c.recette_id, c.cuisinee_le as le from public.cuisson c
      where c.membre_id = auth.uid()
      union all
      select l.recette_id, l.ajoute_le::date from public.liste_perso l
      where l.membre_id = auth.uid() and l.type = 'favori'
    ) x
    group by x.recette_id
  )
  select rr.*
  from public.recette_resume rr
  join derniere d on d.recette_id = rr.id
  where rr.statut = 'publiee' and d.le < public.aujourdhui() - 60
  order by d.le, rr.id
  limit least(greatest(coalesce(p_nombre, 8), 1), 30);
$$;

grant execute on function public.a_redecouvrir(integer) to authenticated;

-- US-67 : « Pas encore essayées », à la place des suggestions au hasard dès que le
-- journal compte 5 recettes différentes (avant, il ne dit rien des habitudes). Tirage au
-- hasard pondéré : les types de repas les plus cuisinés sortent plus souvent.
create or replace function public.pas_encore_essayees(
  p_nombre integer default 8,
  p_exclure bigint[] default '{}'
)
returns setof public.recette_resume
language sql
volatile
security invoker
set search_path = public
as $$
  with journal as (
    select c.recette_id, rr.type_repas_id
    from public.cuisson c
    join public.recette_resume rr on rr.id = c.recette_id
    where c.membre_id = auth.uid()
  ),
  preferences as (
    select j.type_repas_id, count(*) as nb from journal j group by j.type_repas_id
  )
  select rr.*
  from public.recette_resume rr
  left join preferences p on p.type_repas_id is not distinct from rr.type_repas_id
  where rr.statut = 'publiee'
    and (select count(distinct recette_id) from journal) >= 5
    and rr.id not in (select recette_id from journal)
    and not (rr.id = any (coalesce(p_exclure, '{}')))
  order by -ln(1 - random()) / (1 + coalesce(p.nb, 0))
  limit least(greatest(coalesce(p_nombre, 8), 1), 30);
$$;

grant execute on function public.pas_encore_essayees(integer, bigint[]) to authenticated;
