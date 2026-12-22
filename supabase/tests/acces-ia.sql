-- Tests de l'accès des assistants IA (US-59 à US-61). Lancer après rls.sql.
-- Un jeton d'assistant porte la revendication client_id : il lit comme un lecteur et
-- n'écrit rien, quel que soit le rôle du membre qui l'a autorisé.
\set ON_ERROR_STOP on
set client_min_messages = warning;

reset role;
insert into public.recette (id, titre, statut) overriding system value values
  (9101, 'Publiée assistant', 'publiee'), (9102, 'Brouillon assistant', 'brouillon');

-- L'administrateur, connecté dans l'appli : voit le brouillon, écrit.
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
do $$ begin
  assert not public.acces_ia(), 'appli : pas un assistant';
  assert public.est_admin(), 'appli : admin';
  assert exists (select 1 from public.recette where id = 9102), 'appli : brouillon visible';
end $$;
insert into public.liste_perso (membre_id, recette_id, type)
  values ('00000000-0000-0000-0000-00000000000a', 9101, 'favori');

-- Le même administrateur à travers un assistant : lecteur, lecture seule.
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated","client_id":"claude"}';
do $$ begin
  assert public.acces_ia(), 'assistant reconnu';
  assert public.role_actuel() = 'lecteur', 'assistant : au plus lecteur';
  assert public.est_membre(), 'assistant : reste membre';
  assert not public.est_admin() and not public.est_contributeur(), 'assistant : ni admin ni contributeur';
  assert exists (select 1 from public.recette where id = 9101), 'assistant : recette publiée visible';
  assert not exists (select 1 from public.recette where id = 9102), 'assistant : brouillon caché';
  assert (select count(*) from public.membre) = 1, 'assistant : sa fiche seulement';
  assert exists (select 1 from public.liste_perso where recette_id = 9101), 'assistant : lit ses listes';
  assert exists (select 1 from public.chercher_recettes('assistant')), 'assistant : recherche';
end $$;

-- Aucune écriture : ni sur les recettes, ni sur ses listes, ni sur le stockage.
do $$ begin
  begin
    insert into public.liste_perso (membre_id, recette_id, type)
      values ('00000000-0000-0000-0000-00000000000a', 9101, 'a_cuisiner');
    raise exception 'assistant : ajout à une liste refusé';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.liste_membre (nom) values ('Liste de l’assistant');
    raise exception 'assistant : création de liste refusée';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.recette (titre) values ('Recette de l’assistant');
    raise exception 'assistant : création de recette refusée';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into storage.objects (bucket_id, name) values ('images', 'photos/9101/ia.jpg');
    raise exception 'assistant : envoi d’image refusé';
  exception when insufficient_privilege then null;
  end;
  update public.recette set titre = 'Modifiée' where id = 9101;
  delete from public.liste_perso where recette_id = 9101;
  delete from public.recette where id = 9101;
  begin
    perform public.regler_affichage('grande', true);
    raise exception 'assistant : réglage d’affichage refusé';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.completer_profil('Pirate', 'IA');
    raise exception 'assistant : profil refusé';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.classer_recette(9101, null, array[]::bigint[], true);
    raise exception 'assistant : classement refusé';
  exception when insufficient_privilege or raise_exception then null;
  end;
end $$;

reset role;
do $$ begin
  assert (select titre from public.recette where id = 9101) = 'Publiée assistant', 'recette intacte';
  assert (select classique from public.recette where id = 9101) = false, 'classement intact';
  assert exists (select 1 from public.liste_perso where recette_id = 9101), 'liste intacte';
  assert not exists (select 1 from public.liste_perso where recette_id = 9101 and type = 'a_cuisiner'), 'pas d’ajout';
  assert not exists (select 1 from public.liste_membre where nom = 'Liste de l’assistant'), 'pas de liste';
  assert (select prenom from public.membre where email = 'admin@ex.fr') = 'Ada', 'profil intact';
end $$;

-- De retour dans l'appli : l'administrateur écrit de nouveau.
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
update public.recette set titre = 'Publiée assistant' where id = 9101;
delete from public.liste_perso where recette_id = 9101;
reset role;
reset request.jwt.claims;
delete from public.recette where id in (9101, 9102);

\echo 'Tous les tests de l''accès des assistants passent'
