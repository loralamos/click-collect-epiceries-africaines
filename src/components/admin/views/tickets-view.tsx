'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { timeAgo } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LifeBuoy, Search, MessageSquare, Clock, CheckCircle2, AlertCircle, Send } from 'lucide-react'

type Ticket = {
  id: string
  category: string
  priority: string
  subject: string
  message: string
  status: string
  createdAt: string
  updatedAt: string
  user: { id: string; fullName: string | null; email: string; avatarUrl: string | null }
  replies: { id: string; authorId: string; authorRole: string; message: string; createdAt: string }[]
}

const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  low: { label: 'Basse', color: 'bg-gray-100 text-gray-700' },
  normal: { label: 'Normale', color: 'bg-blue-100 text-blue-700' },
  high: { label: 'Haute', color: 'bg-orange-100 text-orange-700' },
  urgent: { label: 'Urgente', color: 'bg-red-100 text-red-700' },
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  open: { label: 'Ouvert', color: 'bg-blue-100 text-blue-700', icon: AlertCircle },
  in_progress: { label: 'En cours', color: 'bg-orange-100 text-orange-700', icon: Clock },
  resolved: { label: 'Résolu', color: 'bg-savane/10 text-savane', icon: CheckCircle2 },
  closed: { label: 'Fermé', color: 'bg-gray-100 text-gray-700', icon: CheckCircle2 },
}

const CATEGORY_LABELS: Record<string, string> = {
  order: 'Commande',
  product: 'Produit',
  payment: 'Paiement',
  account: 'Compte',
  bug: 'Bug technique',
  other: 'Autre',
}

