-- V5 · Sprint 14 : un accueil qui inspire (US-62 à US-65).
-- Rejouable : peut être collée plusieurs fois dans SQL Editor sans erreur.

-- Date du jour en France : le tirage du jour et les occasions changent à minuit, heure
-- de Paris, et pas à minuit UTC (1 h ou 2 h du matin).
create or replace function public.aujourdhui()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Europe/Paris')::date;
$$;

grant execute on function public.aujourdhui() to authenticated;

-- US-63 : date fixe d'une occasion (jour et mois), pour la rangée « Bientôt Noël ».
-- Une occasion sans date (Anniversaire) n'a pas de rangée du moment.
alter table public.occasion add column if not exists jour smallint;
alter table public.occasion add column if not exists mois smallint;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'occasion_date_valide') then
    alter table public.occasion add constraint occasion_date_valide check (
      (jour is null and mois is null)
      or (jour is not null and mois is not null and mois between 1 and 12 and jour between 1 and
          extract(day from make_date(2000, mois, 1) + interval '1 month - 1 day')::int)
    );
  end if;
end $$;

update public.occasion set jour = 25, mois = 12 where nom = 'Noël' and mois is null;
update public.occasion set jour = 31, mois = 12 where nom = 'Nouvel An' and mois is null;

-- US-65 : la durée et le nom du type de repas s'ajoutent au résumé des cartes (colonnes
-- ajoutées à la fin : les fonctions qui renvoient ce résumé les reçoivent aussi).
create or replace view public.recette_resume
with (security_invoker = true) as
select
  r.id,
  r.titre,
  r.statut,
  r.classique,
  r.type_repas_id,
  r.cree_le,
  p.cahier_id,
  p.numero as page_numero,
  coalesce(ph.image_chemin, p.image_chemin) as vignette_chemin,
  r.duree_minutes,
  tr.nom as type_repas_nom
from public.recette r
left join public.type_repas tr on tr.id = r.type_repas_id
left join lateral (
  select ps.cahier_id, ps.numero, ps.image_chemin
  from public.recette_page rp
  join public.page_scannee ps on ps.id = rp.page_id
  where rp.recette_id = r.id
  order by rp.ordre, ps.numero
  limit 1
) p on true
left join lateral (
  select f.image_chemin
  from public.photo f
  where f.recette_id = r.id and f.statut = 'validee'
  order by f.validee_le, f.id
  limit 1
) ph on true;

grant select on public.recette_resume to authenticated;

-- US-62 : idée du jour, une recette publiée tirée au sort une fois par jour. Le tirage se
-- déduit de la date : même idée toute la journée, sur tous les appareils, sans tâche
-- planifiée. La recette tirée la veille est écartée.
create or replace function public.idee_du_jour()
returns setof public.recette_resume
language sql
stable
security invoker
set search_path = public
as $$
  with publiees as (
    select * from public.recette_resume where statut = 'publiee'
  ),
  hier as (
    select id from publiees
    order by md5(id::text || (public.aujourdhui() - 1)::text)
    limit 1
  )
  select p.* from publiees p
  where (select count(*) from publiees) < 2 or p.id not in (select id from hier)
  order by md5(p.id::text || public.aujourdhui()::text)
  limit 1;
$$;

grant execute on function public.idee_du_jour() to authenticated;

-- US-63 : l'occasion datée la plus proche dans les p_jours jours à venir (jour même
-- compris), ou rien. Un 29 février devient le 28 les années non bissextiles.
create or replace function public.occasion_du_moment(p_jours integer default 21)
returns table (id bigint, nom text, le date, dans_jours integer)
language sql
stable
security invoker
set search_path = public
as $$
  with cette_annee as (
    select o.id, o.nom,
      make_date(extract(year from public.aujourdhui())::int, o.mois,
        case when o.mois = 2 and o.jour = 29 then 28 else o.jour end) as le
    from public.occasion o
    where o.mois is not null
  ),
  prochaine as (
    select c.id, c.nom,
      case when c.le < public.aujourdhui() then (c.le + interval '1 year')::date else c.le end as le
    from cette_annee c
  )
  select p.id, p.nom, p.le, p.le - public.aujourdhui()
  from prochaine p
  where p.le - public.aujourdhui() <= least(greatest(coalesce(p_jours, 21), 0), 60)
  order by p.le, p.nom
  limit 1;
$$;

grant execute on function public.occasion_du_moment(integer) to authenticated;

-- US-64 : suggestions au hasard, mais jamais plus de la moitié d'un même type de repas
-- (18 recettes sur 31 sont des desserts), et sans les recettes déjà montrées plus haut
-- sur l'accueil (p_exclure).
create or replace function public.suggestions_equilibrees(
  p_nombre integer default 8,
  p_exclure bigint[] default '{}'
)
returns setof public.recette_resume
language sql
volatile
security invoker
set search_path = public
as $$
  with n as (select least(greatest(coalesce(p_nombre, 8), 1), 30) as nombre),
  tirage as (
    select rr as r, row_number() over (partition by rr.type_repas_id order by random()) as rang
    from public.recette_resume rr
    where rr.statut = 'publiee'
      and not (rr.id = any (coalesce(p_exclure, '{}')))
  )
  select (t.r).*
  from tirage t, n
  where t.rang <= greatest(ceil(n.nombre / 2.0), 1)
  order by random()
  limit (select nombre from n);
$$;

grant execute on function public.suggestions_equilibrees(integer, bigint[]) to authenticated;
