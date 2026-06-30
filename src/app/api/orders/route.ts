import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/orders - liste filtrable par storeId, userId, status
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const storeId = sp.get('storeId')
    const userId = sp.get('userId')
    const status = sp.get('status')

    const orders = await db.order.findMany({
      where: {
        ...(storeId ? { storeId } : {}),
        ...(userId ? { userId } : {}),
        ...(status ? { status } : {}),
      },
      include: {
        items: { include: { product: { select: { id: true, name: true, imageUrl: true, unit: true } } } },
        store: { select: { id: true, name: true, logoUrl: true, address: true, phone: true } },
        user: { select: { id: true, fullName: true, phone: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error('GET /api/orders error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST /api/orders - crée une nouvelle commande
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { userId, storeId, items, pickupSlotStart, pickupSlotEnd, paymentMethod, notesClient } = body as {
      userId: string
      storeId: string
      items: { productId: string; quantity: number }[]
      pickupSlotStart: string
      pickupSlotEnd: string
      paymentMethod?: string
      notesClient?: string
    }

    if (!userId || !storeId || !items?.length) {
      return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
    }

    // Récupérer les produits pour calculer le total
    const products = await db.product.findMany({
      where: { id: { in: items.map(i => i.productId) } },
    })

    const orderItems = items.map(it => {
      const product = products.find(p => p.id === it.productId)
      if (!product) throw new Error(`Produit ${it.productId} introuvable`)
      return {
        productId: it.productId,
        quantity: it.quantity,
        unitPriceCents: product.priceCents,
        totalCents: product.priceCents * it.quantity,
      }
    })

    const subtotalCents = orderItems.reduce((s, it) => s + it.totalCents, 0)
    const commissionCents = Math.round(subtotalCents * 0.06)

    // Génère un numéro de commande
    const orderCount = await db.order.count()
    const orderNumber = `LY-2026-${String(orderCount + 1237).padStart(7, '0')}`

    const order = await db.order.create({
      data: {
        orderNumber,
        userId,
        storeId,
        status: 'pending',
        subtotalCents,
        commissionCents,
        totalCents: subtotalCents,
        paymentMethod: paymentMethod ?? 'stripe',
        paymentStatus: 'requires_capture',
        qrCodeSecret: 'qr-' + Math.random().toString(36).slice(2, 12),
        notesClient,
        pickupSlotStart: new Date(pickupSlotStart),
        pickupSlotEnd: new Date(pickupSlotEnd),
        items: { create: orderItems },
        history: {
          create: { status: 'pending' },
        },
      },
      include: {
        items: { include: { product: true } },
        store: true,
      },
    })

    // Décrémenter le stock et tracer le mouvement
    for (const it of items) {
      const product = products.find(p => p.id === it.productId)
      if (!product) continue
      const previousStock = product.stock
      const newStock = Math.max(0, previousStock - it.quantity)
      await db.product.update({
        where: { id: it.productId },
        data: { stock: { decrement: it.quantity } },
      })
      await db.stockMovement.create({
        data: {
          productId: it.productId,
          storeId,
          type: 'order_sale',
          quantityChange: -it.quantity,
          previousStock,
          newStock,
          reason: `Commande ${order.orderNumber}`,
          orderId: order.id,
        },
      })

      // Alerte stock bas automatique
      if (newStock > 0 && newStock <= product.lowStockThreshold) {
        await db.notification.create({
          data: {
            recipientId: order.store.ownerId ?? '',
            storeId,
            type: 'low_stock',
            title: 'Stock bas',
            message: `${product.name} : ${newStock} unités restantes (seuil ${product.lowStockThreshold})`,
            linkType: 'product',
            linkId: product.id,
            priority: 'high',
          },
        }).catch(() => {}) // best-effort
      } else if (newStock === 0) {
        await db.notification.create({
          data: {
            recipientId: order.store.ownerId ?? '',
            storeId,
            type: 'out_of_stock',
            title: 'Rupture de stock',
            message: `${product.name} est en rupture de stock`,
            linkType: 'product',
            linkId: product.id,
            priority: 'urgent',
          },
        }).catch(() => {})
      }
    }

    // Notification nouvelle commande pour le commerçant
    const store = await db.store.findUnique({
      where: { id: storeId },
      select: { ownerId: true, name: true },
    })
    if (store?.ownerId) {
      await db.notification.create({
        data: {
          recipientId: store.ownerId,
          triggeredById: userId,
          storeId,
          type: 'new_order',
          title: '🎉 Nouvelle commande !',
          message: `Commande ${order.orderNumber} - ${order.items.length} article(s) - ${order.totalCents / 100}€`,
          linkType: 'order',
          linkId: order.id,
          priority: 'urgent',
          metadata: JSON.stringify({
            orderNumber: order.orderNumber,
            total: order.totalCents,
            itemCount: order.items.length,
          }),
        },
      })
    }

    return NextResponse.json({ order }, { status: 201 })
  } catch (error) {
    console.error('POST /api/orders error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
