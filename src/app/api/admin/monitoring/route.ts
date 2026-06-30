import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/monitoring - monitoring plateforme temps réel
export async function GET() {
  try {
    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)
    const startOfHour = new Date(now)
    startOfHour.setMinutes(0, 0, 0)
    const startOf5Min = new Date(now)
    startOf5Min.setMinutes(now.getMinutes() - 5)

    const [
      totalStores,
      activeStores,
      pendingStores,
      totalUsers,
      totalOrders,
      todayOrders,
      ordersLast5Min,
      pendingOrders,
      totalProducts,
      totalNotifications,
      totalTickets,
      openTickets,
    ] = await Promise.all([
      db.store.count(),
      db.store.count({ where: { isOpen: true } }),
      db.store.count({ where: { isOpen: false } }),
      db.user.count(),
      db.order.count(),
      db.order.count({ where: { createdAt: { gte: startOfDay } } }),
      db.order.count({ where: { createdAt: { gte: startOf5Min } } }),
      db.order.count({ where: { status: 'pending' } }),
      db.product.count({ where: { isActive: true } }),
      db.notification.count(),
      db.supportTicket.count(),
      db.supportTicket.count({ where: { status: 'open' } }),
    ])

    // CA aujourd'hui
    const todayOrderRecords = await db.order.findMany({
      where: { createdAt: { gte: startOfDay } },
      select: { totalCents: true, commissionCents: true },
    })
    const todayRevenue = todayOrderRecords.reduce((s, o) => s + o.totalCents, 0)
    const todayCommission = todayOrderRecords.reduce((s, o) => s + (o.commissionCents ?? 0), 0)

    // Commandes par heure (24 dernières heures)
    const ordersByHour = []
    for (let i = 23; i >= 0; i--) {
      const hourStart = new Date(now)
      hourStart.setHours(now.getHours() - i, 0, 0, 0)
      const hourEnd = new Date(hourStart)
      hourEnd.setHours(hourStart.getHours() + 1)
      const count = await db.order.count({
        where: { createdAt: { gte: hourStart, lt: hourEnd } },
      })
      ordersByHour.push({
        hour: hourStart.getHours(),
        count,
      })
    }

    // Santé système (simulé)
    const systemHealth = {
      status: 'operational', // operational | degraded | down
      uptime: '99.98%',
      responseTime: Math.floor(Math.random() * 50 + 80), // ms
      errorRate: parseFloat((Math.random() * 0.5).toFixed(2)),
      lastIncident: null,
    }

    // Top magasins par activité aujourd'hui
    const topStoresToday = await db.store.findMany({
      include: {
        orders: {
          where: { createdAt: { gte: startOfDay } },
          select: { id: true, totalCents: true, status: true },
        },
      },
      take: 5,
    })
    const topStoresActivity = topStoresToday
      .map(s => ({
        id: s.id,
        name: s.name,
        city: s.city,
        ordersToday: s.orders.length,
        revenue: s.orders.reduce((sum, o) => sum + o.totalCents, 0),
        pending: s.orders.filter(o => o.status === 'pending').length,
      }))
      .filter(s => s.ordersToday > 0)
      .sort((a, b) => b.ordersToday - a.ordersToday)

    return NextResponse.json({
      timestamp: now.toISOString(),
      // Totaux
      totalStores,
      activeStores,
      pendingStores,
      totalUsers,
      totalOrders,
      totalProducts,
      totalNotifications,
      totalTickets,
      openTickets,
      // Temps réel
      todayOrders,
      ordersLast5Min,
      pendingOrders,
      todayRevenue,
      todayCommission,
      // Graphiques
      ordersByHour,
      // Santé
      systemHealth,
      // Top activité
      topStoresActivity,
    })
  } catch (error) {
    console.error('GET /api/admin/monitoring error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
