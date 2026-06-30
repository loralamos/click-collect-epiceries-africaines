'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Mail, Send, Users, Store, User, CheckCircle2 } from 'lucide-react'

export function EmailView() {
  const pushToast = useAppStore((s) => s.pushToast)
  const [stores, setStores] = useState<any[]>([])
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ sent: number; recipients: any[] } | null>(null)

  const [form, setForm] = useState({
    subject: '',
    message: '',
    targetRole: 'all',
    storeIds: [] as string[],
  })

  useEffect(() => {
    fetch('/api/stores').then(r => r.json()).then(d => setStores(d.stores ?? []))
  }, [])

  const handleSend = async () => {
    if (!form.subject || !form.message) {
      pushToast('Sujet et message requis', 'error')
      return
    }
    setSending(true)
    try {
      const res = await fetch('/api/admin/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: form.subject,
          message: form.message,
          targetRole: form.targetRole === 'all' ? undefined : form.targetRole,
          storeIds: form.targetRole === 'stores' ? form.storeIds : undefined,
        }),
      })
      if (!res.ok) throw new Error('Erreur')
      const data = await res.json()
      setResult({ sent: data.sent, recipients: data.recipients })
      pushToast(`Email envoyé à ${data.sent} destinataire(s)`, 'success')
    } catch {
      pushToast('Erreur envoi email', 'error')
    } finally {
      setSending(false)
    }
  }

  const estimatedRecipients = form.targetRole === 'stores' ? form.storeIds.length : null

  return (
    <div className="space-y-4 max-w-3xl">
      {/* Header */}
      <Card className="p-4 bg-gradient-warm text-white border-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold">Email de masse</p>
            <p className="text-xs opacity-90">Communiquez avec tous les commerçants, clients ou une sélection</p>
          </div>
        </div>
      </Card>

      {/* Formulaire */}
      <Card className="p-4 space-y-4">
        <div>
          <Label>Destinataires</Label>
          <Select value={form.targetRole} onValueChange={(v) => setForm({ ...form, targetRole: v, storeIds: [] })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <span className="flex items-center gap-2"><Users className="w-3.5 h-3.5" /> Tous les utilisateurs</span>
              </SelectItem>
              <SelectItem value="merchant">
                <span className="flex items-center gap-2"><Store className="w-3.5 h-3.5" /> Tous les commerçants</span>
              </SelectItem>
              <SelectItem value="client">
                <span className="flex items-center gap-2"><User className="w-3.5 h-3.5" /> Tous les clients</span>
              </SelectItem>
              <SelectItem value="stores">
                <span className="flex items-center gap-2"><Store className="w-3.5 h-3.5" /> Magasins spécifiques</span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {form.targetRole === 'stores' && (
          <div>
            <Label>Magasins ciblés ({form.storeIds.length} sélectionné{form.storeIds.length > 1 ? 's' : ''})</Label>
            <div className="max-h-40 overflow-y-auto border border-border rounded-md p-2 space-y-1 mt-1">
              {stores.map(s => (
                <label key={s.id} className="flex items-center gap-2 p-1.5 hover:bg-muted rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.storeIds.includes(s.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setForm({ ...form, storeIds: [...form.storeIds, s.id] })
                      } else {
                        setForm({ ...form, storeIds: form.storeIds.filter(id => id !== s.id) })
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <span className="text-sm flex-1">{s.name}</span>
                  <span className="text-[10px] text-muted-foreground">{s.city}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div>
          <Label>Sujet</Label>
          <Input
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Ex : Mise à jour importante de la plateforme"
          />
        </div>

        <div>
          <Label>Message</Label>
          <textarea
            className="w-full p-2 bg-background border border-input rounded-md text-sm min-h-[150px] mt-1"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Bonjour,

Nous vous informons d'une importante mise à jour...

Cordialement,
L'équipe Click & Collect"
          />
        </div>

        {/* Aperçu destinataires */}
        {estimatedRecipients !== null && estimatedRecipients > 0 && (
          <Card className="p-3 bg-muted">
            <p className="text-xs">
              <strong>{estimatedRecipients}</strong> destinataire(s) estimé(s)
            </p>
          </Card>
        )}

        <Button
          className="w-full h-12"
          onClick={handleSend}
          disabled={sending || !form.subject || !form.message}
        >
          {sending ? (
            <>Envoi en cours...</>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" /> Envoyer l'email
            </>
          )}
        </Button>
      </Card>

      {/* Résultat */}
      {result && (
        <Card className="p-4 bg-savane/5 border-savane/30">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-5 h-5 text-savane" style={{ color: '#4D7C57' }} />
            <p className="text-sm font-bold">Email envoyé avec succès</p>
            <Badge className="ml-auto bg-savane text-white" style={{ background: '#4D7C57' }}>{result.sent} envoyés</Badge>
          </div>
          <p className="text-xs text-muted-foreground mb-2">Aperçu des destinataires (10 premiers) :</p>
          <div className="space-y-1">
            {result.recipients.map((r, i) => (
              <div key={i} className="text-xs bg-muted rounded p-2">
                <span className="font-medium">{r.fullName ?? 'N/A'}</span>
                <span className="text-muted-foreground"> · {r.email}</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 italic">
            ⚠️ En production, l'envoi réel se ferait via SendGrid/Postmark. Ici c'est une simulation.
          </p>
        </Card>
      )}
    </div>
  )
}
