-- Tests de l'accueil qui inspire (V5 : US-62 à US-67) et du journal de cuisine. Lancer
-- après rls.sql et seed.sql.
\set ON_ERROR_STOP on
set client_min_messages = warning;

reset role;
delete from public.recette where id between 950 and 960;
insert into public.recette (id, titre, statut, classique, type_repas_id, duree_minutes, transmis_par)
overriding system value values
  (950, 'Tarte aux pommes', 'publiee', false, (select id from public.type_repas where nom = 'Dessert'), 45, 'Mamie'),
  (951, 'Chausson aux pommes', 'publiee', false, (select id from public.type_repas where nom = 'Dessert'), 30, null),
  (952, 'Gratin de poireaux', 'publiee', false, (select id from public.type_repas where nom = 'Plat'), 60, null),
  (953, 'Mousse au chocolat', 'publiee', true, (select id from public.type_repas where nom = 'Dessert'), null, null),
  (954, 'Flan', 'publiee', false, (select id from public.type_repas where nom = 'Dessert'), null, null),
  (955, 'Clafoutis', 'publiee', false, (select id from public.type_repas where nom = 'Dessert'), null, null),
  (956, 'Velouté', 'publiee', false, (select id from public.type_repas where nom = 'Entrée'), null, null),
  (957, 'Brouillon secret', 'brouillon', false, null, null, null);
insert into public.groupe_ingredients (id, recette_id, ordre) overriding system value values
  (950, 950, 1), (951, 951, 1), (952, 952, 1)
on conflict do nothing;
insert into public.ingredient (groupe_id, nom) values
  (950, 'Pommes'), (950, 'farine'), (950, 'sucre'),
  (951, 'pomme'), (951, 'Farine'),
  (952, 'poireaux'), (952, 'farine');

-- Dates des occasions : seule Noël est datée, dans 3 jours.
update public.occasion set jour = null, mois = null;
update public.occasion
set jour = extract(day from public.aujourdhui() + 3), mois = extract(month from public.aujourdhui() + 3)
where nom = 'Noël';

do $$ begin
  begin
    update public.occasion set jour = 31, mois = 2 where nom = 'Anniversaire';
    raise exception 'date impossible acceptée';
  exception when check_violation then null;
  end;
  begin
    update public.occasion set jour = 12, mois = null where nom = 'Anniversaire';
    raise exception 'jour sans mois accepté';
  exception when check_violation then null;
  end;
  update public.occasion set jour = 29, mois = 2 where nom = 'Anniversaire';
  update public.occasion set jour = null, mois = null where nom = 'Anniversaire';
end $$;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
do $$
declare
  v_idee bigint;
  v_n integer;
begin
  -- US-65 : durée et type dans le résumé
  assert (select duree_minutes = 45 and type_repas_nom = 'Dessert'
          from public.recette_resume where id = 950), 'durée et type dans le résumé';
  assert exists (select 1 from public.chercher_recettes('pomme') where id = 950 and type_repas_nom = 'Dessert'),
    'la recherche renvoie aussi les nouvelles colonnes';

  -- US-62 : une seule idée, publiée, la même à chaque appel de la journée
  assert (select count(*) from public.idee_du_jour()) = 1, 'une idée du jour';
  v_idee := (select id from public.idee_du_jour());
  assert (select statut from public.recette_resume where id = v_idee) = 'publiee', 'idée publiée';
  assert (select id from public.idee_du_jour()) = v_idee, 'même idée toute la journée';
  assert v_idee <> (select id from public.recette_resume where statut = 'publiee'
                    order by md5(id::text || (public.aujourdhui() - 1)::text) limit 1),
    'pas la recette tirée la veille';

  -- US-63 : occasion la plus proche
  assert (select nom = 'Noël' and dans_jours = 3 from public.occasion_du_moment()), 'Noël dans 3 jours';
  assert not exists (select 1 from public.occasion_du_moment(2)), 'trop loin pour 2 jours';

  -- US-64 : jamais plus de la moitié d'un même type, exclusions respectées
  for v_n in 1..20 loop
    assert (select count(*) from public.suggestions_equilibrees(4) s
            where s.type_repas_id = (select id from public.type_repas where nom = 'Dessert')) <= 2,
      'au plus la moitié de desserts';
  end loop;
  assert not exists (select 1 from public.suggestions_equilibrees(30, array[950, 951]::bigint[])
                     where id in (950, 951)), 'recettes exclues';
  assert not exists (select 1 from public.suggestions_equilibrees(30) where statut <> 'publiee'),
    'suggestions publiées';

  -- US-66 : journal de cuisine, une fois par jour
  perform public.noter_cuisson(950);
  perform public.noter_cuisson(950);
  assert (select count(*) from public.cuisson where recette_id = 950) = 1, 'une seule ligne par jour';
  begin
    perform public.noter_cuisson(957);
    raise exception 'brouillon noté par un lecteur';
  exception when insufficient_privilege then null;
  end;

  -- US-67 : parce que tu as aimé la tarte aux pommes
  assert (select raison_id = 950 and raison_titre = 'Tarte aux pommes' and score = 10
          from public.parce_que_tu_as_aime() where id = 951),
    'chausson proposé grâce à la tarte (même type 3 + pomme 2, poids 2)';
  assert not exists (select 1 from public.parce_que_tu_as_aime() where id = 950), 'pas la source elle-même';
  assert not exists (select 1 from public.parce_que_tu_as_aime() where id = 952), 'gratin trop éloigné';
  assert not exists (select 1 from public.parce_que_tu_as_aime() where id = 957), 'pas de brouillon';

  -- Moins de 5 recettes au journal : pas encore de « Pas encore essayées »
  assert not exists (select 1 from public.pas_encore_essayees()), 'démarrage à froid';
