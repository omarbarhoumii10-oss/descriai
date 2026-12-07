# Authentification — Comment la brancher

DescriAI a maintenant un système de comptes utilisateurs moderne :
lien magique par email (sans mot de passe) + connexion Google.

## Ce qui a été ajouté

- `pages/connexion.js` — la page de connexion (lien magique + Google)
- `lib/supabaseClient.js` — connexion à Supabase côté navigateur
- `lib/supabaseServer.js` — connexion à Supabase côté serveur
- `pages/index.js` — l'écran de génération est maintenant PROTÉGÉ
  (redirige vers /connexion si tu n'es pas connectée)
- `pages/api/generate.js` — le backend vérifie que tu es connectée

## Pour l'activer (après avoir créé ton projet Supabase)

1. Ouvre ton fichier `.env.local`
2. Ajoute tes deux clés Supabase (Settings > API dans ton projet) :

   NEXT_PUBLIC_SUPABASE_URL=https://ton-projet.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyxxxxx...

3. Dans ton tableau de bord Supabase :
   - Authentication > Providers > vérifie que "Email" est activé (lien magique OK par défaut)
   - Authentication > URL Configuration > ajoute l'adresse de ton site
     dans "Site URL" et "Redirect URLs" :
       - en local : http://localhost:3000
       - en ligne (plus tard) : https://ton-domaine.com

4. Relance `npm run dev` et va sur http://localhost:3000
   Tu seras redirigée vers /connexion. Entre ton email, reçois le lien, clique, tu es connectée !

## Note sur les emails en test

Supabase envoie jusqu'à ~3 emails/heure en gratuit. Pour un vrai lancement,
tu brancheras un service d'envoi d'emails (Resend, SendGrid) — on le fera au moment du déploiement.

## Pour activer Google (optionnel, plus tard)

Authentication > Providers > Google dans Supabase, puis suis les étapes
pour créer des identifiants Google. Le bouton "Continuer avec Google" est déjà prêt dans le code.
