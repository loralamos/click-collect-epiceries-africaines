"""Module: Chapitres 4 à 6 - Parcours utilisateurs, Architecture technique, Base de données"""
from reportlab.platypus import Paragraph, Spacer, PageBreak, Table, TableStyle, HRFlowable
from generate_pdf import (
    add_heading, body, body_left, bullet_list, callout, code_block,
    make_table, spacer, hr, styles, ACCENT, ACCENT_2, HEADER_FILL,
    TEXT_PRIMARY, TEXT_MUTED, CARD_BG, BORDER
)


def build_ch4_to_6():
    story = []

    # ====================================================================
    # CHAPITRE 4 - PARCOURS UTILISATEURS
    # ====================================================================
    story.append(add_heading("Chapitre 4. Parcours utilisateurs", level=0))
    story.append(hr())

    story.append(add_heading("4.1 Parcours client - du lancement au retrait", level=1))
    story.append(body(
        "Le parcours client est conçu pour être extrêmement fluide et linéaire. L'objectif "
        "est qu'un client installant l'application pour la première fois puisse passer "
        "une commande complète en moins de 4 minutes, sans assistance et sans avoir besoin "
        "de lire de documentation. Le parcours est découpé en 10 étapes, chacune devant "
        "respecter un temps cible et un nombre maximal de clics. La synthèse des "
        "interactions est présentée dans le tableau ci-dessous, suivi du diagramme de "
        "flux textuel."
    ))

    story.append(make_table(
        ["#", "Étape", "Clics", "Temps cible", "Écran"],
        [
            ["1", "Ouverture application", "0", "1 s", "Splash Screen"],
            ["2", "Choix du magasin", "2-3", "30 s", "Accueil / Liste magasins"],
            ["3", "Recherche d'un produit", "1-3", "20 s", "Détail magasin / Recherche"],
            ["4", "Ajout au panier", "1", "5 s", "Détail produit / Liste produits"],
            ["5", "Validation panier", "1", "10 s", "Panier"],
            ["6", "Paiement", "2-3", "30 s", "Paiement"],
            ["7", "Choix heure de retrait", "1-2", "15 s", "Créneau de retrait"],
            ["8", "Confirmation", "0", "5 s", "Confirmation"],
            ["9", "Notification commande prête", "0", "Variable", "Notification push"],
            ["10", "Retrait au magasin", "1", "2 min", "Suivi commande / QR code"],
        ],
        col_ratios=[0.06, 0.32, 0.10, 0.18, 0.34]
    ))
    story.append(spacer(14))

    story.append(add_heading("4.2 Diagramme de flux - parcours client", level=2))
    story.append(code_block(
        "[Lancement app]\n"
        "      |\n"
        "      v\n"
        "[Splash Screen] --> [Onboarding 1x]\n"
        "      |\n"
        "      v\n"
        "[Accueil] --- recherche magasin --- [Liste magasins]\n"
        "      |                                    |\n"
        "      +--- géolocalisation ---  [Carte magasins proches]\n"
        "      |                                    |\n"
        "      v                                    v\n"
        "[Détail magasin] <-------------------------+\n"
        "      |\n"
        "      +--- catégories ---> [Liste catégories] ---> [Liste produits]\n"
        "      |                                                    |\n"
        "      +--- recherche ---------> [Recherche produits] ------+\n"
        "      |                                                    |\n"
        "      v                                                    v\n"
        "[Détail produit] <------------------------------------------+\n"
        "      |\n"
        "      v\n"
        "[Ajout panier (1 clic)] --> [Mini panier animé]\n"
        "      |\n"
        "      +<-- ajout autre produit (boucle)\n"
        "      |\n"
        "      v\n"
        "[Panier] --> modification quantités --> [Choix créneau]\n"
        "                                          |\n"
        "                                          v\n"
        "                                       [Paiement]\n"
        "                                          |\n"
        "                       +------------------+------------------+\n"
        "                       |                                     |\n"
        "                       v                                     v\n"
        "                 [Stripe / Apple Pay]               [Paiement sur place]\n"
        "                       |                                     |\n"
        "                       +------------------+------------------+\n"
        "                                          |\n"
        "                                          v\n"
        "                                  [Confirmation]\n"
        "                                          |\n"
        "                                          v\n"
        "                              [Push: commande confirmée]\n"
        "                                          |\n"
        "                              (commerçant prépare)\n"
        "                                          |\n"
        "                                          v\n"
        "                              [Push: commande prête]\n"
        "                                          |\n"
        "                                          v\n"
        "                              [Retrait magasin + QR]\n"
        "                                          |\n"
        "                                          v\n"
        "                                  [Commande livrée]\n"
    ))
    story.append(spacer(10))

    story.append(add_heading("4.3 Parcours commerçant - de la réception à la clôture", level=1))
    story.append(body(
        "Le parcours commerçant est pensé pour minimiser le temps de manipulation et "
        "limiter les erreurs. La réception d'une commande déclenche une notification "
        "sonore forte et une vibration, même si l'application est en arrière-plan. "
        "Le commerçant peut accepter ou refuser en un seul clic, puis dispose d'un "
        "bon de préparation imprimable (ou affichable sur tablette) avec la liste "
        "des produits à préparer. Une fois la préparation terminée, il appuie sur "
        "'Commande prête', ce qui déclenche instantanément la notification client. "
        "Au retrait, le scan du QR code du client confirme la remise et clôture la "
        "commande. L'ensemble du parcours prend en moyenne 4 à 12 minutes selon la "
        "taille de la commande."
    ))

    story.append(make_table(
        ["#", "Étape commerçant", "Action", "Délai cible"],
        [
            ["1", "Réception commande", "Notification sonore + popup", "Instantané"],
            ["2", "Acceptation / refus", "1 clic sur gros bouton vert ou rouge", "10 s"],
            ["3", "Préparation", "Bon de préparation affiché / imprimé", "5-10 min"],
            ["4", "Marquer prêt", "1 clic 'Commande prête'", "5 s"],
            ["5", "Notification client", "Push automatique envoyé", "Instantané"],
            ["6", "Remise commande", "Scan QR code client + confirmation", "30 s"],
            ["7", "Clôture", "Statut 'Récupérée' + déclenchement paiement", "Automatique"],
        ],
        col_ratios=[0.06, 0.32, 0.42, 0.20]
    ))
    story.append(spacer(14))

    story.append(callout(
        "Mesure clé d'adoption : le délai moyen entre réception et acceptation d'une "
        "commande doit rester inférieur à 2 minutes. Au-delà, le taux de satisfaction "
        "client chute de 18 %. Un système de relance visuelle (clignotement) est "
        "prévu après 90 secondes sans action.",
        title="KPI OPÉRATIONNEL"
    ))

    story.append(PageBreak())

    # ====================================================================
    # CHAPITRE 5 - ARCHITECTURE TECHNIQUE
    # ====================================================================
    story.append(add_heading("Chapitre 5. Architecture technique", level=0))
    story.append(hr())

    story.append(add_heading("5.1 Vue d'ensemble de l'architecture", level=1))
    story.append(body(
        "L'architecture retenue est une architecture client-serveur moderne à 3 couches : "
        "frontend mobile (Flutter), backend-as-a-service (Supabase), et services tiers "
        "spécialisés (Stripe, FCM, Google Maps, Storage). Cette approche low-code backend "
        "permet un développement rapide (MVP en 3 mois) tout en garantissant une "
        "scalabilité industrielle - Supabase est capable de supporter des centaines de "
        "milliers d'utilisateurs simultanés avec une configuration minimale. La séparation "
        "stricte entre logique métier (PostgreSQL via Supabase) et présentation (Flutter) "
        "facilitera l'évolution future vers une architecture micro-services si le volume "
        "le justifie."
    ))

    story.append(add_heading("5.2 Diagramme d'architecture", level=2))
    story.append(code_block(
        "+--------------------------------------------------------+\n"
        "|                   FRONTEND MOBILE                       |\n"
        "|  +------------------+  +------------------+             |\n"
        "|  |  App Client      |  |  App Commerçant  |             |\n"
        "|  |  (Flutter)       |  |  (Flutter)       |             |\n"
        "|  +------------------+  +------------------+             |\n"
        "|  +--------------------------------------------+         |\n"
        "|  |  Web Admin (React + Vite + Tailwind)       |         |\n"
        "|  +--------------------------------------------+         |\n"
        "+--------------------------------------------------------+\n"
        "                          |\n"
        "                          | HTTPS / WSS\n"
        "                          v\n"
        "+--------------------------------------------------------+\n"
        "|              BACKEND (Supabase Cloud)                   |\n"
        "|  +------------------+  +------------------+             |\n"
        "|  |  PostgreSQL 15   |  |  GoTrue Auth     |             |\n"
        "|  |  (RLS policies)  |  |  (OAuth, JWT)    |             |\n"
        "|  +------------------+  +------------------+             |\n"
        "|  +------------------+  +------------------+             |\n"
        "|  |  Realtime (WSS)  |  |  Storage (S3)    |             |\n"
        "|  |  subscriptions   |  |  photos produits |             |\n"
        "|  +------------------+  +------------------+             |\n"
        "|  +--------------------------------------------+         |\n"
        "|  |  Edge Functions (Deno)                     |         |\n"
        "|  |  - Webhooks Stripe                         |         |\n"
        "|  |  - Notifications FCM batch                 |         |\n"
        "|  |  - Génération PDF bons de préparation      |         |\n"
        "|  |  - Calcul statistiques                     |         |\n"
        "|  +--------------------------------------------+         |\n"
        "+--------------------------------------------------------+\n"
        "                          |\n"
        "        +-----------------+-----------------+\n"
        "        |                 |                 |\n"
        "        v                 v                 v\n"
        "  +-----------+    +-------------+   +-------------+\n"
        "  |  Stripe   |    |  Firebase   |   | Google Maps |\n"
        "  |  Payments |    |  Cloud Msg  |   |  Places API |\n"
        "  |  Connect  |    |  (FCM)      |   |  Geocoding  |\n"
        "  +-----------+    +-------------+   +-------------+\n"
    ))
    story.append(spacer(12))

    story.append(add_heading("5.3 Choix technologiques argumentés", level=1))

    story.append(add_heading("5.3.1 Frontend : Flutter (recommandé) vs React Native", level=2))
    story.append(body(
        "Flutter est recommandé pour ce projet pour quatre raisons principales. "
        "Premièrement, la performance graphique est supérieure - Flutter compile en code "
        "natif via Skia, ce qui permet des animations fluides à 60 fps essentielles pour "
        "une UX 'Apple-like'. Deuxièmement, le single codebase iOS + Android + Web "
        "(depuis Flutter 3.0) permet de couvrir tous les canaux avec une seule équipe, "
        "ce qui est critique pour un projet à budget contraint. Troisièmement, "
        "l'écosystème de packages pub.dev est extrêmement riche pour les besoins du "
        "projet (geolocator, mobile_scanner pour QR, stripe_sdk, firebase_messaging, "
        "cached_network_image). Quatrièmement, la qualité des outils de design "
        "(Hot Reload, Flutter Inspector) accélère significativement le développement "
        "UI/UX. React Native reste une alternative valable mais exige une maintenance "
        "plus lourde (pont JS-Native, dépendances natives) et offre une expérience "
        "visuelle moins cohérente entre iOS et Android."
    ))

    story.append(add_heading("5.3.2 Backend : Supabase (recommandé) vs Firebase", level=2))
    story.append(body(
        "Supabase est le choix recommandé pour trois raisons majeures. Premièrement, "
        "Supabase repose sur PostgreSQL, ce qui offre une base relationnelle mature, "
        "ACID, avec support JSON, vues matérialisées, triggers, fonctions - largement "
        "supérieur à Firestore (NoSQL orient documents) pour gérer un modèle de données "
        "relationnel comme celui d'une marketplace (magasins, produits, commandes, "
        "lignes de commande). Deuxièmement, Supabase implémente Row-Level Security (RLS) "
        "nativement, ce qui permet de définir au niveau base de données quels utilisateurs "
        "peuvent accéder à quelles lignes - critique pour la sécurité multi-tenant d'une "
        "marketplace. Troisièmement, Supabase est open-source et peut être auto-hébergé, "
        "ce qui garantit la portabilité, la souveraineté des données et la possibilité "
        "de migrer vers un hébergement souverain (Scaleway, OVH) si des partenariats "
        "institutionnels l'exigent. Firebase reste supérieur pour le serverless Functions "
        "et la télémétrie d'audience, mais ces capacités peuvent être remplacées par "
        "Supabase Edge Functions + Mixpanel/PostHog."
    ))

    story.append(add_heading("5.3.3 Services tiers - justification", level=2))
    story.append(make_table(
        ["Service", "Usage", "Alternative", "Coût indicatif"],
        [
            ["Stripe Connect", "Paiements + split commission marketplace", "Mangopay, PayPal", "1,4 % + 0,25 € /transaction"],
            ["Apple Pay / Google Pay", "Paiement 1 clic mobile", "Stripe only", "Inclus dans Stripe"],
            ["Firebase Cloud Messaging", "Notifications push iOS + Android", "OneSignal", "Gratuit"],
            ["Google Maps Places API", "Géolocalisation, autocomplete adresse", "Mapbox", "0,005 $ /requête"],
            ["Google Maps Geocoding", "Conversion adresse -> coordonnées", "OpenStreetMap Nominatim", "0,005 $ /requête"],
            ["Google Cloud Storage / S3", "Stockage photos produits", "Supabase Storage", "0,02 $ /GB/mois"],
            ["SendGrid", "Emails transactionnels", "Amazon SES, Postmark", "0,001 $ /email"],
            ["Sentry", "Monitoring erreurs", "Datadog, Bugsnag", "26 $ /mois (team)"],
            ["Mixpanel", "Analytics produit", "Amplitude, PostHog", "Gratuit <= 1M events"],
        ],
        col_ratios=[0.20, 0.32, 0.22, 0.26]
    ))
    story.append(spacer(14))

    story.append(add_heading("5.4 Architecture de sécurité", level=1))
    story.append(body(
        "La sécurité est architecturée selon le principe du moindre privilège et la "
        "défense en profondeur. Côté Supabase, toutes les tables sont protégées par "
        "Row-Level Security (RLS) : un client ne peut voir que ses propres commandes, "
        "un commerçant ne peut accéder qu'aux commandes de ses magasins, un admin a "
        "accès à tout. Les politiques RLS sont écrites en SQL et testées unitairement. "
        "L'authentification repose sur JWT signés par Supabase GoTrue, avec refresh "
        "tokens rotatifs. Les mots de passe respectent les règles OWASP (min 12 "
        "caractères, complexité). Pour les paiements, Stripe Connect en mode "
        "'destination charges' garantit que les fonds ne transitent jamais par nos "
        "comptes - la répartition entre marketplace et commerçant se fait directement "
        "chez Stripe. Côté RGPD, les données personnelles sont chiffrées at-rest "
        "(PostgreSQL TDE), les exports et suppressions de compte sont automatisés "
        "via Edge Functions, et un registre des traitements est maintenu."
    ))

    story.append(add_heading("5.5 Scalabilité et évolutivité", level=1))
    story.append(body(
        "L'architecture est conçue pour absorber une croissance de 10x à 100x sans "
        "refonte. PostgreSQL sur Supabase gère nativement le sharding horizontal via "
        "les partitions (par ville pour les commandes, par magasin pour les produits). "
        "Les Edge Functions sont stateless et se scalent automatiquement. Les fichiers "
        "statiques (photos produits) sont servis via CDN Cloudflare. Pour la V2, si "
        "le volume de commandes dépasse 100 000 par mois, une migration vers une "
        "architecture micro-services est prévue : extraction d'un service de "
        "notifications dédié (NestJS + Redis), d'un service de recherche (Elasticsearch "
        "ou Meilisearch), et d'un service de paiement (NestJS + Stripe Connect). "
        "Cette architecture cible est documentée mais non implémentée au MVP pour "
        "éviter l'over-engineering."
    ))

    story.append(PageBreak())

    # ====================================================================
    # CHAPITRE 6 - BASE DE DONNÉES
    # ====================================================================
    story.append(add_heading("Chapitre 6. Conception de la base de données", level=0))
    story.append(hr())

    story.append(add_heading("6.1 Vue d'ensemble du modèle de données", level=1))
    story.append(body(
        "Le modèle de données est organisé en 5 domaines fonctionnels : authentification "
        "et profils, catalogue (magasins, catégories, produits), commandes et paiements, "
        "marketing (promotions, avis, favoris), et opérationnel (créneaux, horaires, "
        "notifications). Le schéma complet comporte 24 tables principales, plus 6 tables "
        "de jonction et 4 tables d'audit. Toutes les tables sont créées avec des UUID "
        "v4 comme clés primaires (sécurité, performance), des timestamps created_at et "
        "updated_at, et des politiques RLS appropriées. Les index sont créés sur les "
        "clés étrangères, les champs de recherche fréquente (slug, email, statut) et "
        "les tris chronologiques."
    ))

    story.append(add_heading("6.2 Schéma ER - diagramme textuel", level=2))
    story.append(code_block(
        "  +-----------+        +-----------+        +-----------+\n"
        "  |  users    |        |  stores   |        | categories|\n"
        "  +-----------+        +-----------+        +-----------+\n"
        "  | id (UUID) |<--+    | id (UUID) |<--+   | id (UUID) |\n"
        "  | email     |   |    | owner_id  |---+   | slug      |\n"
        "  | phone     |   |    | name      |   |   | name_i18n |\n"
        "  | role      |   |    | address   |   |   | parent_id |\n"
        "  | created_at|   |    | lat/lng   |   |   +-----------+\n"
        "  +-----------+   |    | rating    |   |          ^\n"
        "       ^          |    +-----------+   |          |\n"
        "       |          |         ^          |     (products.category_id)\n"
        "       |          |         |          |          |\n"
        "       |          |    +----+----------+----+     |\n"
        "       |          |    |                   |     |\n"
        "       |          |    v                   v     |\n"
        "       |     +----+---+            +-----------+ |\n"
        "       |     | store_  |            | products  | |\n"
        "       |     | hours   |            +-----------+ |\n"
        "       |     +---------+            | id (UUID) | |\n"
        "       |                            | store_id  |-+\n"
        "       |                            | category  |\n"
        "       |                            | name      |\n"
        "       |                            | price     |\n"
        "       |                            | stock     |\n"
        "       |                            | barre     |\n"
        "       |                            +-----------+\n"
        "       |                                  ^\n"
        "       |                                  |\n"
        "       |                                  |\n"
        "       +-------+    +-----------+    +----+--------+\n"
        "             |    |              |    |             |\n"
        "             v    v              v    v             v\n"
        "       +-----------+        +-----------+    +-----------+\n"
        "       | orders    |<------>|order_items|    | favorites |\n"
        "       +-----------+        +-----------+    +-----------+\n"
        "       | id (UUID) |        | order_id  |    | user_id   |\n"
        "       | user_id   |        | product_id|    | product_id|\n"
        "       | store_id  |        | quantity  |    +-----------+\n"
        "       | slot_id   |        | unit_price|\n"
        "       | status    |        +-----------+\n"
        "       | total     |\n"
        "       | payment_  |\n"
        "       |  intent_id|\n"
        "       +-----------+\n"
        "             ^\n"
        "             |\n"
        "       +-----+-----+\n"
        "       | pickup_   |\n"
        "       |  slots    |\n"
        "       +-----------+\n"
        "       | id (UUID) |\n"
        "       | store_id  |\n"
        "       | start_at  |\n"
        "       | end_at    |\n"
        "       | capacity  |\n"
        "       +-----------+\n"
    ))
    story.append(spacer(12))

    story.append(add_heading("6.3 Liste des tables principales", level=1))
    story.append(make_table(
        ["Table", "Rôle", "Lignes estimées (3 ans)"],
        [
            ["users", "Comptes utilisateurs (clients, commerçants, admins)", "150 k"],
            ["stores", "Magasins inscrits et validés", "500"],
            ["store_hours", "Horaires d'ouverture par jour et magasin", "3,5 k"],
            ["categories", "Catégories de produits (hiérarchique)", "120"],
            ["products", "Catalogue produits", "300 k"],
            ["product_translations", "Traductions nom/description par langue", "1,5 M"],
            ["product_photos", "Photos (multiple par produit)", "450 k"],
            ["favorites_products", "Favoris clients", "120 k"],
            ["favorites_stores", "Magasins favoris", "60 k"],
            ["pickup_slots", "Créneaux de retrait disponibles", "150 k/mois"],
            ["orders", "Commandes", "1,2 M"],
            ["order_items", "Lignes de commande", "8 M"],
            ["order_status_history", "Historique des changements de statut", "6 M"],
            ["payments", "Intents et captures Stripe", "1,2 M"],
            ["promotions", "Promotions créées par commerçants", "5 k"],
            ["promotion_usages", "Tracking usage des promotions", "200 k"],
            ["ratings_products", "Avis clients sur produits", "80 k"],
            ["ratings_stores", "Avis clients sur magasins", "40 k"],
            ["notifications", "Log des notifications push envoyées", "5 M"],
            ["subscriptions", "Abonnements commerçants Stripe", "500"],
            ["invoices", "Factures générées", "18 k"],
            ["admin_audit_logs", "Journal d'audit admin", "50 k"],
            ["languages", "Langues supportées avec % traduction", "8"],
            ["feature_flags", "Flags pour rollouts progressifs", "40"],
        ],
        col_ratios=[0.30, 0.50, 0.20]
    ))
    story.append(spacer(14))

    story.append(add_heading("6.4 Exemples de DDL PostgreSQL", level=1))
    story.append(body(
        "Voici un extrait représentatif du schéma SQL. Le schéma complet est versionné "
        "dans le repo et appliqué via migrations Supabase (CLI). Chaque migration est "
        "testée sur un environnement de staging avant production."
    ))

    story.append(add_heading("6.4.1 Table users (comptes)", level=2))
    story.append(code_block(
        "CREATE TABLE public.users (\n"
        "  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n"
        "  email           TEXT UNIQUE NOT NULL,\n"
        "  phone           TEXT UNIQUE,\n"
        "  password_hash   TEXT,  -- NULL si OAuth uniquement\n"
        "  full_name       TEXT,\n"
        "  preferred_language TEXT DEFAULT 'fr',\n"
        "  role            TEXT NOT NULL DEFAULT 'client'\n"
        "                  CHECK (role IN ('client','merchant','admin')),\n"
        "  avatar_url      TEXT,\n"
        "  is_active       BOOLEAN NOT NULL DEFAULT true,\n"
        "  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),\n"
        "  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()\n"
        ");\n"
        "\n"
        "CREATE INDEX idx_users_email    ON public.users(email);\n"
        "CREATE INDEX idx_users_role     ON public.users(role);\n"
        "CREATE INDEX idx_users_created  ON public.users(created_at DESC);\n"
        "\n"
        "-- Row Level Security\n"
        "ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;\n"
        "\n"
        "CREATE POLICY users_self_select\n"
        "  ON public.users FOR SELECT\n"
        "  USING (auth.uid() = id OR role = 'admin');\n"
        "\n"
        "CREATE POLICY users_self_update\n"
        "  ON public.users FOR UPDATE\n"
        "  USING (auth.uid() = id);\n"
    ))

    story.append(add_heading("6.4.2 Table orders (commandes)", level=2))
    story.append(code_block(
        "CREATE TABLE public.orders (\n"
        "  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n"
        "  order_number      TEXT UNIQUE NOT NULL,  -- ex: 'LY-2026-0001234'\n"
        "  user_id           UUID NOT NULL REFERENCES public.users(id),\n"
        "  store_id          UUID NOT NULL REFERENCES public.stores(id),\n"
        "  slot_id           UUID NOT NULL REFERENCES public.pickup_slots(id),\n"
        "  status            TEXT NOT NULL DEFAULT 'pending'\n"
        "                    CHECK (status IN ('pending','accepted','preparing',\n"
        "                                       'ready','delivered','cancelled',\n"
        "                                       'no_show')),\n"
        "  subtotal_cents    INTEGER NOT NULL,\n"
        "  discount_cents    INTEGER NOT NULL DEFAULT 0,\n"
        "  commission_cents  INTEGER NOT NULL DEFAULT 0,\n"
        "  total_cents       INTEGER NOT NULL,\n"
        "  payment_method    TEXT CHECK (payment_method IN\n"
        "                    ('stripe','apple_pay','google_pay','on_place')),\n"
        "  payment_intent_id TEXT,  -- Stripe PI id\n"
        "  payment_status    TEXT NOT NULL DEFAULT 'pending'\n"
        "                    CHECK (payment_status IN\n"
        "                    ('pending','requires_capture','captured','refunded','failed')),\n"
        "  qr_code_secret    TEXT NOT NULL,  -- pour validation retrait\n"
        "  notes_client      TEXT,\n"
        "  notes_merchant    TEXT,\n"
        "  accepted_at       TIMESTAMPTZ,\n"
        "  ready_at          TIMESTAMPTZ,\n"
        "  delivered_at      TIMESTAMPTZ,\n"
        "  cancelled_at      TIMESTAMPTZ,\n"
        "  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),\n"
        "  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()\n"
        ");\n"
        "\n"
        "CREATE INDEX idx_orders_user    ON public.orders(user_id, created_at DESC);\n"
        "CREATE INDEX idx_orders_store   ON public.orders(store_id, created_at DESC);\n"
        "CREATE INDEX idx_orders_status  ON public.orders(status);\n"
        "CREATE INDEX idx_orders_slot    ON public.orders(slot_id);\n"
        "CREATE INDEX idx_orders_number  ON public.orders(order_number);\n"
        "\n"
        "-- Trigger: auto-update updated_at\n"
        "CREATE TRIGGER trg_orders_updated\n"
        "  BEFORE UPDATE ON public.orders\n"
        "  FOR EACH ROW EXECUTE FUNCTION update_updated_at();\n"
        "\n"
        "-- RLS policies\n"
        "ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;\n"
        "\n"
        "CREATE POLICY orders_owner_select\n"
        "  ON public.orders FOR SELECT\n"
        "  USING (auth.uid() = user_id\n"
        "         OR EXISTS (SELECT 1 FROM public.stores s\n"
        "                    WHERE s.id = orders.store_id\n"
        "                      AND s.owner_id = auth.uid())\n"
        "         OR EXISTS (SELECT 1 FROM public.users u\n"
        "                    WHERE u.id = auth.uid() AND u.role = 'admin'));\n"
    ))

    story.append(add_heading("6.4.3 Table pickup_slots (créneaux)", level=2))
    story.append(code_block(
        "CREATE TABLE public.pickup_slots (\n"
        "  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n"
        "  store_id     UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,\n"
        "  start_at     TIMESTAMPTZ NOT NULL,\n"
        "  end_at       TIMESTAMPTZ NOT NULL,\n"
        "  capacity     INTEGER NOT NULL DEFAULT 5,\n"
        "  booked_count INTEGER NOT NULL DEFAULT 0,\n"
        "  is_active    BOOLEAN NOT NULL DEFAULT true,\n"
        "  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),\n"
        "\n"
        "  CONSTRAINT slot_end_after_start CHECK (end_at > start_at),\n"
        "  CONSTRAINT slot_not_overbooked CHECK (booked_count <= capacity)\n"
        ");\n"
        "\n"
        "CREATE INDEX idx_slots_store_time ON public.pickup_slots\n"
        "  (store_id, start_at) WHERE is_active = true;\n"
        "\n"
        "-- Function: auto-generate slots for next 7 days\n"
        "CREATE OR REPLACE FUNCTION generate_weekly_slots(p_store UUID)\n"
        "RETURNS void AS $$\n"
        "DECLARE\n"
        "  d INTERVAL;\n"
        "  h INTEGER;\n"
        "BEGIN\n"
        "  FOR d IN 0..6 LOOP\n"
        "    FOR h IN 10..19 LOOP  -- 10h-20h\n"
        "      INSERT INTO public.pickup_slots (store_id, start_at, end_at, capacity)\n"
        "      VALUES (p_store,\n"
        "              (CURRENT_DATE + d + (h || ' hours')::INTERVAL),\n"
        "              (CURRENT_DATE + d + ((h+1) || ' hours')::INTERVAL),\n"
        "              5)\n"
        "      ON CONFLICT DO NOTHING;\n"
        "    END LOOP;\n"
        "  END LOOP;\n"
        "END;\n"
        "$$ LANGUAGE plpgsql SECURITY DEFINER;\n"
    ))

    story.append(add_heading("6.5 Stratégie d'indexation et de performance", level=1))
    story.append(body(
        "Au-delà des index par clé étrangère automatiquement créés par PostgreSQL, "
        "des index composites sont ajoutés sur les chemins de requête fréquents : "
        "(store_id, status, created_at) pour le tableau de bord commerçant, "
        "(user_id, created_at DESC) pour l'historique client, (slot_id, is_active) "
        "pour la recherche de créneaux disponibles. Les recherches full-text sur les "
        "produits utilisent des colonnes tsvector avec dictionnaires français et "
        "anglais, et des index GIN pour la performance. Les statistiques sont "
        "pré-calculées via des vues matérialisées rafraîchies toutes les heures "
        "(CA journalier, top produits, taux de conversion) afin d'éviter les "
        "requêtes lourdes en temps réel sur le tableau de bord."
    ))

    story.append(PageBreak())

    return story
