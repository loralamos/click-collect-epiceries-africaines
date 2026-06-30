// Script de seed - données démo Click & Collect Épiceries Africaines Lyon
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

// Helper pour calculer une date dans le futur
const futureDate = (hoursAhead: number) => {
  const d = new Date()
  d.setHours(d.getHours() + hoursAhead)
  return d
}

const pastDate = (hoursAgo: number) => {
  const d = new Date()
  d.setHours(d.getHours() - hoursAgo)
  return d
}

async function main() {
  console.log('🧹 Nettoyage de la base...')
  await db.favorite.deleteMany()
  await db.review.deleteMany()
  await db.orderStatusHistory.deleteMany()
  await db.orderItem.deleteMany()
  await db.order.deleteMany()
  await db.storeHour.deleteMany()
  await db.product.deleteMany()
  await db.category.deleteMany()
  await db.store.deleteMany()
  await db.user.deleteMany()

  // ============================================================
  // UTILISATEURS
  // ============================================================
  console.log('👥 Création des utilisateurs...')
  const [client1, client2, merchant1, merchant2, merchant3, merchant4, admin] = await Promise.all([
    db.user.create({
      data: {
        email: 'amina.diallo@example.com',
        fullName: 'Amina Diallo',
        phone: '+33 6 12 34 56 78',
        role: 'client',
        avatarUrl: 'https://i.pravatar.cc/150?img=44',
      },
    }),
    db.user.create({
      data: {
        email: 'moussa.traore@example.com',
        fullName: 'Moussa Traoré',
        phone: '+33 6 98 76 54 32',
        role: 'client',
        avatarUrl: 'https://i.pravatar.cc/150?img=12',
      },
    }),
    db.user.create({
      data: {
        email: 'owner.teranga@example.com',
        fullName: 'Mamadou Sow',
        phone: '+33 4 78 12 34 56',
        role: 'merchant',
        avatarUrl: 'https://i.pravatar.cc/150?img=33',
      },
    }),
    db.user.create({
      data: {
        email: 'owner.baobab@example.com',
        fullName: 'Fatou Ndiaye',
        phone: '+33 4 78 23 45 67',
        role: 'merchant',
        avatarUrl: 'https://i.pravatar.cc/150?img=23',
      },
    }),
    db.user.create({
      data: {
        email: 'owner.guillotiere@example.com',
        fullName: 'Ibrahim Konaté',
        phone: '+33 4 72 34 56 78',
        role: 'merchant',
        avatarUrl: 'https://i.pravatar.cc/150?img=14',
      },
    }),
    db.user.create({
      data: {
        email: 'owner.touba@example.com',
        fullName: 'Cheikh Fall',
        phone: '+33 4 78 45 67 89',
        role: 'merchant',
        avatarUrl: 'https://i.pravatar.cc/150?img=51',
      },
    }),
    db.user.create({
      data: {
        email: 'admin@clickcollect.fr',
        fullName: 'Admin Plateforme',
        role: 'admin',
        avatarUrl: 'https://i.pravatar.cc/150?img=68',
      },
    }),
  ])

  // ============================================================
  // MAGASINS
  // ============================================================
  console.log('🏪 Création des magasins...')
  const [store1, store2, store3, store4] = await Promise.all([
    db.store.create({
      data: {
        name: 'Épicerie Teranga',
        slug: 'epicerie-teranga',
        description: 'Au cœur de la Guillotière, votre épicerie sénégalaise depuis 2015. Produits frais, épices, poissons fumés et spécialités maison. Livraison Click & Collect 7j/7.',
        address: '12 rue Pasteur, Lyon',
        city: 'Lyon',
        postalCode: '69007',
        latitude: 45.7540,
        longitude: 4.8420,
        phone: '+33 4 78 12 34 56',
        whatsapp: '+33 6 12 34 56 78',
        logoUrl: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=200',
        coverUrl: 'https://images.unsplash.com/photo-1609190384301-3b0e0e0e1d4f?w=800',
        rating: 4.7,
        reviewsCount: 124,
        ownerId: merchant1.id,
      },
    }),
    db.store.create({
      data: {
        name: 'Boutique Baobab',
        slug: 'boutique-baobab',
        description: 'Supermarché africain à Villeurbanne. Large sélection de produits ouest-africains : tubercules, céréales, cosmétiques, tissus. Service de qualité depuis 2018.',
        address: '45 cours Émile Zola, Villeurbanne',
        city: 'Villeurbanne',
        postalCode: '69100',
        latitude: 45.7660,
        longitude: 4.8780,
        phone: '+33 4 78 23 45 67',
        whatsapp: '+33 6 98 76 54 32',
        logoUrl: 'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?w=200',
        coverUrl: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=800',
        rating: 4.5,
        reviewsCount: 87,
        ownerId: merchant2.id,
      },
    }),
    db.store.create({
      data: {
        name: 'Marché Afrique Guillotière',
        slug: 'marche-afrique-guillotiere',
        description: 'Épicerie générale africaine au 3e arrondissement. Produits frais importés, légumes tropicaux, condiments, plats préparés. Ambiance authentique.',
        address: '23 quai Jean Moulin, Lyon',
        city: 'Lyon',
        postalCode: '69003',
        latitude: 45.7605,
        longitude: 4.8455,
        phone: '+33 4 72 34 56 78',
        whatsapp: '+33 6 11 22 33 44',
        logoUrl: 'https://images.unsplash.com/photo-1578916171728-46638e3671d0?w=200',
        coverUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800',
        rating: 4.3,
        reviewsCount: 56,
        ownerId: merchant3.id,
      },
    }),
    db.store.create({
      data: {
        name: 'Touba Market Villeurbanne',
        slug: 'touba-market-villeurbanne',
        description: 'Votre marché sénégalais mauritanien. Produits secs, dattes, boissons, épices, articles de mode. Service rapide et conseils personnalisés.',
        address: '78 rue Gabriel Péri, Villeurbanne',
        city: 'Villeurbanne',
        postalCode: '69100',
        latitude: 45.7720,
        longitude: 4.8810,
        phone: '+33 4 78 45 67 89',
        logoUrl: 'https://images.unsplash.com/photo-1599598171039-6daf1e4f5d6e?w=200',
        coverUrl: 'https://images.unsplash.com/photo-1579165466894-37f550572d72?w=800',
        rating: 4.6,
        reviewsCount: 92,
        ownerId: merchant4.id,
      },
    }),
  ])

  // Horaires d'ouverture (10h-20h tous les jours, dimanche 10h-14h)
  const daysOfWeek = [0, 1, 2, 3, 4, 5, 6] // Dimanche à Samedi
  for (const store of [store1, store2, store3, store4]) {
    for (const day of daysOfWeek) {
      const isSunday = day === 0
      await db.storeHour.create({
        data: {
          storeId: store.id,
          dayOfWeek: day,
          openTime: '10:00',
          closeTime: isSunday ? '14:00' : '20:00',
          closed: false,
        },
      })
    }
  }

  // ============================================================
  // CATÉGORIES
  // ============================================================
  console.log('📂 Création des catégories...')
  const categories = await Promise.all([
    db.category.create({ data: { name: 'Tubercules & Féculents', slug: 'tubercules', color: '#C65D3F', iconUrl: '🥔' } }),
    db.category.create({ data: { name: 'Légumes Tropicaux', slug: 'legumes-tropicaux', color: '#4D7C57', iconUrl: '🥬' } }),
    db.category.create({ data: { name: 'Céréales & Légumineuses', slug: 'cereales', color: '#B78428', iconUrl: '🌾' } }),
    db.category.create({ data: { name: 'Épices & Condiments', slug: 'epices', color: '#A8493B', iconUrl: '🌶️' } }),
    db.category.create({ data: { name: 'Boissons', slug: 'boissons', color: '#426C96', iconUrl: '🥤' } }),
    db.category.create({ data: { name: 'Poissons & Viandes', slug: 'poissons-viandes', color: '#7E7047', iconUrl: '🐟' } }),
    db.category.create({ data: { name: 'Cosmétiques', slug: 'cosmetiques', color: '#A8493B', iconUrl: '🧴' } }),
    db.category.create({ data: { name: 'Épicerie Sèche', slug: 'epicerie-seche', color: '#7E7047', iconUrl: '🥫' } }),
  ])

  const catIndex: Record<string, typeof categories[0]> = {}
  categories.forEach(c => { catIndex[c.slug] = c })

  // ============================================================
  // PRODUITS
  // ============================================================
  console.log('🥘 Création des produits africains...')

  type ProductSeed = {
    name: string
    description: string
    priceCents: number
    oldPriceCents?: number
    unit: string
    stock: number
    lowStockThreshold?: number
    imageUrl: string
    isPromo?: boolean
    isFeatured?: boolean
    storeId: string
    categorySlug: string
  }

  const products: ProductSeed[] = [
    // ====== TUBERCULES (store1 - Teranga) ======
    {
      name: 'Igname pilée',
      description: 'Igname blanche du Bénin, parfaite pour le foutou. Vendue à la pièce (~1,5 kg).',
      priceCents: 399, oldPriceCents: 499, unit: 'pièce', stock: 24, lowStockThreshold: 8,
      imageUrl: 'https://images.unsplash.com/photo-1607305387299-a3d9611cd469?w=500',
      isPromo: true, isFeatured: true, storeId: store1.id, categorySlug: 'tubercules',
    },
    {
      name: 'Manioc frais',
      description: 'Racine de manioc fraîche, idéale pour l\'attiéké ou le placali.',
      priceCents: 299, unit: 'kg', stock: 35, lowStockThreshold: 10,
      imageUrl: 'https://images.unsplash.com/photo-1607305387299-a3d9611cd469?w=500',
      isFeatured: true, storeId: store1.id, categorySlug: 'tubercules',
    },
    {
      name: 'Patate douce violette',
      description: 'Patate douce africaine à chair violette, riche en antioxydants.',
      priceCents: 249, unit: 'kg', stock: 28, lowStockThreshold: 8,
      imageUrl: 'https://images.unsplash.com/photo-1596038934359-6d9d1b6f7c9a?w=500',
      storeId: store1.id, categorySlug: 'tubercules',
    },
    {
      name: 'Plantain mûr',
      description: 'Banane plantain à cuire, parfaite pour les alloco ou le fufu.',
      priceCents: 199, unit: 'kg', stock: 42, lowStockThreshold: 12,
      imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500',
      isFeatured: true, storeId: store1.id, categorySlug: 'tubercules',
    },
    {
      name: 'Taro (macabo)',
      description: 'Taro à chair blanche, base de nombreux plats traditionnels camerounais.',
      priceCents: 349, unit: 'kg', stock: 18, lowStockThreshold: 6,
      imageUrl: 'https://images.unsplash.com/photo-1607305387299-a3d9611cd469?w=500',
      storeId: store1.id, categorySlug: 'tubercules',
    },

    // ====== LÉGUMES TROPICAUX (store1 - Teranga) ======
    {
      name: 'Feuilles de manioc (pondu)',
      description: 'Feuilles de manioc pilées, congelées. Base du plat national congolais.',
      priceCents: 449, unit: 'pièce', stock: 14, lowStockThreshold: 5,
      imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500',
      isFeatured: true, storeId: store1.id, categorySlug: 'legumes-tropicaux',
    },
    {
      name: 'Gombo frais',
      description: 'Gombo vert frais, pour sauces épaississantes. Lot de 500g.',
      priceCents: 279, unit: 'pièce', stock: 22, lowStockThreshold: 6,
      imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500',
      storeId: store1.id, categorySlug: 'legumes-tropicaux',
    },
    {
      name: 'Feuilles de baobab',
      description: 'Feuilles de baobab séchées et moulues, riches en fer. Pot de 200g.',
      priceCents: 599, unit: 'pièce', stock: 9, lowStockThreshold: 4,
      imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500',
      storeId: store1.id, categorySlug: 'legumes-tropicaux',
    },
    {
      name: 'Piment antillais',
      description: 'Piment fort frais, indispensable pour releser vos plats. Barquette 100g.',
      priceCents: 199, unit: 'pièce', stock: 32, lowStockThreshold: 8,
      imageUrl: 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=500',
      storeId: store1.id, categorySlug: 'legumes-tropicaux',
    },

    // ====== CÉRÉALES & LÉGUMINEUSES (store2 - Baobab) ======
    {
      name: 'Millet décortiqué',
      description: 'Mil décortiqué, base du thiéré (couscous mil). Sachet 1kg.',
      priceCents: 499, unit: 'pièce', stock: 45, lowStockThreshold: 10,
      imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=500',
      isFeatured: true, storeId: store2.id, categorySlug: 'cereales',
    },
    {
      name: 'Sorgho rouge',
      description: 'Sorgho rouge entier pour bouillie ou bière traditionnelle. Sachet 1kg.',
      priceCents: 379, unit: 'pièce', stock: 28, lowStockThreshold: 8,
      imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=500',
      storeId: store2.id, categorySlug: 'cereales',
    },
    {
      name: 'Niébé (haricots cornille)',
      description: 'Niébé sec, pour les accras ou le kosai. Sachet 1kg, origine Burkina.',
      priceCents: 329, oldPriceCents: 399, unit: 'pièce', stock: 60, lowStockThreshold: 15,
      imageUrl: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=500',
      isPromo: true, storeId: store2.id, categorySlug: 'cereales',
    },
    {
      name: 'Fonio précuit',
      description: 'Fonio précuit bio, céréale ancestrale sans gluten. Sachet 500g.',
      priceCents: 699, unit: 'pièce', stock: 20, lowStockThreshold: 5,
      imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=500',
      isFeatured: true, storeId: store2.id, categorySlug: 'cereales',
    },

    // ====== ÉPICES & CONDIMENTS (store2 - Baobab) ======
    {
      name: 'Sumbala (soumbala) bouletté',
      description: 'Condiment traditionnel à base de néré, saveur umami puissante. Pot 100g.',
      priceCents: 549, unit: 'pièce', stock: 16, lowStockThreshold: 5,
      imageUrl: 'https://images.unsplash.com/photo-1596038934359-6d9d1b6f7c9a?w=500',
      storeId: store2.id, categorySlug: 'epices',
    },
    {
      name: 'Pâte d\'arachide pure',
      description: 'Pâte d\'arachide 100% naturelle, sans additifs. Pot 400g, origine Sénégal.',
      priceCents: 499, unit: 'pièce', stock: 38, lowStockThreshold: 10,
      imageUrl: 'https://images.unsplash.com/photo-1625944525533-4738a33e6e5b?w=500',
      isFeatured: true, storeId: store2.id, categorySlug: 'epices',
    },
    {
      name: 'Cube Maggi original',
      description: 'Cubes d\'assaisonnement, paquet de 24. Marque Nestlé.',
      priceCents: 299, unit: 'pièce', stock: 80, lowStockThreshold: 20,
      imageUrl: 'https://images.unsplash.com/photo-1596038934359-6d9d1b6f7c9a?w=500',
      storeId: store2.id, categorySlug: 'epices',
    },
    {
      name: 'Piment de Cayenne en poudre',
      description: 'Piment moulu fort, sachet 100g.',
      priceCents: 229, unit: 'pièce', stock: 52, lowStockThreshold: 12,
      imageUrl: 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=500',
      storeId: store2.id, categorySlug: 'epices',
    },
    {
      name: 'Mélange 4 épies (quatre épices)',
      description: 'Mélange traditionnel pour sauces et marinades. Pot 80g.',
      priceCents: 399, oldPriceCents: 499, unit: 'pièce', stock: 24, lowStockThreshold: 8,
      imageUrl: 'https://images.unsplash.com/photo-1596038934359-6d9d1b6f7c9a?w=500',
      isPromo: true, storeId: store2.id, categorySlug: 'epices',
    },

    // ====== BOISSONS (store3 - Guillotière) ======
    {
      name: 'Bissap (fleur d\'hibiscus) séchée',
      description: 'Fleurs d\'hibiscus séchées pour la boisson nationale sénégalaise. Sachet 250g.',
      priceCents: 379, unit: 'pièce', stock: 40, lowStockThreshold: 10,
      imageUrl: 'https://images.unsplash.com/photo-1597318236831-c4e2d0b5b6e2?w=500',
      isFeatured: true, storeId: store3.id, categorySlug: 'boissons',
    },
    {
      name: 'Jus de baobab (bouye)',
      description: 'Pulpe de baobab pure à diluer, riche en vitamine C. Sachet 200g.',
      priceCents: 459, unit: 'pièce', stock: 28, lowStockThreshold: 8,
      imageUrl: 'https://images.unsplash.com/photo-1597318236831-c4e2d0b5b6e2?w=500',
      storeId: store3.id, categorySlug: 'boissons',
    },
    {
      name: 'Gingembre en poudre',
      description: 'Gingembre moulu pour boissons chaudes et jus. Sachet 200g.',
      priceCents: 329, unit: 'pièce', stock: 36, lowStockThreshold: 10,
      imageUrl: 'https://images.unsplash.com/photo-1596038934359-6d9d1b6f7c9a?w=500',
      storeId: store3.id, categorySlug: 'boissons',
    },
    {
      name: 'Boisson Gingembre Ananas',
      description: 'Jus de gingembre frais à l\'ananas, 1L. Préparé maison.',
      priceCents: 599, oldPriceCents: 699, unit: 'pièce', stock: 12, lowStockThreshold: 4,
      imageUrl: 'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=500',
      isPromo: true, isFeatured: true, storeId: store3.id, categorySlug: 'boissons',
    },

    // ====== POISSONS & VIANDES (store3 - Guillotière) ======
    {
      name: 'Poisson fumé (cod) 500g',
      description: 'Poisson fumé séché, base du yassa et du thieboudienne. Morceau 500g.',
      priceCents: 1290, unit: 'pièce', stock: 14, lowStockThreshold: 4,
      imageUrl: 'https://images.unsplash.com/photo-1535140728325-a4d3707eee91?w=500',
      isFeatured: true, storeId: store3.id, categorySlug: 'poissons-viandes',
    },
    {
      name: 'Crevettes séchées',
      description: 'Crevettes séchées du Sénégal, saveur intense. Sachet 250g.',
      priceCents: 890, unit: 'pièce', stock: 18, lowStockThreshold: 5,
      imageUrl: 'https://images.unsplash.com/photo-1535140728325-a4d3707eee91?w=500',
      storeId: store3.id, categorySlug: 'poissons-viandes',
    },
    {
      name: 'Viande séchée (kilichi)',
      description: 'Viande de bœuf séchée épicée, snack originaire du Sahel. Sachet 150g.',
      priceCents: 799, unit: 'pièce', stock: 22, lowStockThreshold: 6,
      imageUrl: 'https://images.unsplash.com/photo-1535140728325-a4d3707eee91?w=500',
      storeId: store3.id, categorySlug: 'poissons-viandes',
    },

    // ====== COSMÉTIQUES (store4 - Touba Market) ======
    {
      name: 'Beurre de karité brut',
      description: 'Beurre de karité 100% pur non raffiné, pot 250ml. Origine Burkina Faso.',
      priceCents: 699, oldPriceCents: 899, unit: 'pièce', stock: 30, lowStockThreshold: 8,
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500',
      isPromo: true, isFeatured: true, storeId: store4.id, categorySlug: 'cosmetiques',
    },
    {
      name: 'Huile de coco vierge',
      description: 'Huile de coco bio pressée à froid, multi-usage. Pot 500ml.',
      priceCents: 849, unit: 'pièce', stock: 24, lowStockThreshold: 6,
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500',
      isFeatured: true, storeId: store4.id, categorySlug: 'cosmetiques',
    },
    {
      name: 'Savon noir africain',
      description: 'Savon noir traditionnel (alloko), nettoyant et exfoliant. Pain 200g.',
      priceCents: 499, unit: 'pièce', stock: 42, lowStockThreshold: 12,
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500',
      storeId: store4.id, categorySlug: 'cosmetiques',
    },
    {
      name: 'Huile de rocou (annatto)',
      description: 'Huile de rocou pour soins de la peau et cuisine. Flacon 100ml.',
      priceCents: 549, unit: 'pièce', stock: 16, lowStockThreshold: 5,
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500',
      storeId: store4.id, categorySlug: 'cosmetiques',
    },

    // ====== ÉPICERIE SÈCHE (store4 - Touba Market) ======
    {
      name: 'Dattes Medjool',
      description: 'Dattes Medjool premium, charnues et fondantes. Boîte 500g.',
      priceCents: 890, unit: 'pièce', stock: 35, lowStockThreshold: 10,
      imageUrl: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=500',
      isFeatured: true, storeId: store4.id, categorySlug: 'epicerie-seche',
    },
    {
      name: 'Thé vert à la menthe (pack)',
      description: 'Thé vert gunpowder + menthe séchée, pour thé à la menthe marocain. Pack 2x100g.',
      priceCents: 749, oldPriceCents: 899, unit: 'pièce', stock: 28, lowStockThreshold: 8,
      imageUrl: 'https://images.unsplash.com/photo-1597318236831-c4e2d0b5b6e2?w=500',
      isPromo: true, storeId: store4.id, categorySlug: 'epicerie-seche',
    },
    {
      name: 'Café Arabica Éthiopie',
      description: 'Café en grains arabica d\'Éthiopie, torréfaction moyenne. Sachet 500g.',
      priceCents: 1190, unit: 'pièce', stock: 18, lowStockThreshold: 5,
      imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500',
      isFeatured: true, storeId: store4.id, categorySlug: 'epicerie-seche',
    },
    {
      name: 'Riz brisé parfumé 5kg',
      description: 'Riz brisé parfumé, idéal pour le thieboudienne. Sachet 5kg.',
      priceCents: 1290, unit: 'pièce', stock: 24, lowStockThreshold: 6,
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500',
      storeId: store4.id, categorySlug: 'epicerie-seche',
    },
  ]

  for (const p of products) {
    await db.product.create({
      data: {
        name: p.name,
        slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        description: p.description,
        priceCents: p.priceCents,
        oldPriceCents: p.oldPriceCents,
        unit: p.unit,
        stock: p.stock,
        lowStockThreshold: p.lowStockThreshold ?? 5,
        imageUrl: p.imageUrl,
        isPromo: p.isPromo ?? false,
        isFeatured: p.isFeatured ?? false,
        storeId: p.storeId,
        categoryId: catIndex[p.categorySlug].id,
      },
    })
  }

  // ============================================================
  // COMMANDES DE DÉMO
  // ============================================================
  console.log('📦 Création des commandes de démo...')
  const productStore1 = await db.product.findMany({ where: { storeId: store1.id } })
  const productStore3 = await db.product.findMany({ where: { storeId: store3.id } })

  // Commande 1 - En attente (store1)
  const order1Items = [
    { product: productStore1[0], quantity: 2 },
    { product: productStore1[3], quantity: 1 },
  ]
  const order1Subtotal = order1Items.reduce((s, it) => s + it.product.priceCents * it.quantity, 0)
  const order1 = await db.order.create({
    data: {
      orderNumber: 'LY-2026-0001234',
      userId: client1.id,
      storeId: store1.id,
      status: 'pending',
      subtotalCents: order1Subtotal,
      commissionCents: Math.round(order1Subtotal * 0.06),
      totalCents: order1Subtotal,
      paymentMethod: 'stripe',
      paymentStatus: 'requires_capture',
      qrCodeSecret: 'qr-' + Math.random().toString(36).slice(2, 12),
      pickupSlotStart: futureDate(2),
      pickupSlotEnd: futureDate(3),
      items: {
        create: order1Items.map(it => ({
          productId: it.product.id,
          quantity: it.quantity,
          unitPriceCents: it.product.priceCents,
          totalCents: it.product.priceCents * it.quantity,
        })),
      },
    },
  })

  // Commande 2 - En préparation (store1)
  const order2Items = [
    { product: productStore1[1], quantity: 3 },
    { product: productStore1[5], quantity: 2 },
  ]
  const order2Subtotal = order2Items.reduce((s, it) => s + it.product.priceCents * it.quantity, 0)
  const order2 = await db.order.create({
    data: {
      orderNumber: 'LY-2026-0001235',
      userId: client2.id,
      storeId: store1.id,
      status: 'preparing',
      subtotalCents: order2Subtotal,
      commissionCents: Math.round(order2Subtotal * 0.06),
      totalCents: order2Subtotal,
      paymentMethod: 'apple_pay',
      paymentStatus: 'requires_capture',
      qrCodeSecret: 'qr-' + Math.random().toString(36).slice(2, 12),
      pickupSlotStart: futureDate(4),
      pickupSlotEnd: futureDate(5),
      acceptedAt: pastDate(1),
      items: {
        create: order2Items.map(it => ({
          productId: it.product.id,
          quantity: it.quantity,
          unitPriceCents: it.product.priceCents,
          totalCents: it.product.priceCents * it.quantity,
        })),
      },
    },
  })

  // Commande 3 - Prête (store3)
  const order3Items = [
    { product: productStore3[0], quantity: 2 },
    { product: productStore3[3], quantity: 1 },
  ]
  const order3Subtotal = order3Items.reduce((s, it) => s + it.product.priceCents * it.quantity, 0)
  const order3 = await db.order.create({
    data: {
      orderNumber: 'LY-2026-0001236',
      userId: client1.id,
      storeId: store3.id,
      status: 'ready',
      subtotalCents: order3Subtotal,
      commissionCents: Math.round(order3Subtotal * 0.06),
      totalCents: order3Subtotal,
      paymentMethod: 'stripe',
      paymentStatus: 'captured',
      qrCodeSecret: 'qr-' + Math.random().toString(36).slice(2, 12),
      pickupSlotStart: futureDate(1),
      pickupSlotEnd: futureDate(2),
      acceptedAt: pastDate(3),
      readyAt: pastDate(1),
      items: {
        create: order3Items.map(it => ({
          productId: it.product.id,
          quantity: it.quantity,
          unitPriceCents: it.product.priceCents,
          totalCents: it.product.priceCents * it.quantity,
        })),
      },
    },
  })

  // Commande 4 - Livrée (store1, hier)
  const order4Items = [
    { product: productStore1[2], quantity: 2 },
    { product: productStore1[4], quantity: 1 },
  ]
  const order4Subtotal = order4Items.reduce((s, it) => s + it.product.priceCents * it.quantity, 0)
  const order4 = await db.order.create({
    data: {
      orderNumber: 'LY-2026-0001233',
      userId: client2.id,
      storeId: store1.id,
      status: 'delivered',
      subtotalCents: order4Subtotal,
      commissionCents: Math.round(order4Subtotal * 0.06),
      totalCents: order4Subtotal,
      paymentMethod: 'on_place',
      paymentStatus: 'captured',
      qrCodeSecret: 'qr-' + Math.random().toString(36).slice(2, 12),
      pickupSlotStart: pastDate(20),
      pickupSlotEnd: pastDate(19),
      acceptedAt: pastDate(26),
      readyAt: pastDate(22),
      deliveredAt: pastDate(19),
      items: {
        create: order4Items.map(it => ({
          productId: it.product.id,
          quantity: it.quantity,
          unitPriceCents: it.product.priceCents,
          totalCents: it.product.priceCents * it.quantity,
        })),
      },
    },
  })

  // Historique de statut pour chaque commande
  for (const order of [order1, order2, order3, order4]) {
    await db.orderStatusHistory.create({
      data: { orderId: order.id, status: 'pending', createdAt: order.createdAt }
    })
    if (order.acceptedAt) {
      await db.orderStatusHistory.create({
        data: { orderId: order.id, status: 'accepted', createdAt: order.acceptedAt }
      })
    }
    if (order.readyAt) {
      await db.orderStatusHistory.create({
        data: { orderId: order.id, status: 'ready', createdAt: order.readyAt }
      })
    }
    if (order.deliveredAt) {
      await db.orderStatusHistory.create({
        data: { orderId: order.id, status: 'delivered', createdAt: order.deliveredAt }
      })
    }
  }

  // ============================================================
  // AVIS
  // ============================================================
  console.log('⭐ Création des avis...')
  await db.review.createMany({
    data: [
      { userId: client1.id, storeId: store1.id, rating: 5, comment: 'Service rapide, produits frais. Je recommande !' },
      { userId: client2.id, storeId: store1.id, rating: 4, comment: 'Bon accueil, mais attente un peu longue.' },
      { userId: client1.id, storeId: store3.id, rating: 5, comment: 'Tout était parfait, merci.' },
      { userId: client2.id, storeId: store2.id, rating: 5, comment: 'Large choix de produits.' },
    ],
  })

  console.log('✅ Seed terminé avec succès !')
  console.log(`   - 7 utilisateurs`)
  console.log(`   - 4 magasins`)
  console.log(`   - 8 catégories`)
  console.log(`   - ${products.length} produits`)
  console.log(`   - 4 commandes de démo`)
}

main()
  .catch((e) => {
    console.error('❌ Erreur seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
