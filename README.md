# 🛒 Click & Collect — Épiceries Africaines Lyon

Application web Next.js 16 de Click &amp; Collect pour les épiceries et supermarchés africains de Lyon, déployable nationalement.

## 📦 Stack technique

- **Frontend** : Next.js 16 (App Router) + TypeScript 5 + Tailwind CSS 4 + shadcn/ui
- **Backend** : API Routes Next.js + Prisma ORM
- **Base de données** : PostgreSQL (Supabase / Neon / Vercel Postgres)
- **State management** : Zustand
- **PDF** : jsPDF (bon de préparation)
- **QR Code** : qrcode + html5-qrcode (scan retrait)
- **Polices** : Geist Sans/Mono (Next.js font)

## 🚀 Déploiement sur Vercel

### Étape 1 : Préparer la base de données PostgreSQL

Choisissez un provider PostgreSQL parmi :

#### Option A : Supabase (recommandé, gratuit jusqu'à 500MB)
1. Créez un compte sur [supabase.com](https://supabase.com)
2. Créez un nouveau projet
3. Allez dans **Settings → Database**
4. Copiez l'URL de connexion : `postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres`

#### Option B : Neon (serverless PostgreSQL)
1. Créez un compte sur [neon.tech](https://neon.tech)
2. Créez un nouveau projet
3. Copiez la connection string

#### Option C : Vercel Postgres
1. Dans votre projet Vercel, allez dans **Storage**
2. Créez une base Postgres
3. Vercel injectera automatiquement `DATABASE_URL`

### Étape 2 : Déployer sur Vercel

#### Méthode A : Via Git (recommandé)
```bash
# Initialiser Git
git init
git add .
git commit -m "Initial commit"

# Pousser sur GitHub
gh repo create click-collect-epiceries-africaines --public --source=. --push

# Importer sur Vercel
# Allez sur https://vercel.com/new et importez le repo
```

#### Méthode B : Via Vercel CLI
```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel

# Déployer en production
vercel --prod
```

### Étape 3 : Configurer les variables d'environnement

Dans le dashboard Vercel : **Settings → Environment Variables**

Ajoutez les variables du fichier `.env.example` :

| Variable | Description | Obligatoire |
|----------|-------------|-------------|
| `DATABASE_URL` | URL PostgreSQL | ✅ Oui |
| `STRIPE_SECRET_KEY` | Clé Stripe (paiements) | ⚠️ Pour paiements réels |
| `STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe | ⚠️ Pour paiements réels |
| `STRIPE_WEBHOOK_SECRET` | Secret webhook Stripe | ⚠️ Pour paiements réels |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Clé Google Maps | ⚠️ Pour carte interactive |
| `NEXTAUTH_SECRET` | Secret NextAuth | ⚠️ Pour auth réelle |
| `NEXTAUTH_URL` | URL de l'app | ⚠️ Pour auth réelle |

### Étape 4 : Initialiser la base de données

Après le premier déploiement, exécutez les migrations Prisma :

```bash
# En local avec DATABASE_URL pointant vers la base de prod
npx prisma db push

# Optionnel : seed avec données démo
bun run scripts/seed.ts
```

Ou via Vercel CLI :
```bash
vercel env pull .env
npx prisma db push
bun run scripts/seed.ts
```

## 💻 Développement local

```bash
# Installer les dépendances
bun install

# Configurer l'environnement
cp .env.example .env.local
# Éditez .env.local avec votre DATABASE_URL

# Pousser le schéma en base
bun run db:push

# (Optionnel) Seeder des données démo
bun run scripts/seed.ts

# Démarrer le serveur de dev
bun run dev
```

L'app sera disponible sur `http://localhost:3000`

## 📋 Scripts disponibles

| Script | Description |
|--------|-------------|
| `bun run dev` | Serveur de développement |
| `bun run build` | Build de production |
| `bun run start` | Démarrer en production |
| `bun run lint` | Vérifier le code (ESLint) |
| `bun run db:push` | Synchroniser le schéma Prisma |
| `bun run db:generate` | Régénérer le client Prisma |
| `bun run db:migrate` | Créer une migration |

## 🗂️ Structure du projet

```
├── prisma/
│   └── schema.prisma          # Schéma de base de données (PostgreSQL)
├── public/                    # Assets statiques
├── scripts/
│   └── seed.ts                # Données de démonstration
├── src/
│   ├── app/
│   │   ├── api/               # API Routes (15+ endpoints)
│   │   ├── globals.css        # Styles globaux + thème
│   │   ├── layout.tsx         # Layout racine
│   │   └── page.tsx           # Page principale (3 espaces)
│   ├── components/
│   │   ├── admin/             # Espace Admin (11 vues)
│   │   ├── client/            # Espace Client (7 vues + modals)
│   │   ├── merchant/          # Espace Commerçant (9 vues)
│   │   ├── shared/            # Composants partagés (QR, toasts, etc.)
│   │   └── ui/                # shadcn/ui components
│   └── lib/
│       ├── db.ts              # Client Prisma
│       ├── store.ts           # Store Zustand global
│       ├── format.ts          # Helpers formatage
│       ├── priority.ts        # Tri commandes par urgence
│       ├── pdf-generator.ts   # Génération PDF bon de préparation
│       └── types.ts           # Types TypeScript
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── vercel.json
```

## 🎨 Les 3 espaces application

### 👤 Espace Client (mobile-first)
- Accueil avec hero, catégories, magasins, promos
- Liste/détail magasins + carte interactive géolocalisée
- Recherche produits par catégorie
- Panier + checkout 3 étapes (paiement → créneau → confirmation)
- Suivi commande avec stepper visuel + QR code de retrait
- Notifications push temps réel
- Historique + recommander en 1 clic

### 🏪 Espace Commerçant (dashboard)
- Tableau de bord avec KPIs + file de préparation par urgence
- Gestion commandes (workflow complet avec badges d'urgence)
- File de préparation groupée par créneau horaire
- Catalogue produits + édition en masse
- Gestion stocks (réappro, perte, ajustement + historique)
- Promotions ciblées (produit/catégorie/période)
- Prédictions rupture IA (analyse 30 jours)
- Statistiques avancées + graphiques
- Scanner QR code de retrait
- Génération PDF bon de préparation
- Notifications temps réel (cloche + son)

### 🛡️ Espace Admin (plateforme)
- Dashboard global avec KPIs plateforme
- Monitoring temps réel (santé système, commandes live)
- Gestion magasins (validation, suspension, suppression)
- Gestion utilisateurs (changement de rôle)
- Toutes les commandes (filtres, recherche)
- Statistiques globales + export CSV
- Catégories produits (CRUD)
- Tickets support (réponse, statut)
- Email de masse (clients/commerçants/magasins)
- Journal d'audit (traçabilité actions)
- Paramètres plateforme (commissions, modération)

## 🔧 Configuration post-déploiement

### Stripe (paiements)
1. Créez un compte sur [stripe.com](https://stripe.com)
2. Récupérez vos clés de test dans **Developers → API Keys**
3. Configurez un webhook endpoint vers `https://your-app.vercel.app/api/stripe/webhook`
4. Événements à écouter : `payment_intent.succeeded`, `payment_intent.payment_failed`

### Google Maps (carte interactive)
1. Allez sur [Google Cloud Console](https://console.cloud.google.com)
2. Activez l'API **Maps JavaScript API** et **Places API**
3. Créez une clé API
4. Restreignez l'usage à votre domaine Vercel

### Notifications push (Firebase)
1. Créez un projet sur [Firebase Console](https://console.firebase.google.com)
2. Ajoutez une web app
3. Récupérez la configuration Firebase
4. Activez Cloud Messaging

## 📊 Données de démonstration

Le script `scripts/seed.ts` crée :
- 7 utilisateurs (2 clients, 4 commerçants, 1 admin)
- 4 magasins lyonnais (Teranga, Baobab, Guillotière, Touba Market)
- 8 catégories de produits
- 33 produits africains réalistes
- 4 commandes de démo dans différents statuts
- 4 avis clients

Pour le seed :
```bash
bun run scripts/seed.ts
```

## 🆘 Support

En cas de problème :
1. Vérifiez les logs Vercel : **Dashboard → Deployments → Logs**
2. Vérifiez que `DATABASE_URL` est bien configuré
3. Vérifiez que `prisma generate` s'exécute dans le build (voir `vercel.json`)
4. Consultez la documentation Prisma : [prisma.io/docs](https://www.prisma.io/docs)

## 📄 Licence

Projet de démonstration — Tous droits réservés.

---

Développé avec ❤️ pour les épiceries africaines de Lyon
