import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/tickets?status=...
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const status = sp.get('status')

    const tickets = await db.supportTicket.findMany({
      where: status ? { status } : {},
      include: {
        user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        replies: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ tickets })
  } catch (error) {
    console.error('GET /api/admin/tickets error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST /api/admin/tickets - crée un ticket (côté client normalement, mais OK pour admin)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { userId, category, priority, subject, message, orderId, storeId } = body

    if (!userId || !subject || !message) {
      return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
    }

    const ticket = await db.supportTicket.create({
      data: {
        userId,
        category: category ?? 'other',
        priority: priority ?? 'normal',
        subject,
        message,
        orderId,
        storeId,
      },
    })

    return NextResponse.json({ ticket }, { status: 201 })
  } catch (error) {
    console.error('POST /api/admin/tickets error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
