# Quotas & Historique — Comment les activer

DescriAI enregistre maintenant chaque génération (historique) et limite
le nombre de générations par mois (quota du forfait : 300/mois).

## Ce qui a été ajouté

- `supabase/schema.sql` — le script qui crée les tables dans ta base
- `pages/api/account.js` — renvoie le quota restant + l'historique
- `pages/historique.js` — la page où l'utilisateur voit ses générations passées
- `pages/api/generate.js` — vérifie le quota, enregistre, incrémente le compteur
- `pages/index.js` — affiche le vrai quota restant + lien vers l'historique

## Étape à faire dans Supabase (une seule fois)

1. Ouvre ton projet Supabase
2. Va dans "SQL Editor" (menu de gauche) > "New query"
3. Ouvre le fichier `supabase/schema.sql`, copie tout son contenu
4. Colle-le dans l'éditeur et clique "Run"
5. Tu dois voir "Success". Deux tables sont créées : generations et usage_mensuel

C'est tout ! Le code utilise automatiquement ces tables.

## Ce que ça fait concrètement

- Chaque fois qu'un utilisateur génère, ses 3 descriptions sont sauvegardées.
- Un compteur mensuel s'incrémente. À 300, l'utilisateur est bloqué
  avec un message l'invitant à passer au forfait supérieur.
- Le compteur se remet à zéro chaque mois automatiquement (car on compte par "2026-09", "2026-10"...).
- La sécurité (RLS) garantit qu'un utilisateur ne voit JAMAIS l'historique d'un autre.

## Changer la limite

Dans `pages/api/generate.js` et `pages/api/account.js`, change la valeur
de `LIMITE_MENSUELLE` (300 par défaut). Plus tard, avec Stripe, cette limite
dépendra du forfait payé par l'utilisateur.
