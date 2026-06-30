import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/merchant/promotions?storeId=...
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const storeId = sp.get('storeId')
    const activeOnly = sp.get('active') === 'true'

    if (!storeId) {
      return NextResponse.json({ error: 'storeId requis' }, { status: 400 })
    }

    const now = new Date()
    const promotions = await db.promotion.findMany({
      where: {
        storeId,
        ...(activeOnly ? {
          isActive: true,
          startsAt: { lte: now },
          endsAt: { gte: now },
        } : {}),
      },
      include: {
        product: { select: { id: true, name: true, imageUrl: true } },
        _count: { select: { usages: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ promotions })
  } catch (error) {
    console.error('GET /api/merchant/promotions error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST /api/merchant/promotions - crée une promotion
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      storeId, name, description, type, value,
      targetType, productId, categoryId,
      startsAt, endsAt, maxUsages,
    } = body

    if (!storeId || !name || !type || value === undefined || !startsAt || !endsAt) {
      return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
    }

    const promotion = await db.promotion.create({
      data: {
        storeId,
        name,
        description,
        type,
        value: parseFloat(value),
        targetType: targetType ?? 'all',
        productId: targetType === 'product' ? productId : null,
        categoryId: targetType === 'category' ? categoryId : null,
        startsAt: new Date(startsAt),
        endsAt: new Date(endsAt),
        maxUsages: maxUsages ?? 0,
      },
    })

    return NextResponse.json({ promotion }, { status: 201 })
  } catch (error) {
    console.error('POST /api/merchant/promotions error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
