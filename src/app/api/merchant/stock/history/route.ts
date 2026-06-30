import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/merchant/stock/history?storeId=...&productId=...&limit=...
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const storeId = sp.get('storeId')
    const productId = sp.get('productId')
    const limit = parseInt(sp.get('limit') ?? '50')

    if (!storeId) {
      return NextResponse.json({ error: 'storeId requis' }, { status: 400 })
    }

    const movements = await db.stockMovement.findMany({
      where: {
        storeId,
        ...(productId ? { productId } : {}),
      },
      include: {
        product: {
          select: { id: true, name: true, imageUrl: true, unit: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    return NextResponse.json({ movements })
  } catch (error) {
    console.error('GET /api/merchant/stock/history error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
