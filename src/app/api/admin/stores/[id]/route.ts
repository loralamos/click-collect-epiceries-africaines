import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PATCH /api/admin/stores/[id] - mise à jour : isOpen (valider/suspendre), rating, etc.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const { isOpen, rating, name, description, phone, address, city, postalCode, adminId } = body

    const store = await db.store.update({
      where: { id },
      data: {
        ...(isOpen !== undefined && { isOpen }),
        ...(rating !== undefined && { rating }),
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(phone !== undefined && { phone }),
        ...(address !== undefined && { address }),
        ...(city !== undefined && { city }),
        ...(postalCode !== undefined && { postalCode }),
      },
      include: { owner: { select: { id: true, fullName: true, email: true } } },
    })

    // Audit log
    if (isOpen !== undefined && adminId) {
      await db.auditLog.create({
        data: {
          adminId,
          action: isOpen ? 'store_validate' : 'store_suspend',
          targetType: 'store',
          targetId: id,
          description: `${isOpen ? 'Validation' : 'Suspension'} du magasin ${store.name}`,
          metadata: JSON.stringify({ storeName: store.name, isOpen }),
        },
      })
    }

    return NextResponse.json({ store })
  } catch (error) {
    console.error('PATCH /api/admin/stores/[id] error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// DELETE /api/admin/stores/[id] - suppression (cascade)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const store = await db.store.findUnique({ where: { id }, select: { name: true } })
    await db.store.delete({ where: { id } })

    // Audit log
    const sp = req.nextUrl.searchParams
    const adminId = sp.get('adminId')
    if (adminId && store) {
      await db.auditLog.create({
        data: {
          adminId,
          action: 'store_delete',
          targetType: 'store',
          targetId: id,
          description: `Suppression du magasin ${store.name}`,
          metadata: JSON.stringify({ storeName: store.name }),
        },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/admin/stores/[id] error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
