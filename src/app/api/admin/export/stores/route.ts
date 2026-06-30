import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/export/stores - export CSV des magasins
export async function GET() {
  try {
    const stores = await db.store.findMany({
      include: {
        owner: { select: { fullName: true, email: true, phone: true } },
        _count: { select: { products: { where: { isActive: true } }, orders: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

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
          deliveredCount: orders.filter(o => o.status === 'delivered').length,
        }
      })
    )

    const headers = [
      'ID', 'Nom', 'Slug', 'Description', 'Adresse', 'Ville', 'Code Postal',
      'Telephone', 'WhatsApp', 'Note', 'Nb Avis', 'Statut',
      'Proprietaire', 'Email proprietaire', 'Tel proprietaire',
      'Nb Produits', 'Nb Commandes', 'CA Total (EUR)', 'Commandes livrees', 'Date inscription'
    ]

    const rows = storesWithRevenue.map(s => [
      s.id,
      `"${s.name.replace(/"/g, '""')}"`,
      s.slug,
      `"${s.description.replace(/"/g, '""')}"`,
      `"${s.address.replace(/"/g, '""')}"`,
      s.city,
      s.postalCode,
      s.phone,
      s.whatsapp ?? '',
      s.rating.toString(),
      s.reviewsCount.toString(),
      s.isOpen ? 'Actif' : 'Suspendu',
      `"${s.owner.fullName ?? 'N/A'}"`,
      s.owner.email,
      s.owner.phone ?? '',
      s._count.products.toString(),
      s.ordersCount.toString(),
      (s.revenue / 100).toFixed(2),
      s.deliveredCount.toString(),
      s.createdAt.toISOString(),
    ])

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="magasins-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('GET /api/admin/export/stores error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
