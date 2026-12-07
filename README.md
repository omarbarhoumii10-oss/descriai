# DescriAI — AI-Powered SaaS for E-commerce Product Descriptions

DescriAI is a full-stack SaaS web application that generates compelling e-commerce
product descriptions using a Large Language Model (LLM). A shop owner enters a
product name, material, keywords and a tone, and instantly receives three
ready-to-publish descriptions — optimized for sales and SEO.

> Personal project built to practice full-stack development, secure API design,
> authentication, and LLM integration.

---

## ✨ Features

- **AI description generation** — three tailored descriptions per product, via an LLM API, with niche-specific prompt engineering (Italian fashion e-commerce).
- **Passwordless authentication** — email magic link + Google OAuth (Supabase Auth).
- **Monthly usage quotas** — each user has a capped number of generations per month.
- **Generation history** — every result is saved and browsable per user.
- **Secure by design** — API keys live only on the server; protected API routes; database Row Level Security.
- **Immersive landing animation** — a self-running scene introducing the product (`descriai-experience.html`).

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React |
| Backend | Next.js API routes (Node.js) |
| Authentication | Supabase Auth (magic link + Google OAuth) |
| Database | PostgreSQL (Supabase) with Row Level Security |
| AI | LLM API (Google Gemini) |
| Styling | CSS (custom design system) |

---

## 🧱 Architecture

The browser never talks to the AI or the database directly. It always goes
through the server, which holds the secret keys — like a bank teller standing
between the customer and the vault.

```
Browser (pages)  ->  Server (API routes)  ->  AI API  +  Supabase (Auth + DB)
                          |
                    .env.local (secret keys, server-side only)
```

**Key files**

| File | Side | Role |
|---|---|---|
| `pages/connexion.js` | Browser | Login page (magic link + Google) |
| `pages/index.js` | Browser | Main screen: form + results |
| `pages/historique.js` | Browser | Per-user generation history |
| `pages/api/generate.js` | Server | Validates, calls the AI, saves, enforces quota |
| `pages/api/account.js` | Server | Returns remaining quota + history |
| `lib/supabaseClient.js` | Browser | Supabase client (browser) |
| `lib/supabaseServer.js` | Server | Supabase client (server) |
| `supabase/schema.sql` | Database | Creates the tables + security policies |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) 18 or newer
- A free [Supabase](https://supabase.com) project
- A free [Google Gemini API key](https://aistudio.google.com/apikey) (no credit card required)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your own keys:
```bash
GEMINI_API_KEY=your-gemini-key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Set up the database
In your Supabase project, open the **SQL Editor**, paste the contents of
`supabase/schema.sql`, and run it. This creates the `generations` and
`usage_mensuel` tables with Row Level Security.

### 4. Configure auth URLs
In Supabase → **Authentication → URL Configuration**, set the Site URL and
Redirect URLs to `http://localhost:3000` for local development.

### 5. Run
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## 🔒 Security Notes

- API keys are read from environment variables and used **only server-side** — never exposed to the browser.
- `.env.local` is git-ignored and must never be committed.
- API routes require an authenticated session before generating.
- Database access is restricted per-user through Row Level Security policies.

---

## 🗺️ Roadmap

- [ ] Stripe subscription payments
- [ ] Deployment (Vercel)
- [ ] Shopify / WooCommerce integration
- [ ] Multi-language descriptions

---

## 👤 Author

**Omar Barhoumi** — Software Engineering & Information Systems graduate.

*Built as a learning project to explore full-stack development and AI integration.*
