import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/stores/[id] - détail d'un magasin avec produits
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const store = await db.store.findUnique({
      where: { id },
      include: {
        hours: { orderBy: { dayOfWeek: 'asc' } },
        products: {
          where: { isActive: true },
          include: { category: true },
          orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
        },
        owner: { select: { fullName: true } },
      },
    })

    if (!store) {
      return NextResponse.json({ error: 'Magasin introuvable' }, { status: 404 })
    }

    return NextResponse.json({ store })
  } catch (error) {
    console.error('GET /api/stores/[id] error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
