// ============================================================================
//  CLIENT SUPABASE — CÔTÉ NAVIGATEUR
//  Utilisé dans les composants React pour gérer la connexion de l'utilisateur.
//  On utilise UNIQUEMENT la clé "anon public" ici : elle est faite pour être
//  visible dans le navigateur, elle ne donne aucun accès dangereux.
// ============================================================================

import { createBrowserClient } from "@supabase/ssr";

export function creerClientNavigateur() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
