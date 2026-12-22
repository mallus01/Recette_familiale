-- Valeurs d'exemple des listes fermées (indicatives, modifiables par l'admin).
insert into public.type_repas (nom) values ('Entrée'), ('Plat'), ('Dessert')
on conflict (nom) do nothing;

insert into public.occasion (nom) values ('Noël'), ('Nouvel An'), ('Anniversaire')
on conflict (nom) do nothing;

-- Date fixe des occasions qui en ont une (rangée « Bientôt Noël » de l'accueil).
update public.occasion set jour = 25, mois = 12 where nom = 'Noël' and mois is null;
update public.occasion set jour = 31, mois = 12 where nom = 'Nouvel An' and mois is null;
