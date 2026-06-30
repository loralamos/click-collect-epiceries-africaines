import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/products - liste filtrable
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const storeId = sp.get('storeId')
    const categoryId = sp.get('categoryId')
    const search = sp.get('search')
    const promoOnly = sp.get('promo') === 'true'
    const featuredOnly = sp.get('featured') === 'true'
    const limit = parseInt(sp.get('limit') ?? '100')

    const products = await db.product.findMany({
      where: {
        isActive: true,
        ...(storeId ? { storeId } : {}),
        ...(categoryId ? { categoryId } : {}),
        ...(promoOnly ? { isPromo: true } : {}),
        ...(featuredOnly ? { isFeatured: true } : {}),
        ...(search ? {
          OR: [
            { name: { contains: search } },
            { description: { contains: search } },
          ],
        } : {}),
      },
      include: {
        store: { select: { id: true, name: true, slug: true } },
        category: { select: { id: true, name: true, slug: true, iconUrl: true } },
      },
      take: limit,
      orderBy: [{ isFeatured: 'desc' }, { isPromo: 'desc' }, { name: 'asc' }],
    })

    return NextResponse.json({ products })
  } catch (error) {
    console.error('GET /api/products error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
