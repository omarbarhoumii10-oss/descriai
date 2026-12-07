import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { creerClientNavigateur } from "../lib/supabaseClient";

export default function Historique() {
  const router = useRouter();
  const supabase = creerClientNavigateur();
  const [verifie, setVerifie] = useState(false);
  const [historique, setHistorique] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [copie, setCopie] = useState(null);

  useEffect(() => {
    async function init() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.replace("/connexion");
        return;
      }
      setVerifie(true);
      try {
        const rep = await fetch("/api/account");
        if (rep.ok) {
          const data = await rep.json();
          setHistorique(data.historique || []);
        }
      } catch (e) {
        // silencieux
      } finally {
        setChargement(false);
      }
    }
    init();
  }, []);

  function copier(texte, cle) {
    navigator.clipboard.writeText(texte);
    setCopie(cle);
    setTimeout(() => setCopie(null), 1800);
  }

  function formaterDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  }

  if (!verifie) {
    return (
      <div style={s.centre}>
        <div style={s.spinner} />
      </div>
    );
  }

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <div style={s.logo}>
          Descri<span style={{ color: "var(--violet-clair)" }}>AI</span>
        </div>
        <a href="/" style={s.lienRetour}>
          ← Retour à la génération
        </a>
      </nav>

      <main style={s.main}>
        <h1 style={s.h1}>Ton historique</h1>
        <p style={s.sub}>
          Retrouve toutes tes descriptions générées, les plus récentes en
          premier.
        </p>

        {chargement && (
          <div style={s.centreHaut}>
            <div style={s.spinner} />
          </div>
        )}

        {!chargement && historique.length === 0 && (
          <div style={s.vide}>
            <div style={s.videIcone}>📭</div>
            <p style={s.videTxt}>
              Tu n'as pas encore généré de description.
              <br />
              <a href="/" style={s.lienHisto}>
                Commence maintenant →
              </a>
            </p>
          </div>
        )}

        {!chargement &&
          historique.map((item) => (
            <div key={item.id} style={s.carte}>
              <div style={s.carteHead}>
                <div>
                  <span style={s.carteNom}>{item.nom}</span>
                  {item.ton && <span style={s.carteTon}>{item.ton}</span>}
                </div>
                <span style={s.carteDate}>{formaterDate(item.created_at)}</span>
              </div>
              <div style={s.propositions}>
                {(item.descriptions || []).map((desc, i) => (
                  <div key={i} style={s.proposition}>
                    <p style={s.propTxt}>{desc}</p>
                    <button
                      style={s.copierBtn}
                      onClick={() => copier(desc, item.id + "-" + i)}
                    >
                      {copie === item.id + "-" + i ? "✓ Copié" : "Copier"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
      </main>
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "var(--nuit)" },
  centre: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--nuit)",
  },
  centreHaut: { display: "flex", justifyContent: "center", padding: 60 },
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
  lienRetour: {
    fontSize: 14,
    color: "var(--violet-clair)",
    textDecoration: "none",
    fontWeight: 600,
  },
  main: { maxWidth: 820, margin: "0 auto", padding: "40px 24px" },
  h1: { fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" },
  sub: { color: "var(--gris-texte)", fontSize: 16, marginTop: 8, marginBottom: 32 },
  vide: { textAlign: "center", padding: 60 },
  videIcone: { fontSize: 46, marginBottom: 16, opacity: 0.6 },
  videTxt: { color: "var(--gris-sombre)", fontSize: 16, lineHeight: 2 },
  lienHisto: { color: "var(--violet-clair)", textDecoration: "none", fontWeight: 600 },
  carte: {
    background: "var(--nuit-2)",
    border: "1px solid var(--bordure)",
    borderRadius: 16,
    padding: 24,
    marginBottom: 18,
  },
  carteHead: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 8,
  },
  carteNom: { fontSize: 17, fontWeight: 700 },
  carteTon: {
    marginLeft: 10,
    fontSize: 12,
    color: "var(--violet-clair)",
    background: "rgba(124,92,252,0.12)",
    padding: "3px 10px",
    borderRadius: 20,
  },
  carteDate: { fontSize: 13, color: "var(--gris-sombre)" },
  propositions: { display: "flex", flexDirection: "column", gap: 12 },
  proposition: {
    background: "var(--surface)",
    borderRadius: 12,
    padding: 16,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 14,
  },
  propTxt: { fontSize: 14, color: "#D4DEEC", lineHeight: 1.6, flex: 1 },
  copierBtn: {
    flexShrink: 0,
    background: "transparent",
    border: "1px solid var(--bordure)",
    borderRadius: 8,
    padding: "5px 14px",
    color: "var(--gris-texte)",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  spinner: {
    width: 40,
    height: 40,
    border: "3px solid rgba(124,92,252,0.2)",
    borderTopColor: "var(--violet)",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
};
