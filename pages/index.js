import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { creerClientNavigateur } from "../lib/supabaseClient";

const TONS = [
  { valeur: "élégant", label: "Élégant" },
  { valeur: "jeune et décontracté", label: "Jeune" },
  { valeur: "luxe et raffiné", label: "Luxe" },
  { valeur: "minimaliste", label: "Minimaliste" },
];

export default function Home() {
  const router = useRouter();
  const supabase = creerClientNavigateur();
  const [utilisateur, setUtilisateur] = useState(null);
  const [verifie, setVerifie] = useState(false);

  const [nom, setNom] = useState("");
  const [matiere, setMatiere] = useState("");
  const [motsCles, setMotsCles] = useState("");
  const [ton, setTon] = useState("élégant");
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [resultats, setResultats] = useState([]);
  const [copie, setCopie] = useState(null);
  const [restant, setRestant] = useState(null);

  // Récupère le quota restant de l'utilisateur.
  async function chargerCompte() {
    try {
      const rep = await fetch("/api/account");
      if (rep.ok) {
        const data = await rep.json();
        setRestant(data.restant);
      }
    } catch (e) {
      // silencieux
    }
  }

  // Vérifie si l'utilisateur est connecté ; sinon, redirige vers /connexion.
  useEffect(() => {
    async function verifierSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/connexion");
      } else {
        setUtilisateur(session.user);
        setVerifie(true);
        chargerCompte();
      }
    }
    verifierSession();

    // Réagit aux changements (connexion/déconnexion en direct)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/connexion");
      else setUtilisateur(session.user);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function deconnexion() {
    await supabase.auth.signOut();
    router.replace("/connexion");
  }

  async function generer() {
    setErreur("");
    if (!nom.trim()) {
      setErreur("Indique au moins le nom du produit.");
      return;
    }
    setChargement(true);
    setResultats([]);
    try {
      const rep = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom, matiere, motsCles, ton }),
      });
      const data = await rep.json();
      if (!rep.ok) {
        throw new Error(data.error || "Erreur inconnue.");
      }
      setResultats(data.descriptions || []);
      if (typeof data.restant === "number") {
        setRestant(data.restant);
      }
    } catch (e) {
      setErreur(e.message || "Une erreur est survenue.");
    } finally {
      setChargement(false);
    }
  }

  function copier(texte, index) {
    navigator.clipboard.writeText(texte);
    setCopie(index);
    setTimeout(() => setCopie(null), 1800);
  }

  // Pendant la vérification de session, on affiche un écran neutre.
  if (!verifie) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--nuit)",
        }}
      >
        <div style={s.spinner} />
      </div>
    );
  }

  return (
    <div style={s.page}>
      {/* Barre du haut */}
      <nav style={s.nav}>
        <div style={s.logo}>
          Descri<span style={{ color: "var(--violet-clair)" }}>AI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={s.quota}>
            <span style={s.quotaDot} />{" "}
            {restant !== null
              ? `${restant} générations restantes`
              : "…"}
          </div>
          <a href="/historique" style={s.lienHisto}>
            Historique
          </a>
          <span style={s.email}>{utilisateur?.email}</span>
          <button style={s.deco} onClick={deconnexion}>
            Déconnexion
          </button>
        </div>
      </nav>

      <main style={s.main}>
        <div style={s.grid}>
          {/* ----- Colonne gauche : le formulaire ----- */}
          <section style={s.formCard}>
            <h1 style={s.h1}>Générer une description</h1>
            <p style={s.sub}>
              Renseigne ton produit, choisis un ton, et reçois 3 propositions
              prêtes à publier.
            </p>

            <label style={s.label}>
              Nom du produit <span style={s.req}>*</span>
            </label>
            <input
              style={s.input}
              placeholder="Ex : T-shirt en coton bio col rond"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
            />

            <label style={s.label}>Matière / composition</label>
            <input
              style={s.input}
              placeholder="Ex : 100% coton biologique, 180g/m²"
              value={matiere}
              onChange={(e) => setMatiere(e.target.value)}
            />

            <label style={s.label}>Mots-clés / occasion de port</label>
            <input
              style={s.input}
              placeholder="Ex : été, décontracté, quotidien, respirant"
              value={motsCles}
              onChange={(e) => setMotsCles(e.target.value)}
            />

            <label style={s.label}>Ton de la description</label>
            <div style={s.tons}>
              {TONS.map((t) => (
                <button
                  key={t.valeur}
                  onClick={() => setTon(t.valeur)}
                  style={{
                    ...s.tonBtn,
                    ...(ton === t.valeur ? s.tonBtnActif : {}),
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              style={{ ...s.cta, ...(chargement ? s.ctaDisabled : {}) }}
              onClick={generer}
              disabled={chargement}
            >
              {chargement ? "Génération en cours…" : "✨ Générer mes descriptions"}
            </button>

            {erreur && <div style={s.erreur}>{erreur}</div>}
          </section>

          {/* ----- Colonne droite : les résultats ----- */}
          <section style={s.resCard}>
            <h2 style={s.h2}>Résultats</h2>

            {!chargement && resultats.length === 0 && !erreur && (
              <div style={s.vide}>
                <div style={s.videIcone}>👕</div>
                <p style={s.videTxt}>
                  Tes descriptions apparaîtront ici.
                  <br />
                  Remplis le formulaire et clique sur « Générer ».
                </p>
              </div>
            )}

            {chargement && (
              <div style={s.loading}>
                <div style={s.spinner} />
                <p style={s.loadingTxt}>
                  DescriAI rédige tes descriptions…
                </p>
              </div>
            )}

            {resultats.map((desc, i) => (
              <div key={i} style={s.resultat}>
                <div style={s.resultatHead}>
                  <span style={s.resultatNum}>Proposition {i + 1}</span>
                  <button
                    style={s.copierBtn}
                    onClick={() => copier(desc, i)}
                  >
                    {copie === i ? "✓ Copié" : "Copier"}
                  </button>
                </div>
                <p style={s.resultatTxt}>{desc}</p>
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}

// ---------- Styles (en objets pour rester en un seul fichier) ----------
const s = {
  page: { minHeight: "100vh", background: "var(--nuit)" },
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "18px 32px",
    borderBottom: "1px solid var(--bordure)",
    background: "rgba(10,22,38,0.8)",
    position: "sticky",
    top: 0,
    zIndex: 10,
    backdropFilter: "blur(10px)",
  },
  logo: { fontWeight: 800, fontSize: 22, letterSpacing: "-0.02em" },
  quota: {
    fontSize: 14,
    color: "var(--gris-texte)",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  quotaDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "var(--menthe)",
    display: "inline-block",
    boxShadow: "0 0 8px var(--menthe)",
  },
  email: { fontSize: 14, color: "var(--gris-texte)" },
  lienHisto: {
    fontSize: 14,
    color: "var(--violet-clair)",
    textDecoration: "none",
    fontWeight: 600,
  },
  deco: {
    background: "transparent",
    border: "1px solid var(--bordure)",
    borderRadius: 8,
    padding: "7px 14px",
    color: "var(--gris-texte)",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  main: { maxWidth: 1080, margin: "0 auto", padding: "40px 24px" },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 28,
    alignItems: "start",
  },
  formCard: {
    background: "var(--nuit-2)",
    border: "1px solid var(--bordure)",
    borderRadius: 20,
    padding: 32,
  },
  h1: { fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em" },
  sub: { color: "var(--gris-texte)", fontSize: 15, marginTop: 8, marginBottom: 24 },
  label: {
    display: "block",
    fontSize: 14,
    fontWeight: 600,
    marginTop: 18,
    marginBottom: 8,
    color: "#D4DEEC",
  },
  req: { color: "var(--violet-clair)" },
  input: {
    width: "100%",
    background: "var(--surface)",
    border: "1px solid var(--bordure)",
    borderRadius: 12,
    padding: "13px 16px",
    color: "var(--blanc)",
    fontSize: 15,
    outline: "none",
  },
  tons: { display: "flex", gap: 10, flexWrap: "wrap" },
  tonBtn: {
    background: "var(--surface)",
    border: "1px solid var(--bordure)",
    borderRadius: 10,
    padding: "10px 18px",
    color: "var(--gris-texte)",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s",
  },
  tonBtnActif: {
    background: "rgba(124,92,252,0.15)",
    borderColor: "var(--violet)",
    color: "var(--violet-clair)",
  },
  cta: {
    width: "100%",
    marginTop: 28,
    background: "var(--violet)",
    color: "white",
    border: "none",
    borderRadius: 12,
    padding: "16px",
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
    transition: "transform 0.2s, box-shadow 0.3s",
  },
  ctaDisabled: { opacity: 0.6, cursor: "not-allowed" },
  erreur: {
    marginTop: 16,
    padding: "12px 16px",
    background: "rgba(255,90,90,0.1)",
    border: "1px solid rgba(255,90,90,0.3)",
    borderRadius: 10,
    color: "#ff9d9d",
    fontSize: 14,
  },
  resCard: {
    background: "var(--nuit-2)",
    border: "1px solid var(--bordure)",
    borderRadius: 20,
    padding: 32,
    minHeight: 400,
  },
  h2: { fontSize: 20, fontWeight: 800, marginBottom: 20 },
  vide: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: 320,
    textAlign: "center",
  },
  videIcone: { fontSize: 46, marginBottom: 16, opacity: 0.5 },
  videTxt: { color: "var(--gris-sombre)", fontSize: 15 },
  loading: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: 320,
  },
  spinner: {
    width: 40,
    height: 40,
    border: "3px solid rgba(124,92,252,0.2)",
    borderTopColor: "var(--violet)",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  loadingTxt: { color: "var(--gris-texte)", fontSize: 15, marginTop: 18 },
  resultat: {
    background: "var(--surface)",
    border: "1px solid var(--bordure)",
    borderRadius: 14,
    padding: 20,
    marginBottom: 16,
  },
  resultatHead: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  resultatNum: { fontSize: 13, fontWeight: 600, color: "var(--bleu-clair)" },
  copierBtn: {
    background: "transparent",
    border: "1px solid var(--bordure)",
    borderRadius: 8,
    padding: "5px 14px",
    color: "var(--gris-texte)",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  resultatTxt: { fontSize: 15, color: "#D4DEEC", lineHeight: 1.7 },
};
