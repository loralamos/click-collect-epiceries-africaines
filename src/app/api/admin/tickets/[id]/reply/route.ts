import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/admin/tickets/[id]/reply - répondre à un ticket
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const { authorId, message } = body

    if (!authorId || !message) {
      return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
    }

    const reply = await db.ticketReply.create({
      data: {
        ticketId: id,
        authorId,
        authorRole: 'admin',
        message,
      },
    })

    // Met à jour le statut du ticket
    await db.supportTicket.update({
      where: { id },
      data: { status: 'in_progress' },
    })

    return NextResponse.json({ reply }, { status: 201 })
  } catch (error) {
    console.error('POST /api/admin/tickets/[id]/reply error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
