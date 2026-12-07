// ============================================================================
//  BACKEND SÉCURISÉ — /api/generate
//  Ce code s'exécute sur le SERVEUR, jamais dans le navigateur.
//  C'est ici, et seulement ici, qu'on utilise la clé API secrète.
//  Le navigateur ne voit jamais la clé : il parle uniquement à cet endpoint.
// ============================================================================

import { GoogleGenAI } from "@google/genai";
import { creerClientServeur } from "../../lib/supabaseServer";

// Limite du forfait Boutique : 300 générations par mois.
const LIMITE_MENSUELLE = 300;

// La clé est lue depuis les variables d'environnement (.env.local), jamais écrite en dur.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// --- Le PROMPT SYSTÈME : c'est ici que réside ton avantage concurrentiel ---
// On injecte l'expertise de ta niche (mode italienne) pour que le résultat
// soit meilleur qu'un ChatGPT générique.
function construirePromptSysteme(ton) {
  return `Tu es un expert en rédaction de fiches produits pour des boutiques de mode italiennes.
Tu écris des descriptions de produits en français, élégantes et vendeuses, adaptées à l'e-commerce.

Règles à respecter absolument :
- Chaque description fait entre 45 et 75 mots.
- Le ton demandé est : ${ton}.
- Mets en avant la matière, le confort, et l'occasion de port.
- Intègre naturellement des mots-clés utiles pour le référencement (SEO), sans bourrage.
- Pas de superlatifs vides ni de clichés. Reste concret et désirable.
- N'invente pas de caractéristiques qui n'ont pas été fournies.

Tu dois produire EXACTEMENT 3 descriptions différentes, variées dans l'angle et le style.
Réponds UNIQUEMENT avec un objet JSON valide, sans texte avant ni après, au format :
{"descriptions": ["...", "...", "..."]}`;
}

// --- La requête de l'utilisateur, mise en forme pour l'IA ---
function construireMessageUtilisateur({ nom, matiere, motsCles }) {
  let msg = `Produit : ${nom}`;
  if (matiere) msg += `\nMatière / composition : ${matiere}`;
  if (motsCles) msg += `\nMots-clés / occasion de port : ${motsCles}`;
  msg += `\n\nGénère 3 descriptions pour ce produit.`;
  return msg;
}

export default async function handler(req, res) {
  // 1) On n'accepte que les requêtes POST.
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Méthode non autorisée." });
  }

  // 2) Sécurité : vérifier que la clé est bien configurée côté serveur.
  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      error: "La clé API n'est pas configurée sur le serveur.",
    });
  }

  // 2bis) Sécurité : vérifier que l'utilisateur est CONNECTÉ, et garder
  //        son identité (userId) + le client Supabase pour la suite
  //        (vérifier le quota, enregistrer l'historique).
  let supabase = null;
  let userId = null;
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      supabase = creerClientServeur(req, res);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return res
          .status(401)
          .json({ error: "Tu dois être connecté pour générer." });
      }
      userId = user.id;
    } catch (e) {
      return res.status(401).json({ error: "Session invalide." });
    }
  }

  // 2ter) Quota : vérifier que l'utilisateur n'a pas dépassé sa limite mensuelle.
  const moisCourant = new Date().toISOString().slice(0, 7); // ex "2026-09"
  if (supabase && userId) {
    try {
      const { data: usage } = await supabase
        .from("usage_mensuel")
        .select("nb")
        .eq("user_id", userId)
        .eq("mois", moisCourant)
        .maybeSingle();
      const dejaUtilise = usage?.nb || 0;
      if (dejaUtilise >= LIMITE_MENSUELLE) {
        return res.status(429).json({
          error:
            "Tu as atteint ta limite de générations ce mois-ci. Passe au forfait supérieur pour continuer.",
        });
      }
    } catch (e) {
      // Si la vérification échoue, on n'empêche pas la génération (tolérance).
      console.error("Impossible de vérifier le quota :", e);
    }
  }

  // 3) Validation des données reçues (ne jamais faire confiance au client).
  const { nom, matiere, motsCles, ton } = req.body || {};
  if (!nom || typeof nom !== "string" || nom.trim().length === 0) {
    return res.status(400).json({ error: "Le nom du produit est obligatoire." });
  }
  if (nom.length > 200) {
    return res.status(400).json({ error: "Le nom du produit est trop long." });
  }
  const tonChoisi = ton && typeof ton === "string" ? ton : "élégant";

  try {
    // 4) Appel à l'IA (Gemini) avec la clé secrète (côté serveur uniquement).
    const reponse = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: construireMessageUtilisateur({ nom, matiere, motsCles }),
      config: {
        systemInstruction: construirePromptSysteme(tonChoisi),
        responseMimeType: "application/json",
      },
    });

    // 5) On récupère le texte renvoyé par l'IA.
    const texte = reponse.text;

    // 6) On essaie de parser le JSON demandé. Si l'IA a ajouté du texte autour,
    //    on extrait proprement l'objet JSON.
    let descriptions;
    try {
      const debut = texte.indexOf("{");
      const fin = texte.lastIndexOf("}");
      const jsonPropre = texte.slice(debut, fin + 1);
      const parsed = JSON.parse(jsonPropre);
      descriptions = parsed.descriptions;
    } catch (e) {
      // Repli : si le parsing échoue, on renvoie le texte brut découpé.
      descriptions = texte
        .split(/\n\n+/)
        .filter((t) => t.trim().length > 20)
        .slice(0, 3);
    }

    if (!Array.isArray(descriptions) || descriptions.length === 0) {
      throw new Error("Format de réponse inattendu.");
    }

    // 7) Enregistrer dans l'historique + incrémenter le compteur mensuel.
    //    (uniquement si Supabase est configuré et l'utilisateur connecté)
    let restant = null;
    if (supabase && userId) {
      try {
        // a) sauvegarder la génération dans l'historique
        await supabase.from("generations").insert({
          user_id: userId,
          nom,
          matiere: matiere || null,
          mots_cles: motsCles || null,
          ton: tonChoisi,
          descriptions,
        });
        // b) incrémenter le compteur du mois (fonction atomique côté base)
        const { data: nouveauNb } = await supabase.rpc("incrementer_usage", {
          p_user: userId,
          p_mois: moisCourant,
        });
        if (typeof nouveauNb === "number") {
          restant = Math.max(0, LIMITE_MENSUELLE - nouveauNb);
        }
      } catch (e) {
        console.error("Erreur enregistrement historique/quota :", e);
        // On n'empêche pas de renvoyer le résultat à l'utilisateur.
      }
    }

    // 8) On renvoie les descriptions + le nombre de générations restantes.
    return res.status(200).json({ descriptions, restant });
  } catch (erreur) {
    console.error("Erreur lors de la génération :", erreur);
    return res.status(500).json({
      error:
        "Une erreur est survenue pendant la génération. Réessaie dans un instant.",
    });
  }
}
