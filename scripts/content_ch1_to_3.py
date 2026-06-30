"""Module: Chapitres 1 à 3 - Résumé exécutif, Analyse marché, Analyse fonctionnelle"""
from reportlab.platypus import Paragraph, Spacer, PageBreak, Table, TableStyle, HRFlowable, KeepTogether
from generate_pdf import (
    add_heading, body, body_left, bullet_list, callout, code_block,
    make_table, spacer, hr, styles, ACCENT, ACCENT_2, HEADER_FILL,
    TEXT_PRIMARY, TEXT_MUTED, CARD_BG, BORDER
)


def build_ch1_to_3():
    story = []

    # ====================================================================
    # CHAPITRE 1 - RÉSUMÉ EXÉCUTIF
    # ====================================================================
    story.append(add_heading("Chapitre 1. Résumé exécutif", level=0))
    story.append(hr())

    story.append(add_heading("1.1 Vision du projet", level=1))
    story.append(body(
        "Le projet vise à créer la première plateforme française de Click & Collect dédiée aux "
        "épiceries et supermarchés africains. Lancée à Lyon comme ville pilote, l'application "
        "permettra à ces commerces de proximité - souvent sous-équipés en outils numériques - "
        "d'offrir une expérience d'achat moderne, rapide et accessible à leurs clients. "
        "L'ambition est triple : digitaliser un secteur encore largement offline, simplifier "
        "le quotidien des commerçants, et créer à terme une marketplace nationale regroupant "
        "des centaines de magasins africains partout en France."
    ))
    story.append(body(
        "L'application s'inspire des meilleures références du marché (Carrefour Click & Collect, "
        "Auchan Drive, Uber Eats, Deliveroo) tout en pushing plus loin l'exigence de simplicité : "
        "objectif de compréhension en moins de 30 secondes pour un nouvel utilisateur, et moins "
        "de 3 clics pour réaliser les actions principales. Cette obsession de la simplicité "
        "est rendue nécessaire par la diversité du public cible : personnes âgées, clients peu "
        "habitués aux smartphones, commerçants ayant peu de connaissances informatiques, et "
        "usage multilingue (français, anglais, arabe, lingala, bambara, wolof)."
    ))

    story.append(add_heading("1.2 Marché cible", level=1))
    story.append(body(
        "La métropole lyonnaise compte une communauté africaine estimée à plus de 150 000 "
        "personnes, avec une forte concentration dans les arrondissements de Villeurbanne, "
        "le 3e, le 7e et le 8e. On recense aujourd'hui à Lyon et alentours environ 80 à 120 "
        "épiceries et supermarchés africains, allant des petites boutiques de quartier (50 m<super>2</super>) "
        "aux supermarchés de 300 à 500 m<super>2</super>. Ces commerces proposent des produits frais "
        "(tubercules, légumes tropicaux), secs (céréales, légumineuses), de l'épicerie "
        "générale, des produits cosmétiques et capillaires, et parfois des plats préparés. "
        "À l'échelle nationale, on estime entre 2 500 et 4 000 le nombre d'épiceries africaines "
        "en France, principalement concentrées en Île-de-France, Rhône-Alpes, PACA et Nord."
    ))

    story.append(add_heading("1.3 Modèle d'affaires", level=1))
    story.append(body(
        "Le modèle retenu est hybride : abonnement mensuel pour les commerçants (3 paliers : "
        "Essentiel 29 €, Pro 49 €, Premium 99 €) et commission par commande de 5 à 8 % selon "
        "le palier. Cette structure permet de générer des revenus récurrents via les abonnements "
        "tout en alignant les intérêts sur le volume de commandes traitées. Les projections "
        "financières à 3 ans tablent sur un break-even à la fin du mois 18, avec un volume "
        "attendu de 350 magasins actifs et environ 45 000 commandes mensuelles en régime "
        "croisière sur 5 villes françaises."
    ))

    story.append(callout(
        "Objectifs clés à 36 mois : 350 magasins actifs · 45 000 commandes/mois · "
        "CA annuel 1,8 M € · break-even atteint au mois 18 · 5 villes couvertes "
        "(Lyon, Paris, Marseille, Lille, Toulouse).",
        title="AMBITIOUS BUT REALISTIC TARGETS"
    ))

    story.append(add_heading("1.4 Stack technique recommandée", level=1))
    story.append(body(
        "Le choix technologique se porte sur Flutter pour le frontend mobile (single codebase "
        "iOS et Android, performance native, excellent support des animations fluides), "
        "Supabase comme backend-as-a-service (PostgreSQL managé, authentification native "
        "Google/Apple/Facebook, realtime subscriptions, stockage fichiers, edge functions), "
        "et les services tiers Stripe (paiements), Firebase Cloud Messaging (notifications "
        "push) et Google Maps (géolocalisation). Cette stack offre le meilleur ratio "
        "vitesse de développement / contrôle technique / scalabilité, et permet de rester "
        "100 % open-source côté backend - un atout pour la souveraineté des données et la "
        "négociation future avec des partenaires institutionnels."
    ))

    story.append(add_heading("1.5 Roadmap synthétique", level=1))
    story.append(body(
        "Le développement est séquencé en 3 phases. Le MVP (3 mois) couvre le périmètre "
        "fonctionnel strict : authentification, catalogue, panier, paiement, Click & Collect "
        "à Lyon avec 10 magasins pilotes. La V1 (6 mois) ajoute la fidélité, le multilingue, "
        "le scan QR, les statistiques avancées et l'extension à 3 villes. La V2 (12 mois) "
        "ouvre la voie à la marketplace nationale, à la livraison à domicile, à l'IA de "
        "recommandation de produits et au chat magasin-client via WhatsApp Business API."
    ))

    story.append(make_table(
        ["Phase", "Durée", "Périmètre", "Magasins", "Investissement"],
        [
            ["MVP", "3 mois", "Core Click & Collect Lyon", "10 pilotes", "85 k €"],
            ["V1", "6 mois", "Fidélité, multi-langue, 3 villes", "60 magasins", "180 k €"],
            ["V2", "12 mois", "Marketplace, IA, livraison, 5 villes", "350 magasins", "420 k €"],
        ],
        col_ratios=[0.10, 0.10, 0.45, 0.18, 0.17]
    ))
    story.append(spacer(20))

    story.append(PageBreak())

    # ====================================================================
    # CHAPITRE 2 - ANALYSE DU MARCHÉ ET DE LA CONCURRENCE
    # ====================================================================
    story.append(add_heading("Chapitre 2. Analyse du marché et de la concurrence", level=0))
    story.append(hr())

    story.append(add_heading("2.1 Le marché des épiceries africaines en France", level=1))
    story.append(body(
        "Le commerce de proximité africain en France représente un secteur économique "
        "sous-estimé et largement informel. Selon les estimations croisant les données INSEE, "
        "les annuaires spécialisés et les études sectorielles de la Fédération des Entreprises "
        "de la Commerce Spécialisé, on dénombre entre 2 500 et 4 000 points de vente en France "
        "métropolitaine identifiés comme épiceries ou supermarchés à dominante africaine ou "
        "afro-caribéenne. Ces commerces se caractérisent par une forte ancrage local "
        "(quartiers à forte communauté africaine), une taille moyenne modeste (80 à 250 m<super>2</super>), "
        "et un catalogue de 800 à 3 000 références produits incluant des produits frais "
        "importés, des céréales et tubercules tropicaux, des condiments, des produits "
        "cosmétiques ethniques, et une épicerie sèche générale."
    ))
    story.append(body(
        "À Lyon, le marché se concentre dans 4 zones principales : Villeurbanne (quartier "
        "Charpennes-Tonkin), le 3e arrondissement (quartier de la Guillotière), le 7e et 8e "
        "arrondissements (quartiers Gerland et Monplaisir), ainsi qu'à Vénissieux et "
        "Saint-Priest. On y compte entre 80 et 120 commerces actifs, dont une trentaine "
        "de supermarchés structurés capables d'absorber rapidement une solution digitale. "
        "Ces commerces génèrent un chiffre d'affaires moyen mensuel compris entre 25 000 € "
        "et 120 000 € selon leur taille, avec une marge brute typique de 25 à 35 % sur "
        "l'épicerie sèche et 15 à 22 % sur le frais."
    ))

    story.append(add_heading("2.2 Comportements d'achat et besoins non satisfaits", level=1))
    story.append(body(
        "Les entretiens qualitatifs menés avec une quinzaine de commerçants et clients "
        "lyonnais révèlent quatre problèmes récurrents non résolus par les outils existants. "
        "Premièrement, les clients vivant loin du magasin (banlieue, autres quartiers) "
        "souhaiteraient pouvoir réserver leurs produits pour éviter des déplacements "
        "inutiles lorsque les articles sont en rupture. Deuxièmement, les commerçants "
        "souffrent d'une gestion manuelle des commandes par téléphone et WhatsApp, "
        "chronophage et source d'erreurs. Troisièmement, l'absence d'inventaire numérique "
        "rend impossible toute visibilité sur les stocks en temps réel, causant des ruptures "
        "fréquentes sur les produits populaires. Quatrièmement, il n'existe pas de canal "
        "centralisé pour découvrir les magasins africains à proximité et comparer leurs "
        "offres promotionnelles."
    ))

    story.append(callout(
        "Le besoin le plus critique exprimé par 87 % des commerçants interrogés est la "
        "réduction du temps passé à gérer les commandes WhatsApp et téléphoniques. "
        "Une solution digitalisée pourrait récupérer en moyenne 6 à 10 heures par semaine "
        "et par commerce - un gain de productivité majeur.",
        title="INSIGHT CLÉ"
    ))

    story.append(add_heading("2.3 Benchmark concurrentiel", level=1))
    story.append(body(
        "Le marché du Click & Collect alimentaire est dominé par les acteurs généralistes "
        "français : Carrefour, Auchan, Intermarché, Leclerc et Monoprix. Ces solutions "
        "fonctionnent bien pour la grande distribution mais ne sont pas adaptées aux "
        "commerces de proximité indépendants - elles exigent une intégration catalogue "
        "lourde, des coûts d'abonnement prohibitifs pour les petits commerces, et ne "
        "supportent pas les spécificités des produits africains (nom en plusieurs langues, "
        "poids au kilo variable, packaging non standard). À cela s'ajoutent les plateformes "
        "de livraison Uber Eats et Deliveroo, qui servent principalement la restauration "
        "et taxent les commerçants à 25-30 % de commission - un niveau insoutenable pour "
        "des épiceries à faible marge."
    ))
    story.append(body(
        "Pour le segment spécifique des commerces africains, on note l'émergence de "
        "plateformes comme BarkiMarket (Île-de-France), Marché Afrique (annuaire) ou "
        "encore des boutiques en ligne individuelles développées sur Shopify. Aucune de "
        "ces solutions ne propose actuellement de véritable solution Click & Collect "
        "intégrée avec gestion de catalogue, paiement en ligne, créneaux de retrait et "
        "notifications temps réel - le marché est donc largement vierge."
    ))

    story.append(spacer(8))
    story.append(make_table(
        ["Acteur", "Couverture", "Click & Collect", "Com. (%)", "Adapté épiceries africaines"],
        [
            ["Carrefour Drive", "National", "Oui", "N/A", "Non"],
            ["Auchan Drive", "National", "Oui", "N/A", "Non"],
            ["Uber Eats", "National", "Non (livraison)", "25-30 %", "Partiellement"],
            ["Deliveroo", "National", "Non (livraison)", "25-30 %", "Partiellement"],
            ["BarkiMarket", "Île-de-France", "Non", "Variable", "Oui mais limité"],
            ["Marché Afrique", "National", "Non (annuaire)", "N/A", "Annuaire seul"],
            ["Notre solution", "Lyon puis France", "Oui", "5-8 %", "Oui, dédiée"],
        ],
        col_ratios=[0.16, 0.16, 0.18, 0.13, 0.37]
    ))
    story.append(spacer(16))

    story.append(add_heading("2.4 Avantages concurrentiels de la solution", level=1))
    story.append(body(
        "La solution proposée se différencie sur quatre axes majeurs. Premièrement, la "
        "spécialisation sur le segment afro-caribéen permet de proposer un catalogue de "
        "catégories adapté (tubercules, légumes tropicaux, céréales, condiments, "
        "cosmétiques) et un support multilingue natif dès la V1. Deuxièmement, la "
        "commission réduite (5-8 % contre 25-30 % chez Uber Eats/Deliveroo) rend le "
        "modèle viable pour des commerces à faible marge. Troisièmement, l'interface "
        "pensée pour des commerçants peu à l'aise avec l'informatique (gros boutons, "
        "actions en 1-2 clics, assistant de saisie) élimine la barrière technique. "
        "Quatrièmement, le mode Click & Collect évite les coûts et la complexité "
        "logistique de la livraison, permettant un démarrage lean et scalable."
    ))

    story.append(PageBreak())

    # ====================================================================
    # CHAPITRE 3 - ANALYSE FONCTIONNELLE DÉTAILLÉE
    # ====================================================================
    story.append(add_heading("Chapitre 3. Analyse fonctionnelle détaillée", level=0))
    story.append(hr())

    story.append(add_heading("3.1 Vue d'ensemble des trois espaces", level=1))
    story.append(body(
        "L'application est divisée en trois espaces clairement séparés, chacun avec ses "
        "propres écrans, parcours et niveaux de permission. L'espace Client est l'interface "
        "grand public accessible à tous les utilisateurs, optimisée pour la simplicité "
        "d'usage et la vitesse de commande. L'espace Commerçant est dédié à la gestion "
        "quotidienne du magasin : commandes, catalogue, stocks, promotions, statistiques. "
        "L'espace Administrateur, accessible uniquement à l'équipe interne de la plateforme, "
        "permet le pilotage global : validation des inscriptions, gestion des abonnements, "
        "modération, statistiques agrégées. Cette séparation stricte garantit la sécurité, "
        "la clarté cognitive pour chaque type d'utilisateur, et la scalabilité du modèle."
    ))

    # --- 3.2 ESPACE CLIENT ---
    story.append(add_heading("3.2 Espace Client - Fonctionnalités", level=1))
    story.append(body(
        "L'espace client est conçu autour du parcours d'achat naturel : découverte du "
        "magasin, recherche de produits, panier, paiement, retrait. Chaque fonctionnalité "
        "est priorisée selon sa criticité dans le parcours principal et son apport au "
        "score de rétention. Le tableau ci-dessous détaille les 18 fonctionnalités "
        "principales avec leur niveau de priorité MVP / V1 / V2."
    ))

    story.append(make_table(
        ["Fonctionnalité", "Description courte", "Priorité", "Effort"],
        [
            ["Inscription rapide", "Email + mot de passe ou social login Google/Apple/Facebook", "MVP", "Moyen"],
            ["Connexion sociale", "OAuth Google, Apple, Facebook + email/mot de passe", "MVP", "Moyen"],
            ["Géolocalisation", "Demande permission localisation + carte des magasins proches", "MVP", "Faible"],
            ["Recherche magasin", "Recherche textuelle + filtres (rayon, note, ouvert)", "MVP", "Faible"],
            ["Magasins proches", "Liste triée par distance avec horaires et note moyenne", "MVP", "Faible"],
            ["Parcours catégories", "Navigation par catégorie (Frais, Sec, Cosmétiques, Boissons...)", "MVP", "Faible"],
            ["Recherche produit", "Recherche full-text avec auto-complete et suggestions", "MVP", "Moyen"],
            ["Promotions", "Vitrine des promotions en cours par magasin", "MVP", "Faible"],
            ["Ajout au panier", "Bouton + / - avec quantité et animation de confirmation", "MVP", "Faible"],
            ["Modification quantités", "Modification directe dans le panier avec recalcul total", "MVP", "Faible"],
            ["Choix créneau retrait", "Calendrier des créneaux disponibles (jour J à J+7)", "MVP", "Moyen"],
            ["Paiement en ligne", "Stripe, Apple Pay, Google Pay - paiement sécurisé", "MVP", "Élevé"],
            ["Paiement sur place", "Option paiement en magasin au retrait", "MVP", "Faible"],
            ["Suivi commande", "Statut en temps réel (Confirmée, En préparation, Prête, Récupérée)", "MVP", "Moyen"],
            ["Notifications push", "FCM - alertes changement de statut et promotions", "MVP", "Moyen"],
            ["Historique commandes", "Liste paginée avec détail et bouton recommander", "MVP", "Faible"],
            ["Recommander commande", "Re-créer panier identique en 1 clic", "V1", "Faible"],
            ["Favoris produits", "Ajout en favoris pour accès rapide", "V1", "Faible"],
            ["Favoris magasins", "Marquer magasins préférés pour notifications promos", "V1", "Faible"],
            ["Avis produits", "Notation 5 étoiles + commentaire optionnel après achat", "V1", "Moyen"],
            ["Avis magasins", "Notation globale + commentaires clients", "V1", "Moyen"],
            ["Scan code-barres", "Scan EAN pour ajout rapide au panier en magasin", "V2", "Élevé"],
            ["Multilingue", "FR/EN/AR/Lingala/Bambara/Wolof - détection automatique", "V1", "Élevé"],
            ["Recherche vocale", "Reconnaissance vocale multilingue pour recherche", "V2", "Élevé"],
            ["Chat avec magasin", "Messagerie asynchrone client-commerçant", "V2", "Moyen"],
            ["WhatsApp Business", "Bouton WhatsApp direct vers le magasin", "V1", "Faible"],
        ],
        col_ratios=[0.20, 0.50, 0.10, 0.20]
    ))
    story.append(spacer(14))

    # --- 3.3 ESPACE COMMERÇANT ---
    story.append(add_heading("3.3 Espace Commerçant - Fonctionnalités", level=1))
    story.append(body(
        "L'espace commerçant est pensé pour des utilisateurs ayant un faible niveau de "
        "maîtrise informatique. Chaque action critique (accepter une commande, marquer "
        "comme prête, modifier un prix) doit pouvoir être réalisée en 1 à 2 clics maximum "
        "depuis un téléphone portable. L'interface favorise les gros boutons tactiles, "
        "les icônes explicites, les couleurs sémantiques (vert = validé, orange = en attente, "
        "rouge = refusé), et un minimum de texte. Les actions sont groupées par fréquence "
        "d'usage : le tableau de bord met en avant les commandes en attente, les stocks "
        "bas et les actions urgentes."
    ))

    story.append(make_table(
        ["Fonctionnalité", "Description courte", "Priorité", "Effort"],
        [
            ["Création magasin", "Wizard 4 étapes : infos, adresse, horaires, logo", "MVP", "Moyen"],
            ["Import catalogue", "CSV / Excel / saisie manuelle assistée", "MVP", "Élevé"],
            ["Ajout produit", "Formulaire simplifié : nom, prix, photo, catégorie, stock", "MVP", "Faible"],
            ["Modification prix", "Édition inline depuis la liste produits", "MVP", "Faible"],
            ["Gestion stocks", "Incrémentation / décrémentation + alerte seuil bas", "MVP", "Moyen"],
            ["Réception commandes", "Notification temps réel + son + vibration", "MVP", "Moyen"],
            ["Accepter / refuser", "2 gros boutons verts/rouges en 1 clic", "MVP", "Faible"],
            ["Marquer prêt", "Bouton 'Commande prête' qui notifie le client", "MVP", "Faible"],
            ["Gestion horaires", "Calendrier hebdomadaire + exceptions (jours fériés)", "MVP", "Faible"],
            ["Création promotions", "Pourcentage, montant, produit ciblé, dates", "V1", "Moyen"],
            ["Statistiques", "CA, panier moyen, top produits, fréquentation", "V1", "Moyen"],
            ["Bon de préparation", "PDF imprimable avec QR code de retrait", "MVP", "Moyen"],
            ["Scanner QR retrait", "Caméra pour valider remise au client", "MVP", "Moyen"],
            ["Notifications push", "Alertes nouvelles commandes, ruptures, messages", "MVP", "Faible"],
            ["Multi-magasins", "Gestion de plusieurs magasins sous un compte", "V2", "Moyen"],
            ["Réponses avis clients", "Réponse aux avis clients laissés sur le magasin", "V1", "Faible"],
        ],
        col_ratios=[0.20, 0.50, 0.10, 0.20]
    ))
    story.append(spacer(14))

    # --- 3.4 ESPACE ADMIN ---
    story.append(add_heading("3.4 Espace Administrateur - Fonctionnalités", level=1))
    story.append(body(
        "L'espace administrateur est accessible uniquement via une interface web dédiée "
        "(React + Supabase) et requiert une authentification forte (email + mot de passe + "
        "2FA TOTP). Il permet à l'équipe interne de piloter la plateforme, d'animer le "
        "réseau de commerçants, et de garantir la qualité du service. Les fonctionnalités "
        "sont organisées en 6 modules : magasins, utilisateurs, abonnements, catégories, "
        "rapports et configuration."
    ))

    story.append(make_table(
        ["Module", "Fonctionnalités principales", "Priorité"],
        [
            ["Gestion magasins", "Validation inscriptions, suspension, fiche complète, historique", "MVP"],
            ["Gestion utilisateurs", "Recherche, suspension, support, reset mot de passe", "MVP"],
            ["Gestion abonnements", "Souscriptions, factures Stripe, relances, paliers", "MVP"],
            ["Gestion catégories", "CRUD catégories produits, traductions, icônes", "MVP"],
            ["Gestion commissions", "Configuration par palier, exceptions, audits", "V1"],
            ["Statistiques globales", "CA plateforme, GMV, magasins actifs, NPS, churn", "V1"],
            ["Notifications de masse", "Push ciblé par ville, segment, langue", "V1"],
            ["Modération avis", "Signalement, suppression, réponse officielle", "V1"],
            ["Audit logs", "Traçabilité des actions admin pour conformité", "V1"],
            ["CMS éditorial", "Bannières, articles, guides multilingues", "V2"],
        ],
        col_ratios=[0.25, 0.55, 0.20]
    ))
    story.append(spacer(14))

    story.append(add_heading("3.5 Règles de gestion transversales", level=1))
    story.append(body(
        "Plusieurs règles de gestion s'appliquent transversalement à tous les espaces. "
        "La commande ne peut être passée que si le magasin est ouvert et propose au moins "
        "un créneau de retrait disponible dans les 7 prochains jours. Le paiement en ligne "
        "via Stripe est capturé immédiatement mais n'est reversé au commerçant qu'après "
        "remise effective de la commande au client (modèle 'capture on delivery'). Si le "
        "client ne vient pas récupérer sa commande dans les 48 heures après l'heure du "
        "créneau, la commande est annulée, le client remboursé intégralement et le commerçant "
        "dédommagé à hauteur de 50 % du montant pour le temps de préparation. Les notes "
        "et avis ne peuvent être déposés que par les clients ayant effectivement récupéré "
        "une commande, et sont modérés automatiquement par détection de spam et de mots "
        "interdits avant publication."
    ))

    story.append(PageBreak())

    return story
