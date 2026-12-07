// ============================================================================
//  CLIENT SUPABASE — CÔTÉ SERVEUR (pour les routes API)
//  Permet au backend de savoir QUI est l'utilisateur connecté, en lisant
//  les cookies de session. Sert à protéger /api/generate : seul un
//  utilisateur connecté peut générer des descriptions.
// ============================================================================

import { createServerClient, serialize } from "@supabase/ssr";

export function creerClientServeur(req, res) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return req.cookies[name];
        },
        set(name, value, options) {
          res.setHeader("Set-Cookie", serialize(name, value, options));
        },
        remove(name, options) {
          res.setHeader("Set-Cookie", serialize(name, "", options));
        },
      },
    }
  );
}
