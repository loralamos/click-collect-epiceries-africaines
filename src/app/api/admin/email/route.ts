import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/admin/email - envoie un email de masse (simulé)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { subject, message, targetRole, targetCity, storeIds } = body as {
      subject: string
      message: string
      targetRole?: 'all' | 'client' | 'merchant'
      targetCity?: string
      storeIds?: string[]
    }

    if (!subject || !message) {
      return NextResponse.json({ error: 'Sujet et message requis' }, { status: 400 })
    }

    // Récupère les destinataires
    let recipients: { email: string; fullName: string | null }[] = []

    if (targetRole && targetRole !== 'all') {
      const users = await db.user.findMany({
        where: { role: targetRole },
        select: { email: true, fullName: true },
      })
      recipients = users
    } else if (storeIds && storeIds.length > 0) {
      const storeOwners = await db.store.findMany({
        where: { id: { in: storeIds } },
        include: { owner: { select: { email: true, fullName: true } } },
      })
      recipients = storeOwners.map(s => ({ email: s.owner.email, fullName: s.owner.fullName }))
    } else {
      const users = await db.user.findMany({
        select: { email: true, fullName: true },
      })
      recipients = users
    }

    // Simulation envoi (en prod : SendGrid / Postmark)
    // On log dans la console pour la démo
    console.log(`📧 EMAIL DE MASSE - ${recipients.length} destinataires`)
    console.log(`   Sujet: ${subject}`)
    console.log(`   Message: ${message.substring(0, 100)}...`)

    return NextResponse.json({
      success: true,
      sent: recipients.length,
      recipients: recipients.slice(0, 10), // 10 premiers pour aperçu
      message: `Email simulé envoyé à ${recipients.length} destinataire(s)`,
    })
  } catch (error) {
    console.error('POST /api/admin/email error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
