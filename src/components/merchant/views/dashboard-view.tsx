'use client'

import { useEffect, useState, useMemo } from 'react'
import { useAppStore } from '@/lib/store'
import { MerchantStats, Order as OrderType } from '@/lib/types'
import { formatPrice } from '@/lib/format'
import { getPickupUrgency, formatPickupTime, sortOrdersByPickupPriority } from '@/lib/priority'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Package, Euro, Clock, CheckCircle2, TrendingUp, AlertTriangle, ChevronRight, Apple, ListChecks, Flame } from 'lucide-react'

export function DashboardView() {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const setView = useAppStore((s) => s.setMerchantView)
  const [stats, setStats] = useState<MerchantStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<OrderType[]>([])

  useEffect(() => {
    if (!storeId) return
    Promise.all([
      fetch(`/api/merchant/stats?storeId=${storeId}`).then(r => r.json()),
      fetch(`/api/orders?storeId=${storeId}`).then(r => r.json()),
    ]).then(([s, o]) => {
      setStats(s)
      setRecentOrders(o.orders ?? [])
    }).catch(console.error)

    // Refresh auto toutes les 30s pour garder l'urgence à jour
    const interval = setInterval(() => {
      fetch(`/api/orders?storeId=${storeId}`).then(r => r.json()).then(d => {
        setRecentOrders(d.orders ?? [])
      }).catch(() => {})
    }, 30000)
    return () => clearInterval(interval)
  }, [storeId])

  // Commandes à préparer aujourd'hui triées par urgence
  const todaysPrepOrders = useMemo(() => {
    const active = recentOrders.filter(o =>
      !['delivered', 'cancelled', 'no_show'].includes(o.status)
    )
    return sortOrdersByPickupPriority(active).slice(0, 5)
  }, [recentOrders])

  // Compteurs d'urgence
  const urgentCount = useMemo(() => {
    return recentOrders.filter(o => {
      const u = getPickupUrgency(o.pickupSlotStart, o.status)
      return u.level === 'urgent' || u.level === 'past'
    }).length
  }, [recentOrders])

  if (!stats) {
    return <div className="text-center py-12 text-muted-foreground">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground">Commandes aujourd'hui</span>
          </div>
          <p className="text-2xl font-bold">{stats.todayOrders}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Euro className="w-4 h-4 text-savane" style={{ color: '#4D7C57' }} />
            <span className="text-xs text-muted-foreground">CA du jour</span>
          </div>
          <p className="text-2xl font-bold text-savane" style={{ color: '#4D7C57' }}>
            {formatPrice(stats.todayRevenue)}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-or" style={{ color: '#B78428' }} />
            <span className="text-xs text-muted-foreground">En attente</span>
          </div>
          <p className="text-2xl font-bold text-or" style={{ color: '#B78428' }}>{stats.pendingOrders}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="w-4 h-4 text-savane" style={{ color: '#4D7C57' }} />
            <span className="text-xs text-muted-foreground">Prêtes</span>
          </div>
          <p className="text-2xl font-bold text-savane" style={{ color: '#4D7C57' }}>{stats.readyOrders}</p>
        </Card>
      </div>

      {/* Alertes stock bas */}
      {stats.lowStockCount > 0 && (
        <Card className="p-4 border-or/30" style={{ borderColor: '#B7842855' }}>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-or/10 flex items-center justify-center" style={{ background: '#B7842815' }}>
              <AlertTriangle className="w-5 h-5 text-or" style={{ color: '#B78428' }} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold mb-1">
                {stats.lowStockCount} produit(s) en stock bas
              </p>
              <p className="text-xs text-muted-foreground mb-3">
                Pensez à réapprovisionner pour éviter les ruptures
              </p>
              <div className="flex flex-wrap gap-2">
                {stats.lowStockProducts.slice(0, 4).map(p => (
                  <Badge key={p.id} variant="outline" className="text-xs">
                    {p.name} · {p.stock} restants
                  </Badge>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setView('products')}
              >
                Gérer les stocks <ChevronRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* À préparer maintenant - trié par urgence */}
        <Card className={`p-4 ${urgentCount > 0 ? 'border-red-300 bg-red-50/20' : ''}`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Flame className={`w-4 h-4 ${urgentCount > 0 ? 'text-red-600 animate-pulse-soft' : 'text-muted-foreground'}`} />
              À préparer {urgentCount > 0 && <Badge variant="destructive" className="text-[10px] ml-1">{urgentCount} urgente{urgentCount > 1 ? 's' : ''}</Badge>}
            </h3>
            <Button variant="ghost" size="sm" onClick={() => setView('preparation')}>
              File <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
          </div>
          <div className="space-y-2">
            {todaysPrepOrders.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-6">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-savane" style={{ color: '#4D7C57' }} />
                <p className="font-medium">Aucune commande à préparer 🎉</p>
                <p className="text-[10px] mt-1">Vous êtes à jour !</p>
              </div>
            ) : (
              todaysPrepOrders.map(order => {
                const urgency = getPickupUrgency(order.pickupSlotStart, order.status)
                const isUrgent = urgency.level === 'urgent' || urgency.level === 'past'
                return (
                  <div
                    key={order.id}
                    className={`flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors ${
                      isUrgent ? 'bg-red-50 border border-red-200' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        isUrgent ? 'bg-red-100 text-red-600' : 'bg-muted text-muted-foreground'
                      }`}>
                        <Clock className={`w-4 h-4 ${isUrgent ? 'animate-pulse-soft' : ''}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{order.orderNumber}</p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {order.user?.fullName ?? 'Client'} · {order.items?.length ?? 0} art.
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] font-bold text-primary">{formatPickupTime(order.pickupSlotStart)}</p>
                      <Badge variant="outline" className={`text-[9px] h-4 ${urgency.badgeClass}`}>
                        {urgency.label}
                      </Badge>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>

        {/* Top produits */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-primary" /> Top produits (7j)
            </h3>
            <Button variant="ghost" size="sm" onClick={() => setView('stats')}>
              Stats <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
          </div>
          <div className="space-y-2">
            {stats.topProducts.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">
                Pas encore de données
              </p>
            ) : (
              stats.topProducts.map((p, idx) => (
                <div key={idx} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted">
                  <span className="text-xs font-bold text-muted-foreground w-4">{idx + 1}</span>
                  {p.imageUrl ? (
                     
                    <img src={p.imageUrl} alt={p.name} className="w-9 h-9 rounded-lg object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
                      <Apple className="w-4 h-4 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium line-clamp-1">{p.name}</p>
                    <p className="text-[10px] text-muted-foreground">{p.count} vendus</p>
                  </div>
                  <p className="text-xs font-bold text-savane" style={{ color: '#4D7C57' }}>
                    {formatPrice(p.revenue)}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Mini graphique CA 7 jours */}
      <Card className="p-4">
        <h3 className="text-sm font-bold mb-3">Évolution du CA (7 derniers jours)</h3>
        <div className="flex items-end justify-between gap-2 h-32">
          {stats.ordersByDay.map((day, idx) => {
            const maxRevenue = Math.max(...stats.ordersByDay.map(d => d.revenue), 1)
            const height = (day.revenue / maxRevenue) * 100
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                <div className="text-[10px] font-medium text-muted-foreground">
                  {day.revenue > 0 ? formatPrice(day.revenue) : '—'}
                </div>
                <div className="w-full bg-muted rounded-t-md overflow-hidden flex-1 flex items-end" style={{ minHeight: '60px' }}>
                  <div
                    className="w-full gradient-warm rounded-t-md transition-all duration-500"
                    style={{ height: `${Math.max(height, 2)}%` }}
                  />
                </div>
                <div className="text-[10px] text-muted-foreground">
                  {new Date(day.date).toLocaleDateString('fr-FR', { weekday: 'short' })}
                </div>
                <div className="text-[10px] font-medium">{day.count}</div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
