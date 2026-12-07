// ============================================================================
//  BACKEND — /api/account
//  Renvoie à l'utilisateur connecté : son quota restant ce mois + son historique.
//  Comme /api/generate, ça tourne côté serveur et vérifie l'identité.
// ============================================================================

import { creerClientServeur } from "../../lib/supabaseServer";

const LIMITE_MENSUELLE = 300;

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Méthode non autorisée." });
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    // Mode test local sans Supabase : on renvoie des valeurs neutres.
    return res.status(200).json({ restant: LIMITE_MENSUELLE, historique: [] });
  }

  try {
    const supabase = creerClientServeur(req, res);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return res.status(401).json({ error: "Non connecté." });
    }

    const moisCourant = new Date().toISOString().slice(0, 7);

    // Quota utilisé ce mois
    const { data: usage } = await supabase
      .from("usage_mensuel")
      .select("nb")
      .eq("user_id", user.id)
      .eq("mois", moisCourant)
      .maybeSingle();
    const utilise = usage?.nb || 0;
    const restant = Math.max(0, LIMITE_MENSUELLE - utilise);

    // Historique (30 dernières générations)
    const { data: historique } = await supabase
      .from("generations")
      .select("id, nom, matiere, mots_cles, ton, descriptions, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30);

    return res.status(200).json({
      restant,
      limite: LIMITE_MENSUELLE,
      historique: historique || [],
    });
  } catch (e) {
    console.error("Erreur /api/account :", e);
    return res.status(500).json({ error: "Erreur serveur." });
  }
}