export function TicketsView() {
  const pushToast = useAppStore((s) => s.pushToast)
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const [loading, setLoading] = useState(true)

  const loadTickets = () => {
    setLoading(true)
    fetch('/api/admin/tickets')
      .then(r => r.json())
      .then(data => {
        setTickets(data.tickets ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    loadTickets()
  }, [])

  const filtered = tickets.filter(t => {
    if (search && !t.subject.toLowerCase().includes(search.toLowerCase()) && !t.user.fullName?.toLowerCase().includes(search.toLowerCase())) return false
    if (filterStatus !== 'all' && t.status !== filterStatus) return false
    return true
  })

  const selectedTicket = tickets.find(t => t.id === selectedId)

  const handleReply = async () => {
    if (!selectedTicket || !reply.trim()) return
    try {
      const res = await fetch(`/api/admin/tickets/${selectedTicket.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: 'cmqzlaoyj0006qftnui3t8x8n', // admin user id (démo)
          message: reply,
        }),
      })
      if (!res.ok) throw new Error('Erreur')
      const data = await res.json()
      setTickets(prev => prev.map(t => t.id === selectedTicket.id ? {
        ...t,
        status: 'in_progress',
        replies: [...t.replies, data.reply],
      } : t))
      setReply('')
      pushToast('Réponse envoyée', 'success')
    } catch {
      pushToast('Erreur envoi réponse', 'error')
    }
  }

  const handleStatusChange = async (status: string) => {
    if (!selectedTicket) return
    try {
      await fetch(`/api/admin/tickets/${selectedTicket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      setTickets(prev => prev.map(t => t.id === selectedTicket.id ? { ...t, status } : t))
      pushToast(`Statut: ${STATUS_CONFIG[status]?.label}`, 'success')
    } catch {}
  }

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in_progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Total</p>
          <p className="text-xl font-bold">{stats.total}</p>
        </Card>
        <Card className={`p-3 ${stats.open > 0 ? 'bg-blue-50' : ''}`}>
          <p className="text-[10px] text-muted-foreground">Ouverts</p>
          <p className="text-xl font-bold text-blue-600">{stats.open}</p>
        </Card>
        <Card className={`p-3 ${stats.inProgress > 0 ? 'bg-orange-50' : ''}`}>
          <p className="text-[10px] text-muted-foreground">En cours</p>
          <p className="text-xl font-bold text-orange-600">{stats.inProgress}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Résolus</p>
          <p className="text-xl font-bold text-savane" style={{ color: '#4D7C57' }}>{stats.resolved}</p>
        </Card>
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par sujet ou client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'open', 'in_progress', 'resolved'].map(s => (
            <Button
              key={s}
              variant={filterStatus === s ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus(s)}
            >
              {s === 'all' ? 'Tous' : STATUS_CONFIG[s]?.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Liste tickets */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Chargement...</div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <LifeBuoy className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucun ticket</p>
          <p className="text-xs mt-1">Les demandes support apparaîtront ici</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {filtered.map(ticket => {
              const statusConfig = STATUS_CONFIG[ticket.status]
              const priorityConfig = PRIORITY_CONFIG[ticket.priority]
              const StatusIcon = statusConfig.icon
              return (
                <button
                  key={ticket.id}
                  onClick={() => setSelectedId(ticket.id)}
                  className="w-full flex items-start gap-3 p-3 hover:bg-muted/50 transition-colors text-left"
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${statusConfig.color}`}>
                    <StatusIcon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold line-clamp-1">{ticket.subject}</p>
                      <Badge variant="outline" className={`text-[10px] ${priorityConfig.color}`}>
                        {priorityConfig.label}
                      </Badge>
                      <Badge variant="outline" className={`text-[10px] ${statusConfig.color}`}>
                        {statusConfig.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
                      {ticket.message.substring(0, 100)}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-1">
                      <span>{ticket.user.fullName ?? ticket.user.email}</span>
                      <span>·</span>
                      <span>{CATEGORY_LABELS[ticket.category] ?? ticket.category}</span>
                      <span>·</span>
                      <span>{timeAgo(ticket.createdAt)}</span>
                      {ticket.replies.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="flex items-center gap-0.5">
                            <MessageSquare className="w-2.5 h-2.5" /> {ticket.replies.length}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </Card>
      )}

      {/* Détail ticket */}
      <Sheet open={!!selectedId} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedTicket && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedTicket.subject}</SheetTitle>
              </SheetHeader>

              <div className="p-4 space-y-4">
                {/* Métadonnées */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className={STATUS_CONFIG[selectedTicket.status].color}>
                    {STATUS_CONFIG[selectedTicket.status].label}
                  </Badge>
                  <Badge variant="outline" className={PRIORITY_CONFIG[selectedTicket.priority].color}>
                    Priorité: {PRIORITY_CONFIG[selectedTicket.priority].label}
                  </Badge>
                  <Badge variant="outline">
                    {CATEGORY_LABELS[selectedTicket.category] ?? selectedTicket.category}
                  </Badge>
                </div>

                {/* Client */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-2">Client</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {selectedTicket.user.fullName?.charAt(0) ?? 'C'}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{selectedTicket.user.fullName}</p>
                      <p className="text-xs text-muted-foreground">{selectedTicket.user.email}</p>
                    </div>
                  </div>
                </Card>

                {/* Message original */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-1">Message initial · {timeAgo(selectedTicket.createdAt)}</p>
                  <p className="text-sm">{selectedTicket.message}</p>
                </Card>

                {/* Réponses */}
                {selectedTicket.replies.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold">Réponses ({selectedTicket.replies.length})</p>
                    {selectedTicket.replies.map(r => (
                      <Card key={r.id} className={`p-3 ${r.authorRole === 'admin' ? 'bg-primary/5' : ''}`}>
                        <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                          <span>{r.authorRole === 'admin' ? '👨‍💼 Admin' : '👤 Client'}</span>
                          <span>{timeAgo(r.createdAt)}</span>
                        </div>
                        <p className="text-sm">{r.message}</p>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Réponse admin */}
                <div>
                  <Label>Répondre au client</Label>
                  <textarea
                    className="w-full p-2 bg-background border border-input rounded-md text-sm min-h-[80px] mt-1"
                    placeholder="Tapez votre réponse..."
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                  />
                </div>

                {/* Actions statut */}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusChange('resolved')}
                    disabled={selectedTicket.status === 'resolved'}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Marquer résolu
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusChange('closed')}
                    disabled={selectedTicket.status === 'closed'}
                  >
                    Fermer
                  </Button>
                </div>
              </div>

              <SheetFooter className="p-4 border-t border-border">
                <Button
                  onClick={handleReply}
                  disabled={!reply.trim()}
                >
                  <Send className="w-4 h-4 mr-2" /> Envoyer la réponse
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
