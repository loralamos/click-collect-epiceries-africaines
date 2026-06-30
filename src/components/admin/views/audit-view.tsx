'use client'

import { useEffect, useState } from 'react'
import { timeAgo } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollText, Search, Store, User, Tag, Package, Settings, Shield } from 'lucide-react'

type AuditLog = {
  id: string
  adminId: string
  action: string
  targetType: string
  targetId: string | null
  description: string
  metadata: string | null
  ipAddress: string | null
  createdAt: string
  admin: { id: string; fullName: string | null; email: string; avatarUrl: string | null }
}

const ACTION_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  store_validate: { label: 'Validation magasin', color: 'bg-savane/10 text-savane', icon: Store },
  store_suspend: { label: 'Suspension magasin', color: 'bg-orange-100 text-orange-700', icon: Store },
  store_delete: { label: 'Suppression magasin', color: 'bg-red-100 text-red-700', icon: Store },
  user_role_change: { label: 'Changement rôle', color: 'bg-blue-100 text-blue-700', icon: User },
  user_delete: { label: 'Suppression user', color: 'bg-red-100 text-red-700', icon: User },
  category_create: { label: 'Création catégorie', color: 'bg-purple-100 text-purple-700', icon: Tag },
  category_update: { label: 'Modif catégorie', color: 'bg-purple-100 text-purple-700', icon: Tag },
  category_delete: { label: 'Suppression catégorie', color: 'bg-red-100 text-red-700', icon: Tag },
  order_status_change: { label: 'Changement statut commande', color: 'bg-blue-100 text-blue-700', icon: Package },
  settings_update: { label: 'Modif paramètres', color: 'bg-gray-100 text-gray-700', icon: Settings },
}

export function AuditView() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/audit?limit=200')
      .then(r => r.json())
      .then(data => {
        setLogs(data.logs ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = logs.filter(l => {
    if (search && !l.description.toLowerCase().includes(search.toLowerCase()) && !l.admin.fullName?.toLowerCase().includes(search.toLowerCase())) return false
    if (filterAction !== 'all' && l.action !== filterAction) return false
    return true
  })

  const availableActions = Array.from(new Set(logs.map(l => l.action)))

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card className="p-4 bg-muted/50">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <ScrollText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold">Journal d'audit - Traçabilité des actions admin</p>
            <p className="text-xs text-muted-foreground">
              Toutes les actions effectuées par les administrateurs sont enregistrées ici.
              {logs.length} entrée(s) au total.
            </p>
          </div>
        </div>
      </Card>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par description ou admin..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button
          variant={filterAction === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilterAction('all')}
        >
          Toutes ({logs.length})
        </Button>
        {availableActions.slice(0, 5).map(action => (
          <Button
            key={action}
            variant={filterAction === action ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterAction(action)}
          >
            {ACTION_CONFIG[action]?.label ?? action}
          </Button>
        ))}
      </div>

      {/* Liste logs */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Chargement...</div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <ScrollText className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucune entrée d'audit</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-border max-h-[70vh] overflow-y-auto">
            {filtered.map(log => {
              const config = ACTION_CONFIG[log.action] ?? { label: log.action, color: 'bg-gray-100 text-gray-700', icon: Shield }
              const Icon = config.icon
              let metadata: any = null
              try { metadata = log.metadata ? JSON.parse(log.metadata) : null } catch {}

              return (
                <div key={log.id} className="p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${config.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold">{log.description}</p>
                        <Badge variant="outline" className={`text-[10px] ${config.color}`}>
                          {config.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-1">
                        <span>par <strong>{log.admin.fullName ?? log.admin.email}</strong></span>
                        <span>·</span>
                        <span>{timeAgo(log.createdAt)}</span>
                        {log.ipAddress && (
                          <>
                            <span>·</span>
                            <span>IP: {log.ipAddress}</span>
                          </>
                        )}
                      </div>
                      {metadata && (
                        <div className="mt-2 text-[10px] bg-muted rounded p-2 font-mono">
                          <pre className="whitespace-pre-wrap">{JSON.stringify(metadata, null, 2)}</pre>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}
