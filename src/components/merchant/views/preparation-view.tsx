'use client'

import { useEffect, useState, useMemo } from 'react'
import { useAppStore } from '@/lib/store'
import { Order as OrderType } from '@/lib/types'
import { formatPrice, getOrderStatusLabel } from '@/lib/format'
import { getPickupUrgency, formatPickupTime, groupOrdersByPickupSlot } from '@/lib/priority'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, Package, Users, ChefHat, Bell, CheckCircle2, ListChecks, AlertCircle } from 'lucide-react'

const STATUS_ACTIONS: Record<string, { label: string; icon: any; color: string; next: string }[]> = {
  pending: [
    { label: 'Accepter', icon: CheckCircle2, color: 'bg-savane text-white hover:bg-savane/90', next: 'accepted' },
  ],
  accepted: [
    { label: 'Commencer', icon: ChefHat, color: 'bg-primary text-white hover:bg-primary/90', next: 'preparing' },
  ],
  preparing: [
    { label: 'Prête', icon: Bell, color: 'bg-savane text-white hover:bg-savane/90', next: 'ready' },
  ],
  ready: [
    { label: 'Récupérée', icon: CheckCircle2, color: 'bg-ocre text-white hover:bg-ocre/90', next: 'delivered' },
  ],
  delivered: [],
  cancelled: [],
  no_show: [],
}

