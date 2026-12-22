-- V4 · Sprint 13 : un assistant IA (Claude par exemple) lit les recettes de l'appli
-- (US-59 à US-61). Rejouable : peut être collée plusieurs fois dans SQL Editor sans erreur.
--
-- L'assistant se connecte par le serveur OAuth 2.1 de Supabase : le membre l'autorise
-- depuis l'écran /oauth/consentement, et Supabase lui remet un jeton à son nom. Ce jeton
-- porte la revendication client_id ; un jeton de l'appli elle-même n'en a pas.
--
-- Quel que soit le rôle du membre, un jeton d'assistant :
--   - lit comme un lecteur : recettes publiées seulement, pas de brouillons, pas de scans
--     en cours, pas d'administration (role_actuel ramené à « lecteur ») ;
--   - n'écrit rien, même là où un lecteur le peut (listes, photos, stockage) : une règle
--     restrictive refuse tout ajout, modification ou suppression.
-- Le connecteur de l'appli (/api/mcp) ne propose déjà que de la lecture ; ces règles
-- protègent aussi le jeton s'il était utilisé directement contre l'API de Supabase.

-- Vrai pour une requête faite avec un jeton remis à une application tierce (OAuth).
create or replace function public.acces_ia()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'client_id', '') <> '';
$$;

revoke execute on function public.acces_ia() from public, anon;
grant execute on function public.acces_ia() to authenticated;

-- Le rôle d'un membre vu à travers un assistant est au plus « lecteur ».
create or replace function public.role_actuel()
returns public.role_membre
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.acces_ia() then 'lecteur'::public.role_membre else m.role end
  from public.membre m
  where m.id = auth.uid();
$$;

-- Aucune écriture avec un jeton d'assistant, sur toutes les tables de l'appli et sur le
-- stockage des images. Les règles restrictives s'ajoutent (ET) aux règles existantes.
do $$
declare
  t record;
  commande text;
begin
  for t in
    select n.nspname as schema, c.relname as nom
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where c.relkind = 'r'
      and c.relrowsecurity
      and (n.nspname = 'public' or (n.nspname = 'storage' and c.relname = 'objects'))
  loop
    foreach commande in array array['insert', 'update', 'delete'] loop
      execute format('drop policy if exists %I on %I.%I',
        'assistant ia sans ' || commande, t.schema, t.nom);
      if commande = 'insert' then
        execute format(
          'create policy %I on %I.%I as restrictive for insert to authenticated with check (not public.acces_ia())',
          'assistant ia sans ' || commande, t.schema, t.nom);
      else
        execute format(
          'create policy %I on %I.%I as restrictive for %s to authenticated using (not public.acces_ia())',
          'assistant ia sans ' || commande, t.schema, t.nom, commande);
      end if;
    end loop;
  end loop;
end $$;

-- Les fonctions qui écrivent pour le membre lui-même (security definer, donc hors des
-- règles ci-dessus) refusent aussi un jeton d'assistant. Corps repris à l'identique de
-- leur dernière version, avec ce seul contrôle en plus.
create or replace function public.regler_affichage(p_taille text, p_contraste boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.acces_ia() then
    raise exception 'lecture seule pour un assistant' using errcode = 'insufficient_privilege';
  end if;
  if p_taille not in ('normale', 'grande', 'tres_grande') then
    raise exception 'taille inconnue' using errcode = 'check_violation';
  end if;
  update public.membre
  set taille_texte = p_taille, contraste_renforce = coalesce(p_contraste, false)
  where id = auth.uid();
end;
$$;

create or replace function public.completer_profil(p_prenom text, p_nom text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.acces_ia() then
    raise exception 'lecture seule pour un assistant' using errcode = 'insufficient_privilege';
  end if;
  if nullif(trim(p_prenom), '') is null or nullif(trim(p_nom), '') is null then
    raise exception 'prénom et nom obligatoires' using errcode = 'check_violation';
  end if;
  update public.membre set prenom = trim(p_prenom), nom = trim(p_nom) where id = auth.uid();
end;
$$;

create or replace function public.accepter_invitation()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.invitation
  set acceptee_le = now()
  where acceptee_le is null
    and not public.acces_ia()
    and lower(email) = lower((select m.email from public.membre m where m.id = auth.uid()));
$$;

create or replace function public.mesurer_ab(p_test text, p_type text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v text;
begin
  if public.acces_ia() then
    return;
  end if;
  if not exists (select 1 from public.test_ab where code = p_test and statut = 'en_cours') then
    return;
  end if;
  v := public.variante_ab(p_test);
  if v is null then
    return;
  end if;
  if p_type = 'affichage' then
    insert into public.mesure_ab (test_code, membre_id, variante, type)
    values (p_test, auth.uid(), v, p_type)
    on conflict (test_code, membre_id, jour) where type = 'affichage' do nothing;
  else
    insert into public.mesure_ab (test_code, membre_id, variante, type)
    values (p_test, auth.uid(), v, p_type);
  end if;
end;
$$;
