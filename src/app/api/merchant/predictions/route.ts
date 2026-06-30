import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/merchant/predictions?storeId=...
// Calcule les prédictions de rupture de stock basées sur l'historique des ventes
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const storeId = sp.get('storeId')

    if (!storeId) {
      return NextResponse.json({ error: 'storeId requis' }, { status: 400 })
    }

    // Récupère tous les produits du magasin
    const products = await db.product.findMany({
      where: { storeId },
      select: {
        id: true,
        name: true,
        stock: true,
        lowStockThreshold: true,
        unit: true,
        imageUrl: true,
        priceCents: true,
      },
    })

    // Récupère tous les mouvements de stock de type "order_sale" des 30 derniers jours
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const salesMovements = await db.stockMovement.findMany({
      where: {
        storeId,
        type: 'order_sale',
        createdAt: { gte: thirtyDaysAgo },
      },
      select: {
        productId: true,
        quantityChange: true, // négatif
        createdAt: true,
      },
    })

    // Calcule la consommation quotidienne par produit
    const consumptionByProduct = new Map<string, { totalSold: number; daysWithSales: number; lastSale: Date | null }>()

    for (const m of salesMovements) {
      const existing = consumptionByProduct.get(m.productId) ?? { totalSold: 0, daysWithSales: 0, lastSale: null }
      existing.totalSold += Math.abs(m.quantityChange)
      existing.daysWithSales += 1
      if (!existing.lastSale || m.createdAt > existing.lastSale) {
        existing.lastSale = m.createdAt
      }
      consumptionByProduct.set(m.productId, existing)
    }

    // Génère les prédictions
    const predictions = products.map(product => {
      const consumption = consumptionByProduct.get(product.id)
      const totalSold = consumption?.totalSold ?? 0
      const dailyAvg = totalSold / 30 // moyenne sur 30 jours
      const daysUntilStockout = dailyAvg > 0 ? Math.floor(product.stock / dailyAvg) : 999
      const predictedStockoutDate = dailyAvg > 0 && daysUntilStockout < 60
        ? new Date(Date.now() + daysUntilStockout * 24 * 60 * 60 * 1000)
        : null

      // Score de confiance basé sur le nombre de ventes
      const confidenceScore = Math.min(1, totalSold / 10) // 10+ ventes = confiance max

      // Recommandation
      let recommendation: 'restock_now' | 'monitor' | 'ok' = 'ok'
      if (product.stock === 0) {
        recommendation = 'restock_now'
      } else if (daysUntilStockout <= 3 && dailyAvg > 0) {
        recommendation = 'restock_now'
      } else if (daysUntilStockout <= 7 && dailyAvg > 0) {
        recommendation = 'monitor'
      } else if (product.stock <= product.lowStockThreshold) {
        recommendation = 'monitor'
      }

      return {
        productId: product.id,
        name: product.name,
        stock: product.stock,
        unit: product.unit,
        imageUrl: product.imageUrl,
        priceCents: product.priceCents,
        dailyConsumption: parseFloat(dailyAvg.toFixed(2)),
        totalSold30d: totalSold,
        daysUntilStockout: dailyAvg > 0 ? daysUntilStockout : null,
        predictedStockoutDate: predictedStockoutDate?.toISOString() ?? null,
        confidenceScore: parseFloat(confidenceScore.toFixed(2)),
        recommendation,
        lowStockThreshold: product.lowStockThreshold,
      }
    })

    // Tri : ruptures imminentes en premier
    predictions.sort((a, b) => {
      const aDays = a.daysUntilStockout ?? 999
      const bDays = b.daysUntilStockout ?? 999
      return aDays - bDays
    })

    // Statistiques
    const stats = {
      total: predictions.length,
      restockNow: predictions.filter(p => p.recommendation === 'restock_now').length,
      monitor: predictions.filter(p => p.recommendation === 'monitor').length,
      ok: predictions.filter(p => p.recommendation === 'ok').length,
    }

    return NextResponse.json({ predictions, stats })
  } catch (error) {
    console.error('GET /api/merchant/predictions error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