export function PreparationView() {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const pushToast = useAppStore((s) => s.pushToast)
  const [orders, setOrders] = useState<OrderType[]>([])
  const [loading, setLoading] = useState(true)

  const loadOrders = () => {
    if (!storeId) return
    fetch(`/api/orders?storeId=${storeId}`)
      .then(r => r.json())
      .then(data => {
        setOrders(data.orders ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    loadOrders()
    // Refresh auto toutes les 30s pour garder la priorité à jour
    const interval = setInterval(loadOrders, 30000)
    return () => clearInterval(interval)
  }, [storeId])

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error('Erreur MAJ')
      const data = await res.json()
      setOrders(prev => prev.map(o => o.id === orderId ? data.order : o))
      pushToast(`Statut mis à jour : ${getOrderStatusLabel(newStatus).label}`, 'success')
    } catch {
      pushToast('Erreur lors de la mise à jour', 'error')
    }
  }

  // Grouper par créneau
  const grouped = useMemo(() => groupOrdersByPickupSlot(orders), [orders])

  // Stats de file
  const stats = useMemo(() => {
    const active = orders.filter(o => !['delivered', 'cancelled', 'no_show'].includes(o.status))
    const urgent = active.filter(o => {
      const u = getPickupUrgency(o.pickupSlotStart, o.status)
      return u.level === 'urgent' || u.level === 'past'
    })
    const today = active.filter(o => {
      const u = getPickupUrgency(o.pickupSlotStart, o.status)
      return u.level === 'today' || u.level === 'soon' || u.level === 'urgent'
    })
    return {
      total: active.length,
      urgent: urgent.length,
      today: today.length,
      groups: grouped.length,
    }
  }, [orders, grouped])

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Chargement de la file...</div>
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card className="p-4 bg-gradient-to-r from-primary/5 to-savane/5 border-primary/20">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <ListChecks className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold mb-1">File de préparation par créneau</p>
            <p className="text-xs text-muted-foreground">
              Commandes triées par ordre de retrait — préparez les plus urgentes en premier.
            </p>
          </div>
        </div>
      </Card>

      {/* Stats file */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] text-muted-foreground">À préparer</span>
          </div>
          <p className="text-xl font-bold">{stats.total}</p>
        </Card>
        <Card className={`p-3 ${stats.urgent > 0 ? 'bg-red-50 border-red-300' : ''}`}>
          <div className="flex items-center gap-2 mb-1">
            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
            <span className="text-[10px] text-muted-foreground">Urgentes (&lt; 30min)</span>
          </div>
          <p className="text-xl font-bold text-red-600">{stats.urgent}</p>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-3.5 h-3.5 text-or" style={{ color: '#B78428' }} />
            <span className="text-[10px] text-muted-foreground">Aujourd'hui</span>
          </div>
          <p className="text-xl font-bold text-or" style={{ color: '#B78428' }}>{stats.today}</p>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-3.5 h-3.5 text-savane" style={{ color: '#4D7C57' }} />
            <span className="text-[10px] text-muted-foreground">Créneaux</span>
          </div>
          <p className="text-xl font-bold text-savane" style={{ color: '#4D7C57' }}>{stats.groups}</p>
        </Card>
      </div>

      {/* Alerte urgences */}
      {stats.urgent > 0 && (
        <Card className="p-3 bg-red-50 border-red-400">
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle className="w-5 h-5 text-red-600 animate-pulse-soft" />
            <span className="font-semibold text-red-900">
              ⚠️ {stats.urgent} commande(s) URGENTE(S) à préparer immédiatement !
            </span>
          </div>
        </Card>
      )}

      {/* File groupée par créneau */}
      {grouped.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm font-medium mb-1">File vide 🎉</p>
          <p className="text-xs">Aucune commande à préparer pour le moment</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {grouped.map((group, gIdx) => (
            <div key={gIdx}>
              {/* Header du créneau */}
              <div className="flex items-center gap-2 mb-2 sticky top-0 bg-background/95 backdrop-blur-md py-2 z-10">
                <div className={`w-3 h-3 rounded-full ${group.urgency.dotColor} ${(group.urgency.level === 'urgent' || group.urgency.level === 'past') ? 'animate-pulse-soft' : ''}`} />
                <h3 className="text-sm font-bold">{group.label}</h3>
                <Badge variant="outline" className={`text-[10px] ${group.urgency.badgeClass}`}>
                  {group.urgency.label}
                </Badge>
                <Badge variant="secondary" className="text-[10px]">
                  {group.orders.length} commande{group.orders.length > 1 ? 's' : ''}
                </Badge>
              </div>

              {/* Liste des commandes du créneau */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.orders.map(order => {
                  const status = getOrderStatusLabel(order.status)
                  const actions = STATUS_ACTIONS[order.status] ?? []
                  const isUrgent = group.urgency.level === 'urgent' || group.urgency.level === 'past'

                  return (
                    <Card
                      key={order.id}
                      className={`p-3 hover:shadow-md transition-shadow relative overflow-hidden ${
                        isUrgent ? 'border-red-400 ring-1 ring-red-300 bg-red-50/30' : ''
                      }`}
                    >
                      {/* Bande */}
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${group.urgency.dotColor}`} />

                      <div className="ml-1.5">
                        {/* Client */}
                        <div className="flex items-center justify-between mb-2">
                          <div className="min-w-0">
                            <p className="text-xs text-muted-foreground truncate">{order.orderNumber}</p>
                            <p className="text-sm font-bold truncate">{order.user?.fullName ?? 'Client'}</p>
                          </div>
                          <Badge variant="outline" className={`text-[9px] ${status.color} shrink-0`}>
                            {status.label}
                          </Badge>
                        </div>

                        {/* Items */}
                        <div className="space-y-1 mb-3 max-h-24 overflow-y-auto">
                          {order.items?.map(item => (
                            <div key={item.id} className="flex items-center gap-2 text-xs">
                              <div className="w-6 h-6 rounded bg-muted overflow-hidden shrink-0">
                                {item.product?.imageUrl && (
                                  <img src={item.product.imageUrl} alt="" className="w-full h-full object-cover" />
                                )}
                              </div>
                              <span className="flex-1 line-clamp-1">{item.product?.name}</span>
                              <span className="font-bold text-primary">×{item.quantity}</span>
                            </div>
                          ))}
                        </div>

                        {/* Total + action */}
                        <div className="flex items-center justify-between pt-2 border-t border-border">
                          <p className="text-sm font-bold">{formatPrice(order.totalCents)}</p>
                          {actions.length > 0 && actions.map(action => {
                            const Icon = action.icon
                            return (
                              <Button
                                key={action.next}
                                size="sm"
                                className={`h-8 text-xs ${action.color}`}
                                onClick={() => handleStatusChange(order.id, action.next)}
                              >
                                <Icon className="w-3 h-3 mr-1" /> {action.label}
                              </Button>
                            )
                          })}
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
