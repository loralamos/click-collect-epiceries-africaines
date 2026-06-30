import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/export/orders - export CSV des commandes
export async function GET() {
  try {
    const orders = await db.order.findMany({
      include: {
        store: { select: { name: true } },
        user: { select: { fullName: true, email: true, phone: true } },
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    })

    const headers = [
      'Numero', 'Date', 'Magasin', 'Client', 'Email', 'Telephone',
      'Statut', 'Paiement', 'Statut Paiement', 'Nb Articles', 'Sous-total (EUR)',
      'Commission (EUR)', 'Total (EUR)', 'Creneau retrait', 'Acceptee le', 'Prete le', 'Recuperee le'
    ]

    const rows = orders.map(o => [
      o.orderNumber,
      o.createdAt.toISOString(),
      `"${o.store?.name ?? 'N/A'}"`,
      `"${o.user?.fullName ?? 'N/A'}"`,
      o.user?.email ?? '',
      o.user?.phone ?? '',
      o.status,
      o.paymentMethod,
      o.paymentStatus,
      (o.items?.length ?? 0).toString(),
      (o.subtotalCents / 100).toFixed(2),
      (o.commissionCents / 100).toFixed(2),
      (o.totalCents / 100).toFixed(2),
      `${o.pickupSlotStart.toISOString()} - ${o.pickupSlotEnd.toISOString()}`,
      o.acceptedAt?.toISOString() ?? '',
      o.readyAt?.toISOString() ?? '',
      o.deliveredAt?.toISOString() ?? '',
    ])

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="commandes-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('GET /api/admin/export/orders error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
