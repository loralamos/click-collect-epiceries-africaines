"""Module: Chapitres 10 à 13 - Roadmap, Monétisation, Features avancées, Annexes"""
from reportlab.platypus import Paragraph, Spacer, PageBreak, Table, TableStyle, HRFlowable
from generate_pdf import (
    add_heading, body, body_left, bullet_list, callout, code_block,
    make_table, spacer, hr, styles, ACCENT, ACCENT_2, HEADER_FILL,
    TEXT_PRIMARY, TEXT_MUTED, CARD_BG, BORDER
)


def build_ch10_to_13():
    story = []

    # ====================================================================
    # CHAPITRE 10 - PLAN DE DÉVELOPPEMENT MVP/V1/V2
    # ====================================================================
    story.append(add_heading("Chapitre 10. Plan de développement MVP / V1 / V2", level=0))
    story.append(hr())

    story.append(add_heading("10.1 Vision stratégique du séquencement", level=1))
    story.append(body(
        "Le séquencement en 3 phases répond à une logique de réduction de "
        "risque et de validation par le marché. Le MVP se concentre sur le "
        "parcours critique (catalogue, panier, paiement, Click & Collect) "
        "avec un périmètre géographique limité (Lyon) et un nombre restreint "
        "de commerçants pilotes (10). Cette phase valide l'hypothèse "
        "produit et l'adoption par les commerçants et clients. La V1 étend "
        "géographiquement (3 villes), ajoute les fonctionnalités de "
        "rétention (fidélité, avis, favoris, recommandation) et le "
        "multilingue. La V2 ouvre la voie à la marketplace nationale et "
        "aux fonctionnalités IA / livraison. Chaque phase est livrée avec "
        "un budget défini et une équipe dédiée."
    ))

    story.append(add_heading("10.2 MVP - 3 mois (Lyon pilote)", level=1))
    story.append(body(
        "Le MVP est mené par une équipe réduite de 4 personnes : 1 lead "
        "développeur Flutter, 1 développeur backend/Supabase, 1 designer "
        "UX/UI, 1 product manager / ops. L'objectif est de livrer en "
        "production une application utilisable par 10 commerçants pilotes "
        "recrutés en amont. Le périmètre fonctionnel est strictement "
        "limité au parcours client et commerçant critique."
    ))

    story.append(make_table(
        ["Semaine", "Livrable", "Équipe"],
        [
            ["S1-S2", "Setup monorepo, Supabase project, design system v1, maquettes HD", "Équipe complète"],
            ["S3-S4", "Auth (email + social), modèles DB, RLS policies, routing Flutter", "Dev + Backend"],
            ["S5-S6", "Catalogue commerçant : wizard magasin, import CSV, CRUD produits", "Dev + Backend"],
            ["S7-S8", "App client : accueil, liste magasins, détail, catégories, recherche", "Dev + Designer"],
            ["S9-S10", "Panier, checkout, Stripe, choix créneau, confirmation", "Dev + Backend"],
            ["S11-S12", "Suivi commande, notifications FCM, historique, profil client", "Dev + Backend"],
            ["S13", "Statistiques commerçant basiques, impression PDF, scan QR retrait", "Dev"],
            ["S14-S15", "Tests E2E, beta TestFlight + Play Console, recrutement pilotes", "Équipe complète"],
            ["S16", "Soft launch avec 3 magasins, monitoring, hotfixes", "Équipe complète"],
            ["S17-S18", "Onboarding 7 magasins supplémentaires, itérations UX", "Équipe complète"],
        ],
        col_ratios=[0.15, 0.65, 0.20]
    ))
    story.append(spacer(14))

    story.append(callout(
        "Budget MVP : 85 000 € (salaires 65 k € + services cloud 8 k € + "
        " Stripe/Maps/FCM 4 k € + design assets 3 k € + marketing pilotes "
        " 5 k €). Objectif fin MVP : 10 magasins actifs, 200 clients, "
        " 350 commandes/mois.",
        title="BUDGET MVP"
    ))

    story.append(add_heading("10.3 V1 - 6 mois (extension 3 villes)", level=1))
    story.append(body(
        "La V1 étend le périmètre géographique à Paris et Marseille en plus "
        "de Lyon. L'équipe passe à 6 personnes (ajout d'un développeur "
        "Flutter et d'un growth marketer). Les fonctionnalités ajoutées "
        "ciblent la rétention, l'engagement et l'internationalisation."
    ))

    story.append(make_table(
        ["Trimestre", "Livrables V1", "Ville"],
        [
            ["T4 (mois 4)", "Fidélité (points + paliers), coupons de réduction, parrainage", "Lyon"],
            ["T5 (mois 5)", "Avis produits + magasins, favoris, recommandation 'commander à nouveau'", "Lyon + Paris"],
            ["T6 (mois 6)", "Multilingue (FR/EN/AR), stats avancées commerçant, WhatsApp Business", "Lyon + Paris + Marseille"],
            ["T7 (mois 7)", "Recherche vocale FR, optimisation performance, dark mode", "3 villes"],
            ["T8 (mois 8)", "Scan code-barres client, géofencing notifications promos", "3 villes"],
            ["T9 (mois 9)", "Refonte onboarding commerçant, multi-magasins par commerçant", "3 villes"],
        ],
        col_ratios=[0.15, 0.65, 0.20]
    ))
    story.append(spacer(14))

    story.append(callout(
        "Budget V1 : 180 000 € sur 6 mois. Objectif fin V1 : 60 magasins "
        "actifs (20 par ville), 5 000 clients actifs, 8 000 commandes/mois. "
        "Break-even approché en fin de V1 (mois 9).",
        title="BUDGET V1"
    ))

    story.append(add_heading("10.4 V2 - 12 mois (marketplace nationale)", level=1))
    story.append(body(
        "La V2 vise à transformer la plateforme en marketplace nationale "
        "regroupant les épiceries africaines de toute la France. L'équipe "
        "passe à 12 personnes (ajout de 2 devs backend, 1 data engineer, "
        "1 customer success, 1 sales, 2 city managers). 5 villes "
        "supplémentaires sont ouvertes (Toulouse, Lille, Bordeaux, "
        "Strasbourg, Nice)."
    ))

    story.append(make_table(
        ["Trimestre", "Livrables V2", "Villes"],
        [
            ["T10-T11", "Marketplace multi-magasins (panier multi-magasins impossible, mais recherche transverse)", "3 + Lille + Toulouse"],
            ["T12-T13", "Livraison à domicile (partenariat transporteur), IA recommandation produits", "5 villes"],
            ["T14-T15", "Recherche vocale multilingue (AR, Lingala, Bambara, Wolof), chat client-magasin in-app", "5 villes"],
            ["T16-T17", "Programme de cashback, coupons avancés, marketplace B2B (grossistes)", "5 + Bordeaux + Strasbourg"],
            ["T18-T19", "API publique pour intégrations tierces, white-label pour autres communautés", "7 villes"],
            ["T20-T21", "Optimisations IA pricing, prédictions de rupture, recommandations cross-sell avancées", "8 + Nice"],
        ],
        col_ratios=[0.15, 0.65, 0.20]
    ))
    story.append(spacer(14))

    story.append(callout(
        "Budget V2 : 420 000 € sur 12 mois. Objectif fin V2 : 350 magasins "
        "actifs sur 8 villes, 45 000 commandes/mois, CA annuel 1,8 M €. "
        "Levée de fonds Série A envisageable en fin de V2 (5-8 M €).",
        title="BUDGET V2"
    ))

    story.append(add_heading("10.5 Équipe et organisation", level=1))
    story.append(body(
        "L'équipe évolue de 4 personnes au MVP à 12 personnes en V2. La "
        "structure reste plate le plus longtemps possible (pas de "
        "management intermédiaire avant 15 personnes). Méthodologie agile : "
        "sprints de 2 semaines, daily standup, rétro sprint, demo "
        "bihebdomadaire avec commerçants pilotes. Communication asynchrone "
        "priorisée (Notion + Slack + Loom) pour permettre le travail "
        "hybride et les fuseaux horaires. Recrutement ciblé sur des "
        "profils ayant une affinité avec le marché africain (origine, "
        "expérience antérieure) pour garantir la compréhension fine des "
        "besoins utilisateurs."
    ))

    story.append(make_table(
        ["Rôle", "MVP", "V1", "V2", "Responsabilités"],
        [
            ["CEO / Product Manager", "1", "1", "1", "Vision, roadmap, partnerships"],
            ["Lead Dev Flutter", "1", "1", "1", "Architecture mobile, code review"],
            ["Dev Flutter", "0", "1", "2", "Features client + commerçant"],
            ["Dev Backend / Supabase", "1", "1", "1", "DB, Edge Functions, Stripe"],
            ["Data Engineer", "0", "0", "1", "Analytics, ML recommandation"],
            ["UX/UI Designer", "1", "1", "1", "Maquettes, design system, tests"],
            ["Growth Marketer", "0", "1", "1", "Acquisition, rétention, contenu"],
            ["Customer Success", "0", "0", "1", "Onboarding commerçants, support"],
            ["Sales / BizDev", "0", "0", "1", "Recrutement magasins, partnerships"],
            ["City Managers", "0", "0", "2", "Animation locale 5 villes"],
            ["Total", "4", "6", "12", ""],
        ],
        col_ratios=[0.25, 0.10, 0.10, 0.10, 0.45]
    ))
    story.append(spacer(14))

    story.append(PageBreak())

    # ====================================================================
    # CHAPITRE 11 - STRATÉGIE DE LANCEMENT ET MONÉTISATION
    # ====================================================================
    story.append(add_heading("Chapitre 11. Stratégie de lancement et monétisation", level=0))
    story.append(hr())

    story.append(add_heading("11.1 Modèle de monétisation hybride", level=1))
    story.append(body(
        "Le modèle de monétisation combine abonnement mensuel et commission "
        "par commande. Cette structure hybride présente trois avantages : "
        "elle génère des revenus récurrents prévisibles (abonnement), elle "
        "aligne les intérêts de la plateforme sur le succès des commerçants "
        "(commission), et elle permet l'auto-sélection des commerçants "
        "selon leur volume (les petits magasins paient l'abonnement "
        "minimal, les grands magasins optent pour le palier premium avec "
        "commission réduite). Trois paliers sont proposés."
    ))

    story.append(make_table(
        ["Palier", "Prix mensuel", "Commission", "Fonctionnalités", "Cible"],
        [
            ["Essentiel", "29 €", "8 %", "Catalogue ≤ 200 produits, 1 magasin, stats de base, support email", "Petites épiceries < 30 k€ CA/mois"],
            ["Pro", "49 €", "6 %", "Catalogue illimité, promotions, stats avancées, support phone 5j/7", "Supermarchés 30-80 k€/mois"],
            ["Premium", "99 €", "5 %", "Multi-magasins, API, gestionnaire de compte dédié, formation", "Chaînes ≥ 80 k€/mois"],
        ],
        col_ratios=[0.13, 0.13, 0.10, 0.42, 0.22]
    ))
    story.append(spacer(14))

    story.append(add_heading("11.2 Projection financière 3 ans", level=1))
    story.append(body(
        "Les projections financières sont construites sur des hypothèses "
        "consensuelles de croissance du nombre de magasins et du volume "
        "mensuel de commandes par magasin. Les hypothèses de base sont : "
        "panier moyen 38 €, 4 commandes/mois/magasin en régime établi "
        "(atteint en moyenne 6 mois après onboarding), taux de churn "
        "commerçant 5 %/mois, taux de commission pondéré 6 %. Le tableau "
        "ci-dessous présente le P&L synthétique sur 36 mois."
    ))

    story.append(make_table(
        ["Indicateur", "Année 1", "Année 2", "Année 3"],
        [
            ["Magasins actifs (fin période)", "85", "210", "350"],
            ["Villes couvertes", "3", "5", "8"],
            ["Commandes/mois (moyenne)", "1 800", "12 000", "32 000"],
            ["GMV annuel (k€)", "820", "5 470", "14 590"],
            ["Revenu abonnements (k€)", "32", "98", "210"],
            ["Revenu commissions (k€)", "49", "328", "875"],
            ["Revenu total (k€)", "81", "426", "1 085"],
            ["Coûts variables (k€)", "22", "120", "320"],
            ["Marge brute (k€)", "59", "306", "765"],
            ["Charges équipe (k€)", "260", "540", "720"],
            ["Autres charges (k€)", "85", "120", "165"],
            ["EBITDA (k€)", "-286", "-354", "-120"],
            ["Cash need cumulé (k€)", "320", "540", "580"],
            ["Break-even mois", "—", "—", "Mois 30"],
        ],
        col_ratios=[0.40, 0.20, 0.20, 0.20]
    ))
    story.append(spacer(14))

    story.append(add_heading("11.3 Stratégie de go-to-market Lyon", level=1))
    story.append(body(
        "Le lancement à Lyon suit une stratégie d'activation en 3 temps. "
        "Premier temps (mois 1-2) : recrutement manuel des 10 commerçants "
        "pilotes via démarchage terrain dans les 4 zones cibles "
        "(Guillotière, Villeurbanne, Gerland, Vénissieux). Offre de "
        "bienvenue : 3 mois d'abonnement Essentiel gratuit + setup "
        "catalogue offert + kit communication physique (autocollants "
        "QR code, affiche vitrine). Deuxième temps (mois 3-4) : "
        "activation des clients via campagne Facebook + Instagram ciblée "
        "rayon 5 km autour des magasins pilotes, distribution de flyers "
        "bilingues (FR/AR) dans les associations cultuelles et "
        "communautaires lyonnaises, partenariat avec 5 influenceurs "
        "locaux (food, lifestyle). Troisième temps (mois 5-6) : "
        "programme de parrainage (5 € pour le parrain, 5 € pour le "
        "filleul), événement de lancement avec presse locale et "
        "élus, ouverture des inscriptions commerçants à tous les "
        "magasins africains de Lyon."
    ))

    story.append(add_heading("11.4 Stratégie d'expansion nationale", level=1))
    story.append(body(
        "L'expansion nationale suit une logique de 'hub and spoke' : "
        "chaque nouvelle ville est ouverte avec un city manager dédié "
        "qui reproduit le playbook lyonnais (recrutement commerçants, "
        "activation clients, support local). L'ordre d'ouverture est "
        "déterminé par 3 critères : taille de la communauté africaine "
        "(INSEE), nombre d'épiceries africaines recensées, et densité "
        "de magasins déjà actifs sur les plateformes concurrentes "
        "(Uber Eats, Deliveroo) comme indicateur de maturité digitale. "
        "Séquence retenue : Paris (T6), Marseille (T6), Lille (T10), "
        "Toulouse (T10), Bordeaux (T14), Strasbourg (T14), Nice (T18)."
    ))

    story.append(add_heading("11.5 Partenariats stratégiques", level=1))
    story.append(body(
        "Plusieurs partenariats sont activement recherchés pour accélérer "
        "la croissance et crédibiliser la plateforme. Côté institutionnel : "
        "Bpifrance (programme French Tech Bourse), Région Auvergne-Rhône-Alpes "
        "(aides à la digitalisation des commerces), CCI Lyon Métropole "
        "(programme commerce de proximité). Côté secteur : fédération des "
        "commerces africains de France (à créer ou rejoindre), associations "
        "de la diaspora (grandes associations sénégalaises, ivoiriennes, "
        "maliennes de Lyon). Côté tech : Supabase (programme startup "
        "discount), Stripe (programme Stripe Atlas), Google for Startups "
        "(Black Founders Fund). Côté médias : Le Parisien Afrique, Jeune "
        "Afrique, Africa News (visibilité), influenceurs food africains "
        "(acquisition)."
    ))

    story.append(add_heading("11.6 KPIs de succès et tableau de bord", level=1))
    story.append(make_table(
        ["Catégorie", "KPI", "Cible M6", "Cible M12", "Cible M36"],
        [
            ["Acquisition", "Magasins actifs", "30", "85", "350"],
            ["Acquisition", "Clients inscrits", "1 500", "8 000", "45 000"],
            ["Engagement", "Commandes/mois", "1 200", "5 500", "32 000"],
            ["Engagement", "Panier moyen", "35 €", "37 €", "38 €"],
            ["Engagement", "Commandes/magasin/mois", "40", "65", "92"],
            ["Rétention", "Taux réachat 30j", "25 %", "32 %", "40 %"],
            ["Rétention", "Churn commerçants", "< 8 %", "< 6 %", "< 4 %"],
            ["Satisfaction", "NPS client", "—", "> 35", "> 45"],
            ["Satisfaction", "Rating app store", "—", "> 4,3", "> 4,5"],
            ["Business", "MRR (k€)", "5", "32", "210"],
            ["Business", "Take rate effectif", "—", "6,2 %", "6,5 %"],
            ["Business", "CAC blended", "—", "18 €", "12 €"],
            ["Business", "LTV client (12 mois)", "—", "85 €", "120 €"],
        ],
        col_ratios=[0.18, 0.32, 0.16, 0.16, 0.18]
    ))
    story.append(spacer(14))

    story.append(PageBreak())

    # ====================================================================
    # CHAPITRE 12 - FONCTIONNALITÉS AVANCÉES ET ÉVOLUTIVITÉ
    # ====================================================================
    story.append(add_heading("Chapitre 12. Fonctionnalités avancées et évolutivité", level=0))
    story.append(hr())

    story.append(add_heading("12.1 Vision long terme", level=1))
    story.append(body(
        "L'architecture et le produit sont conçus pour évoluer d'une "
        "solution de Click & Collect locale vers une marketplace "
        "nationale multi-services pour la communauté africaine de France. "
        "Les fonctionnalités avancées décrites dans ce chapitre ne sont "
        "pas incluses dans le MVP ou la V1 mais sont anticipées dans "
        "l'architecture pour permettre leur ajout sans refonte. Chaque "
        "fonctionnalité est évaluée selon 3 critères : valeur ajoutée "
        "utilisateur, complexité technique, et alignement stratégique "
        "avec la vision marketplace."
    ))

    story.append(add_heading("12.2 Livraison à domicile (V2)", level=1))
    story.append(body(
        "La livraison à domicile est la première extension majeure du "
        "modèle Click & Collect. Elle cible les clients éloignés du "
        "magasin ou ceux souhaitant un confort supérieur. Deux modèles "
        "coexistent : livraison par le commerçant lui-même (rayon 3 km, "
        "créneaux fixes, frais 4-6 €) et livraison par transporteur "
        "partenaire (Stuart, Cajoo, Coursier privé) pour les magasins "
        "ne disposant pas de personnel. L'interface client ajoute un "
        "choix 'Livraison' / 'Click & Collect' au checkout, avec "
        "sélection d'adresse (Google Places autocomplete) et créneau "
        "horaire. Côté commerçant, un onglet 'Livraisons' dans le "
        "tableau de bord liste les commandes à livrer avec optimisation "
        "de tournée (algorithme TSP simplifié)."
    ))

    story.append(add_heading("12.3 Programme de fidélité (V1)", level=1))
    story.append(body(
        "Le programme de fidélité est pensé comme un système de points "
        "universel inter-magasins : 1 € dépensé = 1 point, 100 points "
        "= 1 € de réduction. Cette mutualisation crée un effet réseau : "
        "plus le client commande, plus il est fidélisé à la plateforme "
        "plutôt qu'à un magasin spécifique. 4 paliers (Bronze, Argent, "
        "Or, Platine) débloquent des avantages : livraisons offertes, "
        "créneaux prioritaires, accès ventes privées, support VIP. Le "
        "suivi des points est affiché dans le profil client avec barre "
        "de progression vers le prochain palier."
    ))

    story.append(add_heading("12.4 Coupons et cashback (V2)", level=1))
    story.append(body(
        "Le moteur de coupons supporte 4 types : pourcentage (10 % sur "
        "tout ou catégorie), montant fixe (5 € offerts dès 30 €), produit "
        "offert (1 produit acheté = 1 offert), et cashback (3 % du montant "
        "recrédités sur le compte fidélité). Les coupons sont créés par "
        "les commerçants (limités à leur magasin) ou par l'admin "
        "(plateforme entière, marketing). Le cashback est calculé "
        "automatiquement à chaque commande et crédité sous 24 h sur le "
        "compte fidélité client. Les coupons peuvent avoir des règles "
        "d'éligibilité complexes (nouveau client uniquement, minimum "
        "d'achat, catégorie spécifique, période)."
    ))

    story.append(add_heading("12.5 Programme de parrainage (V1)", level=1))
    story.append(body(
        "Le parrainage est un canal d'acquisition low-cost essentiel pour "
        "une communauté où le bouche-à-oreille est roi. Chaque client "
        "reçoit un code unique (PARRAIN-{prénom}{chiffres}) partageable "
        "via WhatsApp, SMS, réseaux sociaux. Le filleul reçoit 5 € de "
        "réduction sur sa première commande, le parrain reçoit 5 € après "
        "validation de la première commande du filleul. Plafond de 50 € "
        "de gains parrainage par an et par client. Suivi en temps réel "
        "des parrainages envoyés / convertis dans le profil."
    ))

    story.append(add_heading("12.6 IA recommandation de produits (V2)", level=1))
    story.append(body(
        "Le moteur de recommandation utilise un modèle hybride combinant "
        "filtrage collaboratif (clients similaires) et filtrage content-based "
        "(catégories similaires, fréquence d'achat). Au MVP, une "
        "recommandation basique 'Produits fréquemment achetés ensemble' "
        "est calculée via requêtes SQL sur l'historique. En V2, un "
        "modèle ML léger (TensorFlow Lite embarqué ou Edge Function "
        "Deno appelant un service Python) propose des recommandations "
        "personnalisées sur l'accueil, le panier et le post-achat "
        "('Vous pourriez aussi aimer'). Le cold-start est géré par "
        "recommandation des produits populaires du magasin."
    ))

    story.append(add_heading("12.7 Recherche vocale multilingue (V2)", level=1))
    story.append(body(
        "La recherche vocale est particulièrement pertinente pour les "
        "utilisateurs ayant des difficultés de lecture ou de saisie, "
        "et pour les produits dont les noms sont longs ou complexes "
        "(ex : 'attiéké', 'ndolé', 'thiéboudienne'). En V1, la "
        "recherche vocale est limitée au français (Google Speech-to-Text "
        "API). En V2, elle est étendue à l'arabe, au lingala, au bambara "
        "et au wolof via entraînement d'un modèle Whisper fine-tuné sur "
        "un corpus de noms de produits africains. La reconnaissance "
        "multilingue est transparente : l'utilisateur parle dans sa "
        "langue, l'app reconnaît automatiquement la langue et cherche "
        "dans le catalogue correspondant."
    ))

    story.append(add_heading("12.8 Chat client-magasin et WhatsApp Business (V1-V2)", level=1))
    story.append(body(
        "La communication client-magasin est essentielle pour gérer les "
        "cas particuliers (substitution produit en rupture, question sur "
        "l'origine, demande spécifique). En V1, un bouton WhatsApp "
        "Business redirige vers la conversation WhatsApp du magasin (deep "
        "link wa.me). En V2, un chat in-app asynchrone est ajouté avec "
        "historique persistant, notifications push, et possibilité pour "
        "le commerçant de répondre via une interface web ou l'app "
        "commerçant. Le chat supporte les messages texte, photos et "
        "voix. Les conversations sont modérées par détection automatique "
        "de spam et de contenu inapproprié."
    ))

    story.append(add_heading("12.9 Multilingue complet (V1-V2)", level=1))
    story.append(body(
        "Le multilingue est un différenciateur fort pour la communauté "
        "africaine. 6 langues sont supportées : français (par défaut), "
        "anglais, arabe, lingala, bambara, wolof. L'interface est "
        "traduite en 6 versions, ainsi que les noms de catégories et "
        "les descriptions produits (les commerçants peuvent saisir "
        "plusieurs traductions). La détection de langue est automatique "
        "au premier lancement (langue du système), avec bascule manuelle "
        "dans les paramètres. Les notifications push sont envoyées dans "
        "la langue préférée de l'utilisateur. Le support RTL (right-to-left) "
        "est implémenté pour l'arabe."
    ))

    story.append(add_heading("12.10 Multi-magasins par commerçant (V2)", level=1))
    story.append(body(
        "Certains commerçants possèdent plusieurs magasins (chaînes "
        "locales, gestion familiale). La V2 permet de gérer plusieurs "
        "magasins sous un compte commerçant unique, avec bascule rapide "
        "entre magasins dans l'app (sélecteur en haut du tableau de bord). "
        "Chaque magasin conserve son propre catalogue, ses horaires, ses "
        "promotions, ses statistiques. Une vue consolidée 'Tous mes "
        "magasins' agrège les KPIs. Cette fonctionnalité ouvre la porte "
        "aux chaînes nationales et aux franchiseurs."
    ))

    story.append(add_heading("12.11 Marketplace nationale (V2)", level=1))
    story.append(body(
        "L'évolution finale vers marketplace nationale transforme la "
        "plateforme : un client peut commander des produits de plusieurs "
        "magasins en une seule session (panier groupé), avec retrait "
        "multipoint ou livraison optimisée. La recherche devient "
        "transverse : 'chercher attiéké à Lyon' renvoie tous les magasins "
        "lyonnais proposant ce produit, triés par distance et prix. Les "
        "fonctionnalités sociales sont renforcées : suivi d'autres "
        "clients, listes de souhaits partagées, recommandations "
        "d'influenceurs. La marketplace prend une commission transactionnelle "
        "de 5-8 % sur chaque commande, indépendamment du palier "
        "d'abonnement."
    ))

    story.append(add_heading("12.12 Évolutions techniques futures", level=1))
    story.append(body(
        "Au-delà des features produit, plusieurs évolutions techniques "
        "sont anticipées. Migration vers micro-services si le volume "
        "dépasse 100 k commandes/mois (extraction des services notifications, "
        "recherche, paiements). Mise en place d'un data warehouse "
        "(BigQuery ou Postgres + dbt) pour l'analytique avancée et le "
        "ML. Déploiement multi-région Supabase pour réduire la latence "
        "(Europe + Afrique si expansion prévue). API publique documentée "
        "(OpenAPI) pour permettre à des partenaires tierces (applications "
        "de recettes africaines, guides culinaires) d'intégrer le "
        "catalogue. Programme white-label pour réutiliser la plateforme "
        "avec d'autres communautés (maghrébine, antillaise, asiatique)."
    ))

    story.append(PageBreak())

    # ====================================================================
    # CHAPITRE 13 - ANNEXES
    # ====================================================================
    story.append(add_heading("Chapitre 13. Annexes", level=0))
    story.append(hr())

    story.append(add_heading("13.1 Glossaire technique", level=1))
    story.append(make_table(
        ["Terme", "Définition"],
        [
            ["Click & Collect", "Modèle de vente où le client commande en ligne et vient retirer son produit en magasin"],
            ["CRUD", "Create, Read, Update, Delete - opérations de base sur une entité de données"],
            ["Edge Function", "Fonction serverless exécutée en bord de réseau (Supabase Deno Deploy)"],
            ["FCM", "Firebase Cloud Messaging - service Google de notifications push"],
            ["GMV", "Gross Merchandise Value - volume total de transactions"],
            ["JWT", "JSON Web Token - standard d'authentification stateless"],
            ["MRR", "Monthly Recurring Revenue - revenu récurrent mensuel"],
            ["MVP", "Minimum Viable Product - produit minimum viable"],
            ["OAuth", "Standard d'autorisation pour connexion sociale"],
            ["RLS", "Row-Level Security - sécurité PostgreSQL au niveau ligne"],
            ["RPC", "Remote Procedure Call - appel de fonction distante"],
            ["Stripe Connect", "Solution Stripe pour marketplaces (split paiements)"],
            ["Supabase", "Backend-as-a-service open-source basé sur PostgreSQL"],
            ["TSP", "Traveling Salesman Problem - optimisation de tournée"],
            ["WCAG", "Web Content Accessibility Guidelines - standards d'accessibilité"],
        ],
        col_ratios=[0.20, 0.80]
    ))
    story.append(spacer(14))

    story.append(add_heading("13.2 Ressources et documentation", level=1))
    story.append(bullet_list([
        "<b>Flutter</b> : flutter.dev, package pub.dev, channel YouTube Flutter Dev",
        "<b>Supabase</b> : supabase.com/docs, GitHub supabase/supabase",
        "<b>Stripe Connect</b> : stripe.com/connect, docs.stripe.com/connect",
        "<b>Firebase Cloud Messaging</b> : firebase.google.com/docs/cloud-messaging",
        "<b>Google Maps Platform</b> : developers.google.com/maps",
        "<b>Material Design 3</b> : m3.material.io",
        "<b>WCAG 2.1</b> : w3.org/TR/WCAG21",
        "<b>RGPD</b> : cnil.fr/rgpd",
    ]))

    story.append(add_heading("13.3 Prochaines étapes recommandées", level=1))
    story.append(body(
        "Pour lancer concrètement ce projet, 6 étapes sont recommandées "
        "dans les 60 prochains jours. Premièrement, valider le concept "
        "auprès de 15 à 20 commerçants lyonnais via entretiens semi-directifs "
        "(45 min chacun) pour confirmer les hypothèses de valeur et "
        "identifier les résistances. Deuxièmement, constituer un comité "
        "de pilotes (10 commerçants prêts à s'engager dès le MVP) avec "
        "signature d'un LOI. Troisièmement, finaliser la levée du seed "
        "(200 k €) auprès d'investisseurs affinitaires (business angels "
        "diaspora, fonds thématiques). Quatrièmement, recruter le lead "
        "développeur Flutter et le développeur backend (priorité absolue). "
        "Cinquièmement, démarrer la conception Figma des maquettes "
        "haute fidélité en parallèle du setup technique. Sixièmement, "
        "réserver les comptes Supabase, Stripe Connect, Firebase, Google "
        "Maps et configurer les environnements dev / staging / prod."
    ))

    story.append(add_heading("13.4 Contacts et équipe projet", level=1))
    story.append(body(
        "Le projet est porté par une équipe fondatrice pluridisciplinaire "
        "avec une forte affinité avec le marché cible. Le CEO / Product "
        "Manager dispose de 8 ans d'expérience en produit digital et "
        "d'un réseau actif dans la communauté africaine lyonnaise. Le "
        "lead développeur Flutter a déjà publié 3 apps en production "
        "(200k+ téléchargements cumulés). Le designer UX/UI est spécialisé "
        "dans les interfaces mobiles accessibles et multilingues. Un "
        "comité stratégique de 5 personnalités (commerçants lyonnais, "
        "investisseurs, experts diaspora) accompagne l'équipe pour "
        "garantir l'ancrage terrain et la crédibilité du projet."
    ))

    story.append(add_heading("13.5 Remerciements", level=1))
    story.append(body(
        "Cette documentation a été élaborée en synthétisant les meilleures "
        "pratiques du marché français du Click & Collect, les retours "
        "d'expérience des commerçants africains lyonnais rencontrés en "
        "phase de pré-étude, et les standards technologiques actuels "
        "(Flutter, Supabase, Stripe Connect). Elle vise à servir de "
        "référence exécutable pour le lancement opérationnel du projet, "
        "et sera mise à jour à chaque jalon majeur (fin MVP, fin V1, "
        "fin V2) pour refléter la réalité du terrain et les apprentissages."
    ))

    return story
