"""Module: Chapitres 7 à 9 - Design System, Maquettes écrans, Spécifications techniques"""
from reportlab.platypus import Paragraph, Spacer, PageBreak, Table, TableStyle, HRFlowable
from generate_pdf import (
    add_heading, body, body_left, bullet_list, callout, code_block,
    make_table, spacer, hr, styles, ACCENT, ACCENT_2, HEADER_FILL,
    TEXT_PRIMARY, TEXT_MUTED, CARD_BG, BORDER
)


def build_ch7_to_9():
    story = []

    # ====================================================================
    # CHAPITRE 7 - DESIGN SYSTEM
    # ====================================================================
    story.append(add_heading("Chapitre 7. Design System", level=0))
    story.append(hr())

    story.append(add_heading("7.1 Principes directeurs", level=1))
    story.append(body(
        "Le design system est guidé par quatre principes directeurs appliqués "
        "systématiquement à chaque écran et composant. Premier principe : la "
        "simplicité absolue, dans laquelle chaque écran ne présente qu'une action "
        "principale évidente et un maximum de 3 actions secondaires. Deuxième principe : "
        "la lisibilité universelle, avec des tailles minimales de police à 14pt, un "
        "contraste minimum de 4.5:1 (WCAG AA), et un support natif des tailles "
        "d'accessibilité dynamiques du système. Troisième principe : la chaleur "
        "culturelle, traduite par une palette de couleurs terracotta, ocre et vert "
        "savane inspirée des paysages africains, sans tomber dans les clichés "
        "folkloriques. Quatrième principe : la rapidité de perception, avec des "
        "icônes explicites, des couleurs sémantiques cohérentes et des animations "
        "courtes (200-300ms) qui confirment visuellement chaque action."
    ))

    story.append(add_heading("7.2 Palette de couleurs", level=1))
    story.append(body(
        "La palette principale se décline en 5 familles de couleurs chaudes inspirées "
        "des produits et paysages africains, complétées par les couleurs sémantiques "
        "standards. Chaque couleur est déclinée en 9 nuances (50 à 900) pour permettre "
        "des dégradés subtils et des états (hover, pressed, disabled) cohérents."
    ))

    story.append(make_table(
        ["Rôle", "Couleur", "Hex", "Usage"],
        [
            ["Terracotta (primaire)", "Accent principal", "#C65D3F", "Boutons primaires, CTA, liens"],
            ["Ocre (structurel)", "Headers, sections", "#7E7047", "Titres de sections, table headers"],
            ["Vert savane (secondaire)", "Succès, validation", "#4D7C57", "Statuts validés, accents positifs"],
            ["Crème (fond)", "Background page", "#FBF9F5", "Fond de page, surfaces neutres"],
            ["Sable (cartes)", "Cards, surfaces", "#EDE5D4", "Cards produits, magasins, panels"],
            ["Anthracite (texte)", "Texte principal", "#1F1C17", "Corps de texte, titres"],
            ["Gris chaud (muted)", "Texte secondaire", "#7A7261", "Captions, métadonnées"],
            ["Or (highlight)", "Promotions, étoiles", "#B78428", "Badges promo, ratings"],
            ["Corail (erreur)", "Erreurs, refus", "#A8493B", "Boutons refuser, messages d'erreur"],
            ["Bleu lagune (info)", "Info, liens", "#426C96", "Bannières info, tooltips"],
        ],
        col_ratios=[0.25, 0.20, 0.15, 0.40]
    ))
    story.append(spacer(14))

    story.append(callout(
        "Pour garantir l'accessibilité, le contraste minimum entre texte et fond "
        "est de 4.5:1 (ratio WCAG AA). Le terracotta #C65D3F sur fond crème #FBF9F5 "
        "donne un ratio de 5.2:1 - validé pour le texte courant comme pour les "
        "boutons. Pour les petits textes (≤ 14pt), le vert savane doit être utilisé "
        "avec parcimonie car son contraste est plus faible (3.8:1).",
        title="RÈGLE D'ACCESSIBILITÉ"
    ))

    story.append(add_heading("7.3 Typographie", level=1))
    story.append(body(
        "La typographie utilise deux familles complémentaires. Pour le corps de texte "
        "et les titres, la famille Inter est retenue pour sa neutralité, sa lisibilité "
        "à toutes les tailles et son excellent rendu sur écrans mobiles (hinting "
        "spécifique). Pour les titres marketing et les écrans d'accueil, on utilise "
        "Poppins (geometric sans-serif) qui apporte une touche plus chaleureuse et "
        "moderne. Pour les chiffres et les prix, SF Mono / Roboto Mono assurent un "
        "alignement parfait des montants. Le support multilingue est géré par fallback "
        "sur Noto Sans pour les caractères arabes et les langues africaines."
    ))

    story.append(make_table(
        ["Rôle", "Famille", "Taille", "Graisse", "Line-height"],
        [
            ["H1 - Page titre", "Poppins", "28pt", "Bold 700", "1.2"],
            ["H2 - Section", "Inter", "20pt", "Semibold 600", "1.3"],
            ["H3 - Sous-section", "Inter", "16pt", "Semibold 600", "1.4"],
            ["Body - texte courant", "Inter", "15pt", "Regular 400", "1.5"],
            ["Body small", "Inter", "13pt", "Regular 400", "1.5"],
            ["Caption / muted", "Inter", "12pt", "Regular 400", "1.4"],
            ["Bouton", "Inter", "16pt", "Semibold 600", "1.0"],
            ["Prix / montants", "Roboto Mono", "16pt", "Medium 500", "1.2"],
            ["Input formulaire", "Inter", "16pt", "Regular 400", "1.4"],
        ],
        col_ratios=[0.25, 0.20, 0.15, 0.20, 0.20]
    ))
    story.append(spacer(14))

    story.append(add_heading("7.4 Grille et espacement", level=1))
    story.append(body(
        "Le système d'espacement est basé sur une grille de 4pt. Tous les margins et "
        "paddings sont des multiples de 4 (4, 8, 12, 16, 20, 24, 32, 40, 48, 64). "
        "Cette règle garantit une cohérence visuelle parfaite entre tous les écrans "
        "et facilite le travail collaboratif entre designers et développeurs. La "
        "grille de layout mobile utilise une marge latérale de 16pt (20pt sur tablette) "
        "et un gutter de 12pt entre les éléments d'une même ligne. Les boutons "
        "principaux ont une hauteur minimale de 56pt (accessibilité tactile), les "
        "boutons secondaires 48pt. Les cartes produits ont une marge interne de 12pt "
        "et un radius de coin de 12pt pour un rendu moderne et doux."
    ))

    story.append(add_heading("7.5 Composants réutilisables", level=1))
    story.append(body(
        "Le design system définit une bibliothèque de 26 composants réutilisables, "
        "tous documentés dans Figma avec leurs variantes, états (default, hover, "
        "pressed, disabled, error) et règles d'usage. Les principaux composants "
        "sont décrits ci-dessous."
    ))

    story.append(make_table(
        ["Composant", "Variantes", "États", "Usage principal"],
        [
            ["Button", "Primary, Secondary, Ghost, Destructive", "default, pressed, disabled, loading", "Actions principales"],
            ["IconButton", "Standard, Filled, Outlined", "default, pressed", "Actions secondaires icônes"],
            ["ProductCard", "Compact, Detailed, Horizontal", "default, out-of-stock, promo", "Listes de produits"],
            ["StoreCard", "Compact, Detailed", "default, closed", "Liste magasins"],
            ["CategoryChip", "Default, Selected", "default, selected", "Filtres catégories"],
            ["QuantitySelector", "Default, Large", "default, min, max", "Panier, détail produit"],
            ["SearchBar", "Default, WithFilter", "default, focus, filled", "Recherche"],
            ["TextField", "Default, WithIcon, Password", "default, focus, error, disabled", "Formulaires"],
            ["SlotPicker", "Day, Hour", "default, selected, full", "Choix créneau"],
            ["Badge", "Promo, New, Featured, Status", "static", "Highlights produits"],
            ["RatingStars", "Display, Input", "static, editable", "Avis"],
            ["BottomNav", "Client (5 tabs), Merchant (4 tabs)", "active, inactive", "Navigation principale"],
            ["OrderStatusPill", "Pending, Accepted, Preparing, Ready, Done", "static", "Suivi commande"],
            ["NotificationBanner", "Info, Success, Warning, Error", "static, dismissible", "Alertes contextuelles"],
            ["EmptyState", "Default, Actionable", "static", "Listes vides, erreurs"],
            ["SkeletonLoader", "Card, List, Block", "animating", "Loading states"],
            ["Modal/BottomSheet", "Default, Form, Confirmation", "open, closed", "Actions contextuelles"],
            ["Avatar", "Image, Initials, Icon", "default", "Profils, magasins"],
            ["Tag", "Default, Removable", "default", "Filtres actifs"],
            ["ProgressBar", "Linear, Circular", "indeterminate, determinate", "Upload, paiement"],
            ["Carousel", "Products, Categories, Banners", "static, swipeable", "Highlights accueil"],
            ["Stepper", "Horizontal, Vertical", "active, completed, upcoming", "Checkout, onboarding"],
            ["FAB", "Default, Extended", "default, pressed", "Action flottante (panier)"],
            ["Toast", "Success, Error, Info", "appear, dismiss", "Confirmations courtes"],
            ["ListItem", "Single, Two-line, Three-line", "default, selected", "Listes génériques"],
            ["SegmentedControl", "2-tab, 3-tab", "selected", "Bascule mode vue"],
        ],
        col_ratios=[0.20, 0.32, 0.28, 0.20]
    ))
    story.append(spacer(14))

    story.append(add_heading("7.6 Iconographie", level=1))
    story.append(body(
        "Les icônes utilisent la bibliothèque Material Symbols Rounded de Google "
        "(licence Apache 2.0, plus de 2500 icônes disponibles). Cette famille "
        "graphique offre une bonne couverture fonctionnelle, un style cohérent "
        "avec les guidelines Material Design 3, et des variantes de graisse "
        "(weight) et de remplissage (fill) ajustables. Pour les besoins spécifiques "
        "au secteur (panier africain, produits tropicaux), des icônes sur-mesure "
        "seront créées au format SVG et ajoutées à la bibliothèque. La taille "
        "standard des icônes est de 24pt, avec des variantes 20pt pour les éléments "
        "secondaires et 32pt pour les éléments de navigation principale."
    ))

    story.append(PageBreak())

    # ====================================================================
    # CHAPITRE 8 - MAQUETTES ET WIREFRAMES
    # ====================================================================
    story.append(add_heading("Chapitre 8. Maquettes et wireframes des écrans", level=0))
    story.append(hr())

    story.append(add_heading("8.1 Méthodologie de conception", level=1))
    story.append(body(
        "Les maquettes ont été conçues en suivant une méthodologie progressive : "
        "wireframes basse fidélité (carnet + Balsamiq) pour valider les parcours, "
        "puis maquettes moyenne fidélité (Figma avec design system) pour tester "
        "les interactions, et enfin maquettes haute fidélité avec micro-animations "
        "et états complets pour la livraison aux développeurs. Chaque écran est "
        "décliné en 3 tailles (iPhone SE 375pt, iPhone 14 390pt, iPhone 14 Pro Max "
        "430pt) et 2 modes (clair, sombre). Les descriptions ci-dessous synthétisent "
        "le contenu, la structure et les interactions de chaque écran. Les maquettes "
        "complètes sont disponibles dans la librairie Figma partagée."
    ))

    # ============= CLIENT =============
    story.append(add_heading("8.2 Espace Client - 18 écrans", level=1))

    story.append(add_heading("8.2.1 Splash Screen", level=2))
    story.append(body(
        "Écran de démarrage affiché pendant 1,5 seconde maximum au lancement de "
        "l'application. Composition centrée : logo terracotta sur fond crème, "
        "animé en fade-in + léger zoom (scale 0.9 à 1.0). En bas, tagline "
        "'Vos produits africains, à portée de clic' en typographie Poppins 14pt "
        "muted. Aucun bouton, aucune action requise. Transition auto vers Onboarding "
        "(premier lancement) ou Accueil (lancements suivants)."
    ))

    story.append(add_heading("8.2.2 Onboarding (3 slides)", level=2))
    story.append(body(
        "Affiché uniquement au premier lancement. 3 slides en carousel avec "
        "indicateur de progression en bas. Slide 1 : 'Trouvez votre épicerie "
        "africaine préférée' + illustration carte. Slide 2 : 'Commandez en "
        "quelques clics, payez en ligne ou sur place' + illustration panier. "
        "Slide 3 : 'Récupérez votre commande au créneau choisi' + illustration "
        "retrait. Bouton 'Commencer' sur la slide 3. Bouton 'Passer' en haut à "
        "droite pour les utilisateurs pressés."
    ))

    story.append(add_heading("8.2.3 Connexion", level=2))
    story.append(body(
        "Layout centré. Logo en haut, puis 3 boutons de connexion sociale "
        "(Google, Apple, Facebook) côte à côte en largeur pleine, hauteur 56pt "
        "chacun. Séparateur 'OU' au milieu. Formulaire email + mot de passe "
        "avec icônes leading (mail, lock). Lien 'Mot de passe oublié ?' en "
        "dessous. Bouton primaire 'Se connecter' en terracotta, pleine largeur. "
        "Lien en bas 'Pas encore de compte ? S'inscrire'. Couleurs sociales "
        "respectant les guidelines officielles de chaque marque."
    ))

    story.append(add_heading("8.2.4 Inscription", level=2))
    story.append(body(
        "Layout similaire à la connexion. Même 3 boutons sociaux. Formulaire "
        "à 4 champs : nom complet, email, mot de passe, confirmation. Indicateur "
        "de force du mot de passe en temps réel (barre colorée). Checkbox "
        "obligatoire 'J'accepte les CGU et la politique de confidentialité' "
        "avec liens cliquables. Bouton primaire 'Créer mon compte'. Lien "
        "'Déjà inscrit ? Se connecter'. À l'inscription, un email de "
        "vérification est envoyé (SendGrid) et l'utilisateur est redirigé "
        "vers un écran de confirmation."
    ))

    story.append(add_heading("8.2.5 Accueil", level=2))
    story.append(body(
        "Layout scrollable vertical. Header sticky avec logo + localisation "
        "(ville détectée) + icône panier avec badge quantité. Section 1 : "
        "barre de recherche full-width (placeholder 'Que cherchez-vous "
        "aujourd'hui ?'). Section 2 : carousel horizontal des catégories "
        "principales (icônes 64pt + libellé). Section 3 : 'Magasins près "
        "de vous' avec 3 StoreCard horizontales scrollables. Section 4 : "
        "'Promotions du moment' en carousel. Section 5 : 'Vos favoris' "
        "(si connecté). Section 6 : 'Produits populaires' en grille 2 "
        "colonnes. Bottom navigation 5 tabs : Accueil, Magasins, Recherche, "
        "Panier, Profil."
    ))

    story.append(add_heading("8.2.6 Liste des magasins", level=2))
    story.append(body(
        "Header avec titre 'Magasins', barre de recherche, et chip filtres "
        "(Tous, Ouverts maintenant, À proximité, Nouveaux, Note 4+). Tri "
        "par distance / note / popularité. Liste verticale de StoreCard "
        "détaillées : photo de couverture, logo, nom, note moyenne (étoiles), "
        "distance, horaires aujourd'hui, badge 'Ouvert'/'Fermé'. Pull-to-refresh "
        "et infinite scroll. Filtre persistant entre sessions."
    ))

    story.append(add_heading("8.2.7 Détail magasin", level=2))
    story.append(body(
        "Header avec photo de couverture (parallax), logo, nom, note, adresse, "
        "bouton 'Itinéraire' (ouvre Google Maps), bouton favori (cœur). "
        "Onglets : Catalogue, Promotions, Avis, Infos. Onglet Catalogue : "
        "recherche interne + chips catégories + liste/grid produits. Onglet "
        "Promotions : produits en promo avec badge. Onglet Avis : note "
        "globale + distribution + avis clients avec photo. Onglet Infos : "
        "horaires semaine, téléphone, WhatsApp, description, langue(s) parlée(s)."
    ))

    story.append(add_heading("8.2.8 Liste des catégories", level=2))
    story.append(body(
        "Grille 2 colonnes de grandes CategoryCard avec icône 80pt + libellé "
        "centré. Catégories principales : Fruits & Légumes, Tubercules, "
        "Céréales & Légumineuses, Épices & Condiments, Boissons, "
        "Cosmétiques, Viandes & Poissons, Plats préparés. Tap sur une "
        "catégorie ouvre la liste des produits filtrée."
    ))

    story.append(add_heading("8.2.9 Liste des produits", level=2))
    story.append(body(
        "Header avec catégorie courante + nombre de résultats. Barre de "
        "recherche locale + chip filtres (Promo, Bio, Nouveautés). Tri "
        "par pertinence / prix croissant / prix décroissant / popularité. "
        "Grid 2 colonnes de ProductCard : photo carrée, nom, prix, bouton + "
        "(ajout direct au panier), badge promo si applicable. Tap sur la "
        "carte ouvre le détail produit. Bouton panier flottant en bas à "
        "droite avec total animé."
    ))

    story.append(add_heading("8.2.10 Détail produit", level=2))
    story.append(body(
        "Photo plein écran avec carousel si plusieurs photos. Nom, prix "
        "gros (24pt), description, origine, composition. Section 'Ajouter "
        "au panier' avec sélecteur quantité (gros boutons + et -) et bouton "
        "Ajouter primaire. Section avis clients si disponibles. Section "
        "'Produits similaires' en carousel horizontal. Bouton favori (cœur) "
        "en haut à droite."
    ))

    story.append(add_heading("8.2.11 Panier", level=2))
    story.append(body(
        "Header 'Mon panier' avec nombre d'articles. Liste verticale "
        "d'OrderItemCard : photo miniature, nom, prix unitaire, sélecteur "
        "quantité (modifie total en temps réel), bouton supprimer (poubelle). "
        "Résumé en bas : sous-total, remises, frais de service (0,50 €), "
        "total en gros. Bouton primaire 'Valider ma commande' pleine largeur. "
        "Si panier vide, EmptyState avec illustration + bouton 'Découvrir "
        "les magasins'."
    ))

    story.append(add_heading("8.2.12 Choix du créneau", level=2))
    story.append(body(
        "Header 'Quand souhaitez-vous retirer ?'. Sélecteur de jour "
        "horizontal (aujourd'hui + 6 prochains jours) avec indication "
        "'Ouvert'/'Fermé'. Grille horaires pour le jour sélectionné : "
        "créneaux d'1 heure, badge 'Complet' si plus de place. Un seul "
        "créneau sélectionnable. Récap magasin + adresse en bas. Bouton "
        "'Continuer vers le paiement'."
    ))

    story.append(add_heading("8.2.13 Paiement", level=2))
    story.append(body(
        "Header 'Paiement'. Récap commande : magasin, créneau, nombre "
        "d'articles, total. Choix méthode : 3 cartes radio boutons - "
        "Carte bancaire (Stripe), Apple Pay (si iOS), Google Pay (si "
        "Android), Paiement sur place. Si carte : champs numéro, expiration, "
        "CVC avec icônes de cartes reconnues. Case à cocher 'Sauvegarder "
        "cette carte pour mes prochaines commandes'. Bouton primaire "
        "'Payer {total} €'. Affichage sécurisé Stripe Elements."
    ))

    story.append(add_heading("8.2.14 Confirmation", level=2))
    story.append(body(
        "Écran de succès plein écran. Animation coche verte (Lottie) "
        "+ 'Commande confirmée !'. Numéro de commande en gros. Récap : "
        "magasin, créneau, total payé. Bouton 'Voir ma commande' "
        "(vers suivi) + bouton secondaire 'Retour à l'accueil'. "
        "Mention 'Vous recevrez une notification quand votre commande "
        "sera prête'."
    ))

    story.append(add_heading("8.2.15 Suivi de commande", level=2))
    story.append(body(
        "Stepper vertical 4 étapes : Confirmée, En préparation, Prête, "
        "Récupérée. Étape courante mise en avant avec animation pulsante. "
        "Détails commande en dessous : numéro, magasin, créneau, liste "
        "produits. Bouton 'Voir le bon de préparation' (PDF). Bouton "
        "'Annuler la commande' (si statut < ready). Bouton 'Contacter "
        "le magasin' (WhatsApp). Affichage du QR code de retrait quand "
        "statut = ready."
    ))

    story.append(add_heading("8.2.16 Historique", level=2))
    story.append(body(
        "Liste paginée des commandes passées, triée par date décroissante. "
        "Card par commande : magasin, date, statut (pill), total, nombre "
        "d'articles. Bouton 'Recommander' sur chaque card (recrée panier "
        "identique). Tap sur la card ouvre le suivi de commande. Filtres "
        "par statut et par période (30 derniers jours / 6 mois / tout)."
    ))

    story.append(add_heading("8.2.17 Profil", level=2))
    story.append(body(
        "Header avec avatar, nom, email. Statistiques utilisateur : nombre "
        "de commandes, total économisé (promos), magasin préféré. Liste "
        "de liens : Mes commandes, Mes favoris, Mes avis, Mes adresses, "
        "Moyens de paiement, Notifications, Langue, Aide & support, "
        "Conditions et confidentialité, Se déconnecter. Chaque lien ouvre "
        "l'écran correspondant."
    ))

    story.append(add_heading("8.2.18 Favoris & Paramètres", level=2))
    story.append(body(
        "Favoris : 2 onglets (Produits, Magasins). Grille 2 colonnes de "
        "cards pour produits, liste verticale pour magasins. Bouton "
        "'Ajouter au panier' direct sur chaque produit favori. Paramètres : "
        "toggles pour notifications push (commandes, promos, nouveautés), "
        "langue de l'app (FR, EN, AR, Lingala, Bambara, Wolof), mode "
        "sombre/clair/système, taille de police (standard, grand, très grand), "
        "géolocalisation on/off, gestion des données personnelles (export, "
        "suppression RGPD)."
    ))

    # ============= COMMERÇANT =============
    story.append(add_heading("8.3 Espace Commerçant - 8 écrans", level=1))

    story.append(add_heading("8.3.1 Tableau de bord", level=2))
    story.append(body(
        "Header 'Bonjour {prénom}' + nom du magasin. 4 KPI cards en grille "
        "2x2 : Commandes aujourd'hui, CA du jour, En attente, Prêtes. "
        "Section 'Nouvelles commandes' avec liste des 5 dernières, "
        "boutons accepter/refuser en 1 clic. Section 'Stocks bas' avec "
        "produits sous le seuil et bouton 'Réappro'. Section 'Raccourcis' : "
        "Ajouter produit, Créer promo, Modifier horaires. Couleurs : "
        "vert pour OK, orange pour en attente, rouge pour urgent."
    ))

    story.append(add_heading("8.3.2 Commandes", level=2))
    story.append(body(
        "Onglets : Toutes, En attente, En préparation, Prêtes, Terminées. "
        "Liste de OrderCard avec : numéro, heure créneau, client, nombre "
        "d'articles, total, statut pill. Tap ouvre détail commande : "
        "liste produits avec photos, bouton 'Imprimer le bon' (PDF), "
        "bouton 'Marquer prêt' (gros, vert), bouton 'Scanner QR retrait' "
        "(ouvre caméra). Recherche par numéro de commande."
    ))

    story.append(add_heading("8.3.3 Produits (catalogue)", level=2))
    story.append(body(
        "Header avec barre de recherche + filtre catégorie. Liste de "
        "ProductRow : photo 48pt, nom, prix (éditable inline), stock "
        "(avec icône si bas), toggle actif/inactif. Bouton flottant "
        "'+ Ajouter produit' ouvre wizard 3 étapes : Infos (nom, "
        "catégorie, description), Prix & stock, Photo. Bouton 'Importer "
        "CSV' pour bulk import. Tap sur un produit ouvre édition."
    ))

    story.append(add_heading("8.3.4 Stocks", level=2))
    story.append(body(
        "Vue liste filtrable par catégorie, par 'sous le seuil', "
        "par 'en rupture'. Quantité éditable inline avec stepper. "
        "Bouton 'Réappro' rapide (+1, +5, +10, +20). Historique des "
        "mouvements de stock (entrées/sorties) accessible via icône "
        "historique. Alertes visuelles : rouge si rupture, orange si "
        "sous seuil."
    ))

    story.append(add_heading("8.3.5 Promotions", level=2))
    story.append(body(
        "Liste des promos actives et passées. Bouton '+ Créer promo' "
        "ouvre formulaire : type (% ou montant), valeur, produit ciblé "
        "ou catégorie ou tout, dates début/fin, limite usage. Vue "
        "calendrier optionnelle. Statistiques par promo : nombre "
        "d'utilisations, CA généré, panier moyen."
    ))

    story.append(add_heading("8.3.6 Statistiques", level=2))
    story.append(body(
        "Sélecteur de période (7j, 30j, 90j, personnalisé). KPIs : CA, "
        "nombre commandes, panier moyen, taux de conversion, top 10 "
        "produits, top 5 catégories, heures de pointe. Graphiques : "
        "courbe CA, barres top produits, donut catégories. Bouton "
        "export CSV/PDF."
    ))

    story.append(add_heading("8.3.7 Profil magasin", level=2))
    story.append(body(
        "Photo couverture + logo modifiables. Formulaire infos : nom, "
        "description, téléphone, WhatsApp, email public, adresse (avec "
        "carte Google), langue(s) parlée(s) (multi-select). Section "
        "horaires : grille 7 jours avec créneaux ouverts, exceptions "
        "jours fériés. Bouton 'Sauvegarder'."
    ))

    story.append(add_heading("8.3.8 Paramètres commerçant", level=2))
    story.append(body(
        "Section compte : email, téléphone, mot de passe. Section "
        "abonnement : palier actuel, date renouvellement, factures, "
        "bouton 'Changer de palier'. Section notifications : toggles "
        "nouvelles commandes, ruptures, avis clients, messages admin. "
        "Section langue app. Section aide : FAQ, contact support, "
        "guide PDF. Bouton 'Se déconnecter'."
    ))

    # ============= ADMIN =============
    story.append(add_heading("8.4 Espace Administrateur - 7 écrans", level=1))
    story.append(body(
        "L'espace admin est accessible uniquement via navigateur web "
        "(interface React). Layout classique dashboard : sidebar gauche "
        "avec navigation, topbar avec recherche et profil, contenu central. "
        "Thème identique à l'app mobile mais adapté grands écrans. Les "
        "7 écrans principaux sont : Dashboard (KPIs globaux), Gestion "
        "magasins (tableau avec filtres, validation, suspension), Gestion "
        "utilisateurs (recherche, suspension, support), Gestion abonnements "
        "(Stripe sync, relances, paliers), Gestion catégories (CRUD "
        "hiérarchique avec traductions), Rapports (exports personnalisés), "
        "Paramètres (commissions, feature flags, maintenance mode). Chaque "
        "tableau支持 tri multi-colonnes, filtres combinés, export CSV/Excel, "
        "et actions en masse."
    ))

    story.append(PageBreak())

    # ====================================================================
    # CHAPITRE 9 - SPÉCIFICATIONS TECHNIQUES
    # ====================================================================
    story.append(add_heading("Chapitre 9. Spécifications techniques développeurs", level=0))
    story.append(hr())

    story.append(add_heading("9.1 Structure du repository", level=1))
    story.append(body(
        "Le code est organisé en monorepo géré par Melos (gestionnaire de "
        "packages Dart). Cette structure permet de partager les modèles, "
        "le design system et les utilitaires entre l'app client et l'app "
        "commerçant tout en gardant des binaries séparés. Le repo principal "
        "contient 4 packages Flutter (app_client, app_merchant, shared_core, "
        "shared_ui), 1 projet web (admin_web React + Vite), 1 dossier "
        "supabase (migrations, functions, policies), et 1 dossier docs "
        "(architecture decision records, API specs, runbooks)."
    ))

    story.append(code_block(
        "click-collect-africa/\n"
        "|\n"
        "+-- apps/\n"
        "|   +-- app_client/         # App Flutter client (iOS+Android+Web)\n"
        "|   |   +-- lib/\n"
        "|   |   |   +-- main.dart\n"
        "|   |   |   +-- features/\n"
        "|   |   |   |   +-- auth/           # login, register, onboarding\n"
        "|   |   |   |   +-- stores/         # liste, détail, carte\n"
        "|   |   |   |   +-- catalog/        # catégories, produits, recherche\n"
        "|   |   |   |   +-- cart/           # panier, checkout\n"
        "|   |   |   |   +-- orders/         # suivi, historique\n"
        "|   |   |   |   +-- profile/        # profil, favoris, settings\n"
        "|   |   |   +-- routing/            # GoRouter config\n"
        "|   |   |   +-- theme/              # app_theme.dart\n"
        "|   |   +-- assets/                 # images, fonts, i18n\n"
        "|   |   +-- test/\n"
        "|   +-- app_merchant/       # App Flutter commerçant\n"
        "|   +-- admin_web/          # React+Vite admin dashboard\n"
        "|\n"
        "+-- packages/\n"
        "|   +-- shared_core/        # models, repositories, supabase client\n"
        "|   +-- shared_ui/          # design system components\n"
        "|\n"
        "+-- supabase/\n"
        "|   +-- migrations/         # SQL migrations versionnées\n"
        "|   +-- functions/          # Edge Functions (Deno)\n"
        "|   |   +-- stripe-webhook/\n"
        "|   |   +-- send-notification/\n"
        "|   |   +-- generate-pdf/\n"
        "|   +-- policies/           # RLS policies SQL\n"
        "|\n"
        "+-- docs/\n"
        "|   +-- adr/                # Architecture Decision Records\n"
        "|   +-- api/                # OpenAPI specs\n"
        "|   +-- runbooks/           # Procédures ops\n"
        "|\n"
        "+-- melos.yaml              # Config monorepo\n"
        "+-- .github/workflows/      # CI/CD\n"
        "+-- README.md\n"
    ))
    story.append(spacer(12))

    story.append(add_heading("9.2 Conventions de code", level=1))
    story.append(body(
        "Le projet adopte les conventions officielles Dart et Flutter avec "
        "quelques raffinements. Le linting est assuré par flutter_lints "
        "(strict mode) + dart_code_metrics (seuil de maintenabilité ≥ 80). "
        "Le formatage est standardisé par dart format (line length 100). "
        "Les commits suivent la convention Conventional Commits (feat:, "
        "fix:, chore:, docs:, refactor:, test:, perf:) avec validation "
        "automatique par Husky pre-commit hook. Les noms de fichiers "
        "utilisent snake_case, les classes PascalCase, les variables et "
        "fonctions camelCase. L'architecture interne des features suit le "
        "patron 'Clean Architecture simplifié' : data (repositories, "
        "datasources), domain (entities, use cases), presentation (widgets, "
        "providers Riverpod)."
    ))

    story.append(add_heading("9.3 Gestion d'état - Riverpod", level=1))
    story.append(body(
        "Riverpod 2.x est choisi pour la gestion d'état. Cette librairie "
        "offre une approche moderne, type-safe, sans BuildContext (testable "
        "facilement), avec un excellent support des états asynchrones via "
        "AsyncValue. Les providers sont organisés par feature et "
        "hiérarchisés : providers de bas niveau (SupabaseClient, "
        "SharedPreferences), providers de repository (OrdersRepository, "
        "ProductsRepository), providers de use case, et providers de "
        "vue (state notifiers). Le code generation (riverpod_generator) "
        "automatise le boilerplate."
    ))

    story.append(code_block(
        "// Exemple: provider de commande\n"
        "@riverpod\n"
        "class OrderList extends _$OrderList {\n"
        "  @override\n"
        "  Future<List<Order>> build() async {\n"
        "    final repo = ref.watch(ordersRepositoryProvider);\n"
        "    return repo.fetchUserOrders();\n"
        "  }\n"
        "\n"
        "  Future<void> refresh() async {\n"
        "    state = const AsyncValue.loading();\n"
        "    state = await AsyncValue.guard(() => build());\n"
        "  }\n"
        "}\n"
        "\n"
        "// Usage dans widget\n"
        "class OrderHistoryScreen extends ConsumerWidget {\n"
        "  @override\n"
        "  Widget build(BuildContext context, WidgetRef ref) {\n"
        "    final ordersAsync = ref.watch(orderListProvider);\n"
        "    return ordersAsync.when(\n"
        "      data: (orders) => OrderList(orders: orders),\n"
        "      loading: () => const SkeletonLoader(),\n"
        "      error: (e, _) => ErrorState(message: e.toString()),\n"
        "    );\n"
        "  }\n"
        "}\n"
    ))

    story.append(add_heading("9.4 Supabase - configuration et accès", level=1))
    story.append(body(
        "L'accès à Supabase se fait via le package supabase_flutter. Le "
        "client est initialisé avec les clés anon (publiques) - jamais "
        "avec la service_role côté app. Les politiques RLS garantissent "
        "que même avec la clé anon, un utilisateur ne peut accéder qu'aux "
        "données auxquelles il a droit. Les requêtes utilisent le builder "
        "Postgrest (type-safe via code generation supabase_gen). Pour les "
        "opérations complexes, des RPC PostgreSQL sont exposés via "
        "supabase.functions.invoke()."
    ))

    story.append(code_block(
        "// Initialisation (main.dart)\n"
        "await Supabase.initialize(\n"
        "  url: 'https://xxx.supabase.co',\n"
        "  anonKey: Environment.supabaseAnonKey,\n"
        "  debug: Environment.isDev,\n"
        ");\n"
        "\n"
        "// Repository example\n"
        "class OrdersRepository {\n"
        "  final SupabaseClient _client;\n"
        "  OrdersRepository(this._client);\n"
        "\n"
        "  Future<List<Order>> fetchUserOrders() async {\n"
        "    final response = await _client\n"
        "        .from('orders')\n"
        "        .select('*, order_items(*, products(*))')\n"
        "        .order('created_at', ascending: false)\n"
        "        .limit(50);\n"
        "    return response.map(Order.fromJson).toList();\n"
        "  }\n"
        "\n"
        "  Stream<Order> watchOrder(String orderId) {\n"
        "    return _client\n"
        "        .from('orders')\n"
        "        .stream(primaryKey: ['id'])\n"
        "        .eq('id', orderId)\n"
        "        .map((event) => Order.fromJson(event.first));\n"
        "  }\n"
        "}\n"
    ))

    story.append(add_heading("9.5 Intégration Stripe Connect", level=1))
    story.append(body(
        "Stripe Connect en mode 'destination charges' est utilisé pour "
        "gérer les paiements marketplace. Chaque commerçant valide passe "
        "par un onboarding Stripe Connect (Stripe Connect Onboarding "
        "Express) qui crée un compte Connect lié à son IBAN. Lors du "
        "paiement client, le PaymentIntent est créé avec le paramètre "
        "transfer_data.destination = compte Connect du commerçant, et "
        "application_fee_amount = commission marketplace. La capture est "
        "manuelle (capture_method = manual) pour permettre l'annulation "
        "et le remboursement automatique en cas de rupture ou de no-show."
    ))

    story.append(code_block(
        "// Edge Function: create-payment-intent (Deno)\n"
        "import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'\n"
        "import Stripe from 'https://esm.sh/stripe@14'\n"
        "\n"
        "Deno.serve(async (req) => {\n"
        "  const { orderId } = await req.json()\n"
        "  const supabase = createClient(\n"
        "    Deno.env.get('SUPABASE_URL')!,\n"
        "    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!\n"
        "  )\n"
        "\n"
        "  // Fetch order + store + slot\n"
        "  const { data: order } = await supabase\n"
        "    .from('orders').select('*, stores(stripe_account_id)').eq('id', orderId).single()\n"
        "\n"
        "  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!)\n"
        "  const intent = await stripe.paymentIntents.create({\n"
        "    amount: order.total_cents,\n"
        "    currency: 'eur',\n"
        "    capture_method: 'manual',\n"
        "    transfer_data: {\n"
        "      destination: order.stores.stripe_account_id,\n"
        "    },\n"
        "    application_fee_amount: order.commission_cents,\n"
        "    metadata: { order_id: orderId, user_id: order.user_id },\n"
        "  })\n"
        "\n"
        "  await supabase\n"
        "    .from('orders')\n"
        "    .update({ payment_intent_id: intent.id, payment_status: 'requires_capture' })\n"
        "    .eq('id', orderId)\n"
        "\n"
        "  return Response.json({ clientSecret: intent.client_secret })\n"
        "})\n"
    ))

    story.append(add_heading("9.6 Notifications push (FCM)", level=1))
    story.append(body(
        "Firebase Cloud Messaging est utilisé pour les notifications push "
        "iOS et Android. Côté app, le package firebase_messaging gère "
        "l'enregistrement du token device et la réception (foreground et "
        "background). Côté backend, une Edge Function Deno batch envoie "
        "les notifications en appelant l'API FCM v1 avec authentification "
        "JWT Google. Les notifications sont typées : new_order (commerçant), "
        "order_accepted, order_ready (client), promotion, account. Les "
        "préférences de notification sont stockées par utilisateur et "
        "respectées côté serveur avant envoi."
    ))

    story.append(add_heading("9.7 Tests et qualité", level=1))
    story.append(body(
        "La stratégie de test suit la pyramide classique. Tests unitaires "
        "(60 %) : repositories, use cases, mappers, validators - exécutés "
        "en CI en moins de 30 secondes. Tests widget (30 %) : composants "
        "UI isolés avec interactions simulées. Tests d'intégration (10 %) : "
        "parcours critiques end-to-end (login, commande, paiement) avec "
        "Supabase local et Stripe mocks. Couverture cible : 75 % sur "
        "shared_core, 60 % sur les apps. La CI GitHub Actions exécute "
        "lint, format check, tests unitaires et widget sur chaque PR. "
        "Les releases sont déclenchées par tags et construites par "
        "Fastlane (iOS App Store + Android Play Store)."
    ))

    story.append(add_heading("9.8 CI/CD et déploiement", level=1))
    story.append(make_table(
        ["Étape", "Outil", "Déclencheur", "Durée"],
        [
            ["Lint + format", "flutter analyze, dart format --check", "Chaque PR", "1 min"],
            ["Tests unitaires", "flutter test", "Chaque PR", "3 min"],
            ["Tests widget", "flutter test integration_test/", "Chaque PR", "6 min"],
            ["Build APK/iPA", "Fastlane", "Tag release", "12 min"],
            ["Déploiement TestFlight", "Fastlane pilot", "Tag release", "5 min"],
            ["Déploiement Play Store (beta)", "Fastlane supply", "Tag release", "8 min"],
            ["Migration Supabase", "supabase db push", "Tag release (manuel)", "2 min"],
            ["Déploiement Edge Functions", "supabase functions deploy", "Tag release", "1 min"],
            ["Release production", "Validation manuelle post-beta 48h", "Manuel", "10 min"],
        ],
        col_ratios=[0.30, 0.30, 0.25, 0.15]
    ))
    story.append(spacer(14))

    story.append(add_heading("9.9 Sécurité et RGPD", level=1))
    story.append(body(
        "La conformité RGPD est intégrée dès la conception (privacy by "
        "design). Toutes les données personnelles sont stockées en Europe "
        "(Supabase region eu-central-1, Frankfurt). Les droits des "
        "utilisateurs (accès, rectification, effacement, portabilité) "
        "sont exposés via une page 'Mes données' dans l'app qui déclenche "
        "des Edge Functions : export-data (génère un JSON + ZIP téléchargeable "
        "valable 7 jours), delete-account (suppression cascade après délai "
        "de grâce de 30 jours). Les logs applicatifs ne contiennent jamais "
        "de données personnelles (anonymisation par hash). Les cookies et "
        "trackers sont limités au strict nécessaire (pas de tracking "
        "marketing sans opt-in explicite). Un DPO externe valide "
        "annuellement la conformité."
    ))

    story.append(PageBreak())

    return story
