import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/orders/[id] - détail d'une commande
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const order = await db.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: { select: { id: true, name: true, imageUrl: true, unit: true, priceCents: true } } } },
        store: true,
        user: { select: { id: true, fullName: true, phone: true, avatarUrl: true } },
        history: { orderBy: { createdAt: 'asc' } },
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 })
    }

    return NextResponse.json({ order })
  } catch (error) {
    console.error('GET /api/orders/[id] error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// PATCH /api/orders/[id] - met à jour le statut d'une commande
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const { status, note } = body as { status: string; note?: string }

    const validStatuses = ['pending', 'accepted', 'preparing', 'ready', 'delivered', 'cancelled', 'no_show']
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Statut invalide' }, { status: 400 })
    }

    const now = new Date()
    const updateData: Record<string, unknown> = { status }
    if (status === 'accepted') updateData.acceptedAt = now
    if (status === 'preparing') updateData.acceptedAt = updateData.acceptedAt ?? now
    if (status === 'ready') updateData.readyAt = now
    if (status === 'delivered') {
      updateData.deliveredAt = now
      updateData.paymentStatus = 'captured'
    }
    if (status === 'cancelled' || status === 'no_show') {
      updateData.cancelledAt = now
    }

    const order = await db.order.update({
      where: { id },
      data: {
        ...updateData,
        history: {
          create: { status, note },
        },
      },
      include: {
        items: { include: { product: true } },
        store: true,
      },
    })

    // Générer notification pour le client
    const clientNotifications: Record<string, { type: string; title: string; message: string; priority: string }> = {
      accepted: {
        type: 'order_accepted',
        title: '✅ Commande acceptée',
        message: `${order.store.name} a accepté votre commande ${order.orderNumber}`,
        priority: 'normal',
      },
      preparing: {
        type: 'order_preparing',
        title: '👨‍🍳 En préparation',
        message: `Votre commande ${order.orderNumber} est en cours de préparation`,
        priority: 'normal',
      },
      ready: {
        type: 'order_ready',
        title: '🔔 Commande prête !',
        message: `Votre commande ${order.orderNumber} est prête. Vous pouvez la retirer au magasin.`,
        priority: 'urgent',
      },
      delivered: {
        type: 'order_delivered',
        title: '📦 Commande récupérée',
        message: `Merci ! Votre commande ${order.orderNumber} a bien été retirée. Laissez un avis.`,
        priority: 'low',
      },
      cancelled: {
        type: 'order_cancelled',
        title: '❌ Commande annulée',
        message: `Votre commande ${order.orderNumber} a été annulée. Vous serez remboursé.`,
        priority: 'high',
      },
      no_show: {
        type: 'order_cancelled',
        title: '⏰ Commande non récupérée',
        message: `Votre commande ${order.orderNumber} n'a pas été retirée dans les délais.`,
        priority: 'high',
      },
    }

    const notifConfig = clientNotifications[status]
    if (notifConfig) {
      try {
        await db.notification.create({
          data: {
            recipientId: order.userId,
            storeId: order.storeId,
            type: notifConfig.type,
            title: notifConfig.title,
            message: notifConfig.message,
            linkType: 'order',
            linkId: order.id,
            priority: notifConfig.priority,
            metadata: JSON.stringify({ orderNumber: order.orderNumber, status }),
          },
        })
      } catch (e) {
        console.error('Notification client échec:', e)
      }
    }

    return NextResponse.json({ order })
  } catch (error) {
    console.error('PATCH /api/orders/[id] error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