end $$;
reset role;

-- Cuissons anciennes, posées à la main
insert into public.cuisson (membre_id, recette_id, cuisinee_le) values
  ('00000000-0000-0000-0000-00000000000b', 953, public.aujourdhui() - 90),
  ('00000000-0000-0000-0000-00000000000b', 954, public.aujourdhui() - 70),
  ('00000000-0000-0000-0000-00000000000b', 955, public.aujourdhui() - 10),
  ('00000000-0000-0000-0000-00000000000b', 952, public.aujourdhui() - 5);

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
do $$ begin
  assert (select array_agg(id) from public.a_redecouvrir()) = array[953, 954]::bigint[],
    'à redécouvrir : cuisinées il y a plus de 2 mois, les plus anciennes d''abord';
  assert not exists (select 1 from public.pas_encore_essayees(30) where id in (950, 952, 953, 954, 955)),
    'pas encore essayées : rien de ce qui est au journal';
  assert exists (select 1 from public.pas_encore_essayees(30) where id = 956), 'velouté jamais cuisiné';
  assert not exists (select 1 from public.pas_encore_essayees(30, array[956]::bigint[]) where id = 956),
    'exclusions respectées';
  assert not exists (select 1 from public.pas_encore_essayees(30) where statut <> 'publiee'), 'publiées';
  assert not exists (select 1 from public.parce_que_tu_as_aime() where id in (952, 955)),
    'rien de ce qui a été cuisiné ces 30 derniers jours';
end $$;
reset role;

-- Le journal est privé : un autre membre, même contributeur, ne le voit pas
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}';
do $$ begin
  assert not exists (select 1 from public.cuisson), 'journal d''un autre membre invisible';
  assert not exists (select 1 from public.a_redecouvrir()), 'rien à redécouvrir pour un autre';
  begin
    insert into public.cuisson (membre_id, recette_id) values ('00000000-0000-0000-0000-00000000000b', 951);
    raise exception 'ligne écrite pour un autre membre';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- L'administrateur ne voit pas non plus le journal des autres
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
do $$ begin
  assert not exists (select 1 from public.cuisson), 'journal invisible pour l''admin';
end $$;
reset role;

-- Un assistant IA n'écrit rien dans le journal
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated","client_id":"claude"}';
do $$ begin
  begin
    perform public.noter_cuisson(956);
    raise exception 'assistant a écrit dans le journal';
  exception when insufficient_privilege then null;
  end;
  delete from public.cuisson;
end $$;
reset role;

do $$ begin
  assert (select count(*) from public.cuisson where membre_id = '00000000-0000-0000-0000-00000000000b') = 5,
    'l''assistant n''a rien effacé';
end $$;

-- Le membre efface son journal
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
delete from public.cuisson;
reset role;

do $$ begin
  assert not exists (select 1 from public.cuisson where membre_id = '00000000-0000-0000-0000-00000000000b'),
    'journal effacé';
end $$;

delete from public.recette where id between 950 and 960;
update public.occasion set jour = 25, mois = 12 where nom = 'Noël';
update public.occasion set jour = 31, mois = 12 where nom = 'Nouvel An';
\echo 'Tous les tests de l''accueil qui inspire passent'
