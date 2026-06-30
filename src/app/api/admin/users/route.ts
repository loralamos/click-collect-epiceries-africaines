import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/users - liste paginée et filtrable
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const role = sp.get('role')
    const search = sp.get('search')

    const users = await db.user.findMany({
      where: {
        ...(role ? { role } : {}),
        ...(search ? {
          OR: [
            { email: { contains: search } },
            { fullName: { contains: search } },
            { phone: { contains: search } },
          ],
        } : {}),
      },
      include: {
        ownedStores: { select: { id: true, name: true, city: true } },
        orders: { select: { id: true, totalCents: true, createdAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    const usersWithStats = users.map(u => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      phone: u.phone,
      role: u.role,
      avatarUrl: u.avatarUrl,
      createdAt: u.createdAt,
      // Statistiques dérivées
      storesCount: u.ownedStores.length,
      ordersCount: u.orders.length,
      totalSpent: u.role === 'client' ? u.orders.reduce((s, o) => s + o.totalCents, 0) : 0,
      ownedStores: u.ownedStores,
    }))

    return NextResponse.json({ users: usersWithStats })
  } catch (error) {
    console.error('GET /api/admin/users error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
