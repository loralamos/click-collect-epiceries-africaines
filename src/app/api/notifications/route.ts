import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/notifications?recipientId=...&storeId=...&unreadOnly=true&limit=50
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const recipientId = sp.get('recipientId')
    const storeId = sp.get('storeId')
    const unreadOnly = sp.get('unreadOnly') === 'true'
    const limit = parseInt(sp.get('limit') ?? '50')

    if (!recipientId) {
      return NextResponse.json({ error: 'recipientId requis' }, { status: 400 })
    }

    const notifications = await db.notification.findMany({
      where: {
        recipientId,
        ...(storeId ? { storeId } : {}),
        ...(unreadOnly ? { isRead: false } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    const unreadCount = await db.notification.count({
      where: { recipientId, isRead: false },
    })

    return NextResponse.json({ notifications, unreadCount })
  } catch (error) {
    console.error('GET /api/notifications error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST /api/notifications - crée une notification (interne)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      recipientId, triggeredById, storeId, type,
      title, message, linkType, linkId, priority, metadata,
    } = body

    if (!recipientId || !type || !title || !message) {
      return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
    }

    const notification = await db.notification.create({
      data: {
        recipientId,
        triggeredById,
        storeId,
        type,
        title,
        message,
        linkType,
        linkId,
        priority: priority ?? 'normal',
        metadata,
      },
    })

    return NextResponse.json({ notification }, { status: 201 })
  } catch (error) {
    console.error('POST /api/notifications error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
