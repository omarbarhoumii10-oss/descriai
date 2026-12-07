import { useState } from "react";
import { creerClientNavigateur } from "../lib/supabaseClient";

export default function Connexion() {
  const [email, setEmail] = useState("");
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");

  const supabase = creerClientNavigateur();

  async function envoyerLienMagique() {
    setErreur("");
    if (!email.trim() || !email.includes("@")) {
      setErreur("Entre une adresse email valide.");
      return;
    }
    setChargement(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo:
            typeof window !== "undefined" ? window.location.origin : undefined,
        },
      });
      if (error) throw error;
      setEnvoye(true);
    } catch (e) {
      setErreur(e.message || "Une erreur est survenue.");
    } finally {
      setChargement(false);
    }
  }

  async function connexionGoogle() {
    setErreur("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo:
            typeof window !== "undefined" ? window.location.origin : undefined,
        },
      });
      if (error) throw error;
    } catch (e) {
      setErreur(e.message || "La connexion Google a échoué.");
    }
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logo}>
          Descri<span style={{ color: "var(--violet-clair)" }}>AI</span>
        </div>

        {!envoye ? (
          <>
            <h1 style={s.h1}>Connexion</h1>
            <p style={s.sub}>
              Entre ton email : on t'envoie un lien de connexion sécurisé, sans
              mot de passe.
            </p>

            <label style={s.label}>Adresse email</label>
            <input
              style={s.input}
              type="email"
              placeholder="toi@boutique.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && envoyerLienMagique()}
            />

            <button
              style={{ ...s.cta, ...(chargement ? s.ctaDisabled : {}) }}
              onClick={envoyerLienMagique}
              disabled={chargement}
            >
              {chargement ? "Envoi en cours…" : "Recevoir mon lien de connexion"}
            </button>

            <div style={s.sep}>
              <span style={s.sepLigne} />
              <span style={s.sepTxt}>ou</span>
              <span style={s.sepLigne} />
            </div>

            <button style={s.google} onClick={connexionGoogle}>
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continuer avec Google
            </button>

            {erreur && <div style={s.erreur}>{erreur}</div>}
          </>
        ) : (
          <div style={s.confirme}>
            <div style={s.confirmeIcone}>📬</div>
            <h1 style={s.h1}>Vérifie ta boîte mail</h1>
            <p style={s.sub}>
              On a envoyé un lien de connexion à <strong>{email}</strong>. Clique
              dessus pour accéder à DescriAI. Pense à regarder tes spams.
            </p>
            <button
              style={s.retour}
              onClick={() => {
                setEnvoye(false);
                setEmail("");
              }}
            >
              ← Utiliser une autre adresse
            </button>
          </div>
        )}
      </div>

      <p style={s.legal}>
        En te connectant, tu acceptes nos conditions d'utilisation et notre
        politique de confidentialité.
      </p>
    </div>
  );
}

const s = {
  page: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background:
      "radial-gradient(ellipse at 50% 30%, #12294a 0%, var(--nuit) 70%)",
    padding: 24,
  },
  card: {
    background: "var(--nuit-2)",
    border: "1px solid var(--bordure)",
    borderRadius: 24,
    padding: 40,
    width: "100%",
    maxWidth: 420,
    boxShadow: "0 30px 80px rgba(0,0,0,0.4)",
  },
  logo: {
    fontWeight: 800,
    fontSize: 26,
    letterSpacing: "-0.02em",
    textAlign: "center",
    marginBottom: 28,
  },
  h1: { fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" },
  sub: {
    color: "var(--gris-texte)",
    fontSize: 15,
    marginTop: 10,
    marginBottom: 24,
  },
  label: {
    display: "block",
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 8,
    color: "#D4DEEC",
  },
  input: {
    width: "100%",
    background: "var(--surface)",
    border: "1px solid var(--bordure)",
    borderRadius: 12,
    padding: "14px 16px",
    color: "var(--blanc)",
    fontSize: 15,
    outline: "none",
  },
  cta: {
    width: "100%",
    marginTop: 18,
    background: "var(--violet)",
    color: "white",
    border: "none",
    borderRadius: 12,
    padding: "15px",
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
  },
  ctaDisabled: { opacity: 0.6, cursor: "not-allowed" },
  sep: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    margin: "22px 0",
  },
  sepLigne: { flex: 1, height: 1, background: "var(--bordure)" },
  sepTxt: { color: "var(--gris-sombre)", fontSize: 13 },
  google: {
    width: "100%",
    background: "white",
    color: "#1a1a1a",
    border: "none",
    borderRadius: 12,
    padding: "14px",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  erreur: {
    marginTop: 16,
    padding: "12px 16px",
    background: "rgba(255,90,90,0.1)",
    border: "1px solid rgba(255,90,90,0.3)",
    borderRadius: 10,
    color: "#ff9d9d",
    fontSize: 14,
  },
  confirme: { textAlign: "center" },
  confirmeIcone: { fontSize: 48, marginBottom: 16 },
  retour: {
    marginTop: 12,
    background: "transparent",
    border: "none",
    color: "var(--violet-clair)",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  legal: {
    color: "var(--gris-sombre)",
    fontSize: 13,
    marginTop: 24,
    textAlign: "center",
    maxWidth: 380,
  },
};
