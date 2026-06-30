import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/notifications/mark-all-read - marquer toutes les notifications comme lues
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { recipientId, storeId } = body as { recipientId: string; storeId?: string }

    if (!recipientId) {
      return NextResponse.json({ error: 'recipientId requis' }, { status: 400 })
    }

    const result = await db.notification.updateMany({
      where: {
        recipientId,
        isRead: false,
        ...(storeId ? { storeId } : {}),
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    })

    return NextResponse.json({ updated: result.count })
  } catch (error) {
    console.error('POST /api/notifications/mark-all-read error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
