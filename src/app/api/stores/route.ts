import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/stores - liste tous les magasins
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams
    const withProducts = searchParams.get('withProducts') === 'true'

    const stores = await db.store.findMany({
      include: {
        hours: true,
        ...(withProducts ? {
          products: {
            where: { isActive: true },
            select: { id: true, name: true, priceCents: true, imageUrl: true, isPromo: true, isFeatured: true },
          },
        } : {}),
      },
      orderBy: { rating: 'desc' },
    })

    return NextResponse.json({ stores })
  } catch (error) {
    console.error('GET /api/stores error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
