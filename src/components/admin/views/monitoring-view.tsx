'use client'

import { useEffect, useState } from 'react'
import { formatPrice, formatTime } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Activity, Server, Zap, AlertTriangle, CheckCircle2, Clock, TrendingUp, Store, Package } from 'lucide-react'

type MonitoringData = {
  timestamp: string
  totalStores: number
  activeStores: number
  pendingStores: number
  totalUsers: number
  totalOrders: number
  totalProducts: number
  totalNotifications: number
  totalTickets: number
  openTickets: number
  todayOrders: number
  ordersLast5Min: number
  pendingOrders: number
  todayRevenue: number
  todayCommission: number
  ordersByHour: { hour: number; count: number }[]
  systemHealth: {
    status: string
    uptime: string
    responseTime: number
    errorRate: number
    lastIncident: string | null
  }
  topStoresActivity: {
    id: string
    name: string
    city: string
    ordersToday: number
    revenue: number
    pending: number
  }[]
}

export function MonitoringView() {
  const [data, setData] = useState<MonitoringData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = () => {
      fetch('/api/admin/monitoring')
        .then(r => r.json())
        .then(d => {
          setData(d)
          setLoading(false)
        })
        .catch(console.error)
    }
    fetchData()
    // Refresh toutes les 15s pour monitoring temps réel
    const interval = setInterval(fetchData, 15000)
    return () => clearInterval(interval)
  }, [])

  if (loading || !data || !data.systemHealth) {
    return <div className="text-center py-12 text-muted-foreground">Chargement monitoring...</div>
  }

  const isHealthy = data.systemHealth?.status === 'operational'

  return (
    <div className="space-y-4">
      {/* Santé système */}
      <Card className={`p-4 ${isHealthy ? 'bg-savane/5 border-savane/30' : 'bg-destructive/5 border-destructive/30'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              isHealthy ? 'bg-savane/10' : 'bg-destructive/10'
            }`} style={isHealthy ? { background: '#4D7C5715' } : {}}>
              {isHealthy ? <CheckCircle2 className="w-7 h-7 text-savane" style={{ color: '#4D7C57' }} /> : <AlertTriangle className="w-7 h-7 text-destructive" />}
            </div>
            <div>
              <p className="text-sm font-bold capitalize">
                {data.systemHealth.status === 'operational' ? 'Plateforme opérationnelle' : data.systemHealth.status}
              </p>
              <p className="text-xs text-muted-foreground">
                Uptime: {data.systemHealth.uptime} · Latence: {data.systemHealth.responseTime}ms · Taux erreur: {data.systemHealth.errorRate}%
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-savane animate-pulse-soft" style={{ background: '#4D7C57' }} />
              <span className="font-semibold">Live</span>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">Refresh 15s</p>
          </div>
        </div>
      </Card>

      {/* KPIs temps réel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] text-muted-foreground">Cmds aujourd'hui</span>
          </div>
          <p className="text-xl font-bold">{data.todayOrders}</p>
          <p className="text-[10px] text-muted-foreground">{formatPrice(data.todayRevenue)}</p>
        </Card>
        <Card className={`p-3 ${data.ordersLast5Min > 0 ? 'bg-savane/5' : ''}`} style={data.ordersLast5Min > 0 ? { background: '#4D7C5710' } : {}}>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-3.5 h-3.5 text-savane" style={{ color: '#4D7C57' }} />
            <span className="text-[10px] text-muted-foreground">5 dernières min</span>
          </div>
          <p className="text-xl font-bold text-savane" style={{ color: '#4D7C57' }}>{data.ordersLast5Min}</p>
          <p className="text-[10px] text-muted-foreground">commandes live</p>
        </Card>
        <Card className={`p-3 ${data.pendingOrders > 0 ? 'bg-orange-50' : ''}`}>
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-3.5 h-3.5 text-or" style={{ color: '#B78428' }} />
            <span className="text-[10px] text-muted-foreground">En attente</span>
          </div>
          <p className="text-xl font-bold text-or" style={{ color: '#B78428' }}>{data.pendingOrders}</p>
          <p className="text-[10px] text-muted-foreground">à traiter</p>
        </Card>
        <Card className={`p-3 ${data.openTickets > 0 ? 'bg-red-50' : ''}`}>
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
            <span className="text-[10px] text-muted-foreground">Tickets ouverts</span>
          </div>
          <p className="text-xl font-bold text-destructive">{data.openTickets}</p>
          <p className="text-[10px] text-muted-foreground">support</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Graphique commandes 24h */}
        <Card className="p-4">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-primary" /> Commandes par heure (24h)
          </h3>
          <div className="flex items-end justify-between gap-0.5 h-32">
            {data.ordersByHour.map((h, idx) => {
              const maxCount = Math.max(...data.ordersByHour.map(x => x.count), 1)
              const height = (h.count / maxCount) * 100
              const isCurrent = idx === data.ordersByHour.length - 1
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-0.5">
                  <div className="text-[8px] font-medium text-muted-foreground h-3">
                    {h.count > 0 ? h.count : ''}
                  </div>
                  <div className="w-full bg-muted rounded-t-sm overflow-hidden flex-1 flex items-end" style={{ minHeight: '70px' }}>
                    <div
                      className={`w-full rounded-t-sm transition-all duration-300 ${
                        isCurrent ? 'bg-primary' : 'bg-primary/60'
                      }`}
                      style={{ height: `${Math.max(height, 2)}%` }}
                    />
                  </div>
                  <div className="text-[8px] text-muted-foreground">{h.hour}h</div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Top magasins actifs */}
        <Card className="p-4">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
            <Store className="w-4 h-4 text-primary" /> Magasins actifs aujourd'hui
          </h3>
          {data.topStoresActivity.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">Aucune activité aujourd'hui</p>
          ) : (
            <div className="space-y-2">
              {data.topStoresActivity.slice(0, 5).map((store, idx) => (
                <div key={store.id} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-muted-foreground w-4">#{idx + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium line-clamp-1">{store.name}</p>
                    <p className="text-[10px] text-muted-foreground">{store.city}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold">{store.ordersToday} cmd</p>
                    <p className="text-[10px] text-muted-foreground">{formatPrice(store.revenue)}</p>
                  </div>
                  {store.pending > 0 && (
                    <Badge variant="outline" className="text-[9px] bg-orange-50 text-orange-700 border-orange-300">
                      {store.pending} en attente
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Synthèse globale */}
      <Card className="p-4 bg-gradient-warm text-white border-0">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
          <Activity className="w-4 h-4" /> Synthèse plateforme
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs opacity-90 mb-1">Magasins</p>
            <p className="text-xl font-bold">{data.activeStores}<span className="text-xs opacity-75">/{data.totalStores}</span></p>
            <p className="text-[10px] opacity-75">{data.pendingStores} en attente</p>
          </div>
          <div>
            <p className="text-xs opacity-90 mb-1">Utilisateurs</p>
            <p className="text-xl font-bold">{data.totalUsers}</p>
          </div>
          <div>
            <p className="text-xs opacity-90 mb-1">Produits</p>
            <p className="text-xl font-bold">{data.totalProducts}</p>
          </div>
          <div>
            <p className="text-xs opacity-90 mb-1">Commission jour</p>
            <p className="text-xl font-bold">{formatPrice(data.todayCommission)}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
