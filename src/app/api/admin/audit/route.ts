import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/audit - journal d'audit paginé
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const limit = parseInt(sp.get('limit') ?? '100')
    const adminId = sp.get('adminId')
    const action = sp.get('action')

    const logs = await db.auditLog.findMany({
      where: {
        ...(adminId ? { adminId } : {}),
        ...(action ? { action } : {}),
      },
      include: {
        admin: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    })

    return NextResponse.json({ logs })
  } catch (error) {
    console.error('GET /api/admin/audit error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST /api/admin/audit - crée une entrée d'audit
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { adminId, action, targetType, targetId, description, metadata, ipAddress } = body

    if (!adminId || !action || !description) {
      return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
    }

    const log = await db.auditLog.create({
      data: {
        adminId,
        action,
        targetType: targetType ?? 'system',
        targetId,
        description,
        metadata: metadata ? JSON.stringify(metadata) : null,
        ipAddress,
      },
    })

    return NextResponse.json({ log }, { status: 201 })
  } catch (error) {
    console.error('POST /api/admin/audit error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
