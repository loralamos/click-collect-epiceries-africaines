import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/merchant/stock - ajuste le stock d'un produit
// Body: { productId, action: 'restock'|'loss'|'adjustment'|'set', quantity, reason?, userId?, storeId? }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { productId, action, quantity, reason, userId, storeId } = body as {
      productId: string
      action: 'restock' | 'loss' | 'adjustment' | 'set'
      quantity: number
      reason?: string
      userId?: string
      storeId?: string
    }

    if (!productId || !action || quantity === undefined) {
      return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
    }

    // Vérifier que le produit existe et récupérer le storeId
    const product = await db.product.findUnique({
      where: { id: productId },
      select: { id: true, stock: true, storeId: true, name: true },
    })

    if (!product) {
      return NextResponse.json({ error: 'Produit introuvable' }, { status: 404 })
    }

    const previousStock = product.stock
    let newStock = previousStock
    let quantityChange = 0

    switch (action) {
      case 'restock':
        // Ajout de quantité (réappro)
        quantityChange = Math.abs(quantity)
        newStock = previousStock + quantityChange
        break
      case 'loss':
        // Retrait (perte, casse)
        quantityChange = -Math.abs(quantity)
        newStock = Math.max(0, previousStock + quantityChange)
        break
      case 'adjustment':
        // Ajustement relatif (positif ou négatif selon signe de quantity)
        quantityChange = quantity
        newStock = Math.max(0, previousStock + quantityChange)
        break
      case 'set':
        // Définir une valeur exacte (correction d'inventaire)
        newStock = Math.max(0, Math.floor(quantity))
        quantityChange = newStock - previousStock
        break
      default:
        return NextResponse.json({ error: 'Action invalide' }, { status: 400 })
    }

    // Transaction atomique : update product + create movement
    const [updatedProduct, movement] = await db.$transaction([
      db.product.update({
        where: { id: productId },
        data: { stock: newStock },
      }),
      db.stockMovement.create({
        data: {
          productId,
          storeId: storeId ?? product.storeId,
          type: action,
          quantityChange,
          previousStock,
          newStock,
          reason: reason ?? null,
          userId: userId ?? null,
        },
      }),
    ])

    return NextResponse.json({
      product: updatedProduct,
      movement,
      message: `Stock mis à jour : ${previousStock} → ${newStock} (${quantityChange >= 0 ? '+' : ''}${quantityChange})`,
    })
  } catch (error) {
    console.error('POST /api/merchant/stock error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// GET /api/merchant/stock?storeId=... - liste des produits avec stock et alertes
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const storeId = sp.get('storeId')
    const filter = sp.get('filter') // 'all' | 'low' | 'out'

    if (!storeId) {
      return NextResponse.json({ error: 'storeId requis' }, { status: 400 })
    }

    const products = await db.product.findMany({
      where: {
        storeId,
        ...(filter === 'low' ? { stock: { lte: 5 } } : {}),
        ...(filter === 'out' ? { stock: 0 } : {}),
      },
      select: {
        id: true,
        name: true,
        slug: true,
        priceCents: true,
        stock: true,
        lowStockThreshold: true,
        unit: true,
        imageUrl: true,
        isPromo: true,
        isActive: true,
        category: { select: { name: true, iconUrl: true } },
      },
      orderBy: [{ stock: 'asc' }, { name: 'asc' }],
    })

    // Statistiques de stock
    const stats = {
      total: products.length,
      lowStock: products.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold).length,
      outOfStock: products.filter(p => p.stock === 0).length,
      inStock: products.filter(p => p.stock > p.lowStockThreshold).length,
    }

    return NextResponse.json({ products, stats })
  } catch (error) {
    console.error('GET /api/merchant/stock error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
