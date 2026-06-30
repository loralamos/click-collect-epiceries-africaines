'use client'

import { useEffect, useState } from 'react'
import { Order as OrderType } from '@/lib/types'
import { formatPrice, formatDateTime, getOrderStatusLabel, getPaymentMethodLabel } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Package, Store, Clock } from 'lucide-react'

export function OrdersView() {
  const [orders, setOrders] = useState<OrderType[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Récupère toutes les commandes de tous les magasins
    fetch('/api/stores')
      .then(r => r.json())
      .then(async (data) => {
        const storeIds = (data.stores ?? []).map((s: { id: string }) => s.id)
        const allOrders: OrderType[] = []
        for (const sid of storeIds) {
          const r = await fetch(`/api/orders?storeId=${sid}`)
          const d = await r.json()
          allOrders.push(...(d.orders ?? []))
        }
        allOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        setOrders(allOrders)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = orders.filter(o => {
    if (search && !o.orderNumber.toLowerCase().includes(search.toLowerCase()) && !o.user?.fullName?.toLowerCase().includes(search.toLowerCase())) return false
    if (filter !== 'all' && o.status !== filter) return false
    return true
  })

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    revenue: orders.reduce((s, o) => s + o.totalCents, 0),
  }

  const filterTabs = [
    { key: 'all', label: 'Toutes' },
    { key: 'pending', label: 'En attente' },
    { key: 'preparing', label: 'Préparation' },
    { key: 'ready', label: 'Prêtes' },
    { key: 'delivered', label: 'Récupérées' },
    { key: 'cancelled', label: 'Annulées' },
  ]

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Total commandes</p>
          <p className="text-xl font-bold">{stats.total}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">En attente</p>
          <p className="text-xl font-bold text-or" style={{ color: '#B78428' }}>{stats.pending}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Récupérées</p>
          <p className="text-xl font-bold text-savane" style={{ color: '#4D7C57' }}>{stats.delivered}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">GMV total</p>
          <p className="text-xl font-bold text-primary">{formatPrice(stats.revenue)}</p>
        </Card>
      </div>

      {/* Recherche + filtres */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par n° commande ou client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {filterTabs.map(t => (
            <Button
              key={t.key}
              variant={filter === t.key ? 'default' : 'outline'}
              size="sm"
              className="shrink-0"
              onClick={() => setFilter(t.key)}
            >
              {t.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Liste */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Chargement...</div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucune commande trouvée</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {filtered.slice(0, 50).map(order => {
              const status = getOrderStatusLabel(order.status)
              return (
                <div key={order.id} className="p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{order.orderNumber}</p>
                        <Badge variant="outline" className={`text-[10px] h-5 ${status.color}`}>
                          {status.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-0.5">
                          <Store className="w-2.5 h-2.5" /> {order.store?.name}
                        </span>
                        <span>{order.user?.fullName}</span>
                        <span className="flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5" /> {formatDateTime(order.createdAt)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{formatPrice(order.totalCents)}</p>
                      <p className="text-[10px] text-muted-foreground">{getPaymentMethodLabel(order.paymentMethod)}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {filtered.length > 50 && (
            <div className="p-3 text-center text-xs text-muted-foreground bg-muted/50">
              Affichage des 50 premières commandes sur {filtered.length}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
