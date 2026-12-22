-- V5 (US-65) · Remettre en casse de phrase les titres saisis en majuscules, et retirer
-- « Test recette » de l'accueil. À exécuter une fois dans Supabase → SQL Editor.
-- Rejouable sans risque : chaque ligne ne change un titre que s'il est encore écrit à
-- l'ancienne (même id, même titre exact) ; un titre déjà corrigé à la main n'est pas
-- touché. Liste établie le 22/12/2026 à partir des 31 recettes publiées.

update public.recette as r
set titre = c.nouveau, modifie_le = now()
from (values
  (2,  'CAKE AU CHOCOLAT',             'Cake au chocolat'),
  (28, 'CRÊPES',                       'Crêpes'),
  (14, 'FLAN AU LAIT',                 'Flan au lait'),
  (8,  'LA FOUASSE',                   'La fouasse'),
  (44, 'LA TARTE TROPEZIENNE',         'La tarte tropézienne'),
  (32, 'MAGRET DE CANARD A LA CREME',  'Magret de canard à la crème'),
  (12, 'MASCARPONE',                   'Mascarpone'),
  (40, 'MOELLEUX AU CHOCOLAT',         'Moelleux au chocolat'),
  (1,  'PETITS CROQUANTS AUX AMANDES', 'Petits croquants aux amandes'),
  (30, 'QUATRE-QUARTS AUX POMMES',     'Quatre-quarts aux pommes'),
  (13, 'RIZ AU LAIT',                  'Riz au lait'),
  (16, 'TARTE AU FROMAGE BLANC',       'Tarte au fromage blanc'),
  (33, 'TARTE AU SAUMON',              'Tarte au saumon'),
  (11, 'Crème Brulée',                 'Crème brûlée'),
  (43, 'Gateau au Yaourt',             'Gâteau au yaourt'),
  (6,  'Ile Flottante',                'Île flottante'),
  (15, 'Pain de Poisson',              'Pain de poisson'),
  (24, 'Tarte à la Tomate',            'Tarte à la tomate')
) as c (id, ancien, nouveau)
where r.id = c.id and r.titre = c.ancien;

-- « Test recette » repasse en brouillon : elle quitte l'accueil, la recherche et les
-- Classiques, et reste visible dans Numériser pour être supprimée plus tard si besoin.
update public.recette
set statut = 'brouillon', classique = false, modifie_le = now()
where id = 45 and titre = 'Test recette' and statut = 'publiee';

-- Vérification : les titres encore entièrement en majuscules (aucune ligne attendue).
select id, titre from public.recette
where titre = upper(titre) and titre <> lower(titre)
order by id;
