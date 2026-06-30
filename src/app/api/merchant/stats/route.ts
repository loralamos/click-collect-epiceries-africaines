import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/merchant/stats?storeId=...
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const storeId = sp.get('storeId')

    if (!storeId) {
      return NextResponse.json({ error: 'storeId requis' }, { status: 400 })
    }

    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - 7)

    const [
      todayOrders,
      pendingOrders,
      readyOrders,
      weekOrders,
      totalOrders,
      products,
      lowStockProducts,
    ] = await Promise.all([
      db.order.count({ where: { storeId, createdAt: { gte: startOfDay } } }),
      db.order.count({ where: { storeId, status: 'pending' } }),
      db.order.count({ where: { storeId, status: 'ready' } }),
      db.order.findMany({
        where: { storeId, createdAt: { gte: startOfWeek } },
        select: { totalCents: true, status: true, createdAt: true },
      }),
      db.order.count({ where: { storeId } }),
      db.product.findMany({ where: { storeId }, select: { id: true, name: true, stock: true, lowStockThreshold: true, priceCents: true } }),
      db.product.findMany({
        where: { storeId, stock: { lte: 5 } },
        select: { id: true, name: true, stock: true, lowStockThreshold: true, imageUrl: true },
      }),
    ])

    const todayRevenue = weekOrders
      .filter(o => o.createdAt >= startOfDay)
      .reduce((s, o) => s + o.totalCents, 0)

    const weekRevenue = weekOrders.reduce((s, o) => s + o.totalCents, 0)

    // Top 5 produits (par nombre de commandes dans la semaine)
    const topProductsRaw = await db.orderItem.findMany({
      where: {
        order: { storeId, createdAt: { gte: startOfWeek } },
      },
      select: {
        quantity: true,
        totalCents: true,
        product: { select: { id: true, name: true, imageUrl: true } },
      },
      take: 100,
    })
    const topProductsMap = new Map<string, { name: string; imageUrl: string | null; count: number; revenue: number }>()
    for (const it of topProductsRaw) {
      const existing = topProductsMap.get(it.product.id) ?? { name: it.product.name, imageUrl: it.product.imageUrl, count: 0, revenue: 0 }
      existing.count += it.quantity
      existing.revenue += it.totalCents
      topProductsMap.set(it.product.id, existing)
    }
    const topProducts = Array.from(topProductsMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    // Commandes par jour sur 7 jours
    const ordersByDay = []
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(now)
      dayStart.setDate(now.getDate() - i)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(dayStart)
      dayEnd.setDate(dayStart.getDate() + 1)
      const dayOrders = await db.order.findMany({
        where: { storeId, createdAt: { gte: dayStart, lt: dayEnd } },
        select: { totalCents: true },
      })
      ordersByDay.push({
        date: dayStart.toISOString().split('T')[0],
        count: dayOrders.length,
        revenue: dayOrders.reduce((s, o) => s + o.totalCents, 0),
      })
    }

    return NextResponse.json({
      todayOrders,
      pendingOrders,
      readyOrders,
      todayRevenue,
      weekRevenue,
      totalOrders,
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      topProducts,
      ordersByDay,
    })
  } catch (error) {
    console.error('GET /api/merchant/stats error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
