import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/stats - statistiques globales plateforme
export async function GET() {
  try {
    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - 7)
    const startOfMonth = new Date(now)
    startOfMonth.setDate(now.getDate() - 30)

    const [
      totalStores,
      activeStores,
      totalUsers,
      totalClients,
      totalMerchants,
      totalProducts,
      totalOrders,
      todayOrders,
      weekOrders,
      monthOrders,
      pendingStores,
      pendingOrders,
    ] = await Promise.all([
      db.store.count(),
      db.store.count({ where: { isOpen: true } }),
      db.user.count(),
      db.user.count({ where: { role: 'client' } }),
      db.user.count({ where: { role: 'merchant' } }),
      db.product.count({ where: { isActive: true } }),
      db.order.count(),
      db.order.count({ where: { createdAt: { gte: startOfDay } } }),
      db.order.count({ where: { createdAt: { gte: startOfWeek } } }),
      db.order.count({ where: { createdAt: { gte: startOfMonth } } }),
      db.store.count({ where: { isOpen: false } }), // démo : on considère les fermés comme "à valider"
      db.order.count({ where: { status: 'pending' } }),
    ])

    // CA total
    const allOrders = await db.order.findMany({
      select: { totalCents: true, commissionCents: true, createdAt: true, status: true },
    })
    const totalRevenue = allOrders.reduce((s, o) => s + o.totalCents, 0)
    const totalCommission = allOrders.reduce((s, o) => s + (o.commissionCents ?? 0), 0)
    const todayRevenue = allOrders
      .filter(o => o.createdAt >= startOfDay)
      .reduce((s, o) => s + o.totalCents, 0)
    const weekRevenue = allOrders
      .filter(o => o.createdAt >= startOfWeek)
      .reduce((s, o) => s + o.totalCents, 0)
    const monthRevenue = allOrders
      .filter(o => o.createdAt >= startOfMonth)
      .reduce((s, o) => s + o.totalCents, 0)

    // CA par jour sur 14 jours
    const ordersByDay = []
    for (let i = 13; i >= 0; i--) {
      const dayStart = new Date(now)
      dayStart.setDate(now.getDate() - i)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(dayStart)
      dayEnd.setDate(dayStart.getDate() + 1)
      const dayOrders = allOrders.filter(o => o.createdAt >= dayStart && o.createdAt < dayEnd)
      ordersByDay.push({
        date: dayStart.toISOString().split('T')[0],
        count: dayOrders.length,
        revenue: dayOrders.reduce((s, o) => s + o.totalCents, 0),
        commission: dayOrders.reduce((s, o) => s + (o.commissionCents ?? 0), 0),
      })
    }

    // Top magasins par CA
    const storesWithOrders = await db.store.findMany({
      include: {
        orders: { select: { totalCents: true, commissionCents: true, createdAt: true, status: true } },
        _count: { select: { products: { where: { isActive: true } } } },
      },
    })
    const topStores = storesWithOrders
      .map(s => ({
        id: s.id,
        name: s.name,
        city: s.city,
        rating: s.rating,
        ordersCount: s.orders.length,
        revenue: s.orders.reduce((sum, o) => sum + o.totalCents, 0),
        commission: s.orders.reduce((sum, o) => sum + (o.commissionCents ?? 0), 0),
        productsCount: s._count.products,
        isOpen: s.isOpen,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // Répartition des statuts de commandes
    const ordersByStatus = {
      pending: allOrders.filter(o => o.status === 'pending').length,
      accepted: allOrders.filter(o => o.status === 'accepted').length,
      preparing: allOrders.filter(o => o.status === 'preparing').length,
      ready: allOrders.filter(o => o.status === 'ready').length,
      delivered: allOrders.filter(o => o.status === 'delivered').length,
      cancelled: allOrders.filter(o => o.status === 'cancelled' || o.status === 'no_show').length,
    }

    // Derniers magasins inscrits
    const recentStores = await db.store.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        name: true,
        city: true,
        rating: true,
        isOpen: true,
        createdAt: true,
        owner: { select: { fullName: true } },
        _count: { select: { products: { where: { isActive: true } } } },
      },
    })

    // Derniers utilisateurs inscrits
    const recentUsers = await db.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      },
    })

    return NextResponse.json({
      // Totaux
      totalStores,
      activeStores,
      pendingStores,
      totalUsers,
      totalClients,
      totalMerchants,
      totalProducts,
      totalOrders,
      pendingOrders,
      // CA
      totalRevenue,
      totalCommission,
      todayRevenue,
      weekRevenue,
      monthRevenue,
      todayOrders,
      weekOrders,
      monthOrders,
      // Graphiques
      ordersByDay,
      ordersByStatus,
      topStores,
      // Activité récente
      recentStores,
      recentUsers,
    })
  } catch (error) {
    console.error('GET /api/admin/stats error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
