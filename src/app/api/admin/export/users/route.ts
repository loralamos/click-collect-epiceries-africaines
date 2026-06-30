import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/export/users - export CSV des utilisateurs
export async function GET() {
  try {
    const users = await db.user.findMany({
      include: {
        ownedStores: { select: { id: true, name: true } },
        orders: { select: { id: true, totalCents: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    const headers = [
      'ID', 'Nom', 'Email', 'Telephone', 'Role',
      'Nb Magasins', 'Nb Commandes', 'Total depense (EUR)',
      'Date inscription'
    ]

    const rows = users.map(u => [
      u.id,
      `"${u.fullName ?? 'N/A'}"`,
      u.email,
      u.phone ?? '',
      u.role,
      u.ownedStores.length.toString(),
      u.orders.length.toString(),
      (u.orders.reduce((s, o) => s + o.totalCents, 0) / 100).toFixed(2),
      u.createdAt.toISOString(),
    ])

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="utilisateurs-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('GET /api/admin/export/users error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
