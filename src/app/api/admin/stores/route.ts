import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/stores - liste tous les magasins avec stats détaillées
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const search = sp.get('search')

    const stores = await db.store.findMany({
      where: search ? {
        OR: [
          { name: { contains: search } },
          { city: { contains: search } },
          { postalCode: { contains: search } },
        ],
      } : {},
      include: {
        owner: { select: { id: true, fullName: true, email: true, phone: true } },
        hours: true,
        _count: {
          select: {
            products: { where: { isActive: true } },
            orders: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Calcul CA par magasin
    const storesWithRevenue = await Promise.all(
      stores.map(async (store) => {
        const orders = await db.order.findMany({
          where: { storeId: store.id },
          select: { totalCents: true, status: true, createdAt: true },
        })
        return {
          ...store,
          revenue: orders.reduce((s, o) => s + o.totalCents, 0),
          ordersCount: orders.length,
          pendingOrdersCount: orders.filter(o => o.status === 'pending').length,
        }
      })
    )

    return NextResponse.json({ stores: storesWithRevenue })
  } catch (error) {
    console.error('GET /api/admin/stores error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
