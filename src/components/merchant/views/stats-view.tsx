'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { MerchantStats } from '@/lib/types'
import { formatPrice } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { TrendingUp, Package, Euro, ShoppingBag } from 'lucide-react'

export function StatsView() {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const [stats, setStats] = useState<MerchantStats | null>(null)

  useEffect(() => {
    if (!storeId) return
    fetch(`/api/merchant/stats?storeId=${storeId}`)
      .then(r => r.json())
      .then(setStats)
      .catch(console.error)
  }, [storeId])

  if (!stats) {
    return <div className="text-center py-12 text-muted-foreground">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      {/* KPIs principaux */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground">Total commandes</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalOrders}</p>
          <p className="text-[10px] text-muted-foreground mt-1">depuis le lancement</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <Euro className="w-4 h-4 text-savane" style={{ color: '#4D7C57' }} />
            <span className="text-xs text-muted-foreground">CA 7 jours</span>
          </div>
          <p className="text-2xl font-bold text-savane" style={{ color: '#4D7C57' }}>
            {formatPrice(stats.weekRevenue)}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <ShoppingBag className="w-4 h-4 text-or" style={{ color: '#B78428' }} />
            <span className="text-xs text-muted-foreground">Panier moyen</span>
          </div>
          <p className="text-2xl font-bold text-or" style={{ color: '#B78428' }}>
            {stats.totalOrders > 0 ? formatPrice(stats.weekRevenue / Math.max(stats.totalOrders, 1)) : '—'}
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground">Produits actifs</span>
          </div>
          <p className="text-2xl font-bold">{stats.totalProducts}</p>
        </Card>
      </div>

      {/* Graphique CA 7 jours */}
      <Card className="p-4">
        <h3 className="text-sm font-bold mb-4">Chiffre d'affaires (7 derniers jours)</h3>
        <div className="flex items-end justify-between gap-3 h-48">
          {stats.ordersByDay.map((day, idx) => {
            const maxRevenue = Math.max(...stats.ordersByDay.map(d => d.revenue), 1)
            const height = (day.revenue / maxRevenue) * 100
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                <div className="text-[10px] font-medium text-muted-foreground h-4">
                  {day.revenue > 0 ? formatPrice(day.revenue) : ''}
                </div>
                <div className="w-full bg-muted rounded-t-md overflow-hidden flex-1 flex items-end" style={{ minHeight: '120px' }}>
                  <div
                    className="w-full gradient-warm rounded-t-md transition-all duration-500 relative group"
                    style={{ height: `${Math.max(height, 2)}%` }}
                  >
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-[10px] px-2 py-1 rounded whitespace-nowrap">
                      {day.count} commande(s)
                    </div>
                  </div>
                </div>
                <div className="text-[10px] text-muted-foreground mt-1">
                  {new Date(day.date).toLocaleDateString('fr-FR', { weekday: 'short' })}
                </div>
                <div className="text-[10px] font-medium">{day.count} cmd</div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Top produits */}
      <Card className="p-4">
        <h3 className="text-sm font-bold mb-3">Top 5 produits (7 jours)</h3>
        {stats.topProducts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            Pas encore de données
          </p>
        ) : (
          <div className="space-y-2">
            {stats.topProducts.map((p, idx) => {
              const maxCount = stats.topProducts[0].count
              const width = (p.count / maxCount) * 100
              return (
                <div key={idx} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-muted-foreground w-5">{idx + 1}</span>
                  {p.imageUrl ? (
                     
                    <img src={p.imageUrl} alt={p.name} className="w-9 h-9 rounded-lg object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-muted" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium line-clamp-1">{p.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${width}%` }} />
                      </div>
                      <span className="text-[10px] text-muted-foreground">{p.count} vendus</span>
                    </div>
                  </div>
                  <p className="text-xs font-bold text-savane" style={{ color: '#4D7C57' }}>
                    {formatPrice(p.revenue)}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Stocks bas */}
      {stats.lowStockProducts.length > 0 && (
        <Card className="p-4">
          <h3 className="text-sm font-bold mb-3">Alertes stock bas</h3>
          <div className="space-y-2">
            {stats.lowStockProducts.map(p => (
              <div key={p.id} className="flex items-center gap-3 p-2 bg-muted rounded-lg">
                {p.imageUrl ? (
                   
                  <img src={p.imageUrl} alt={p.name} className="w-9 h-9 rounded-lg object-cover" />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-card" />
                )}
                <div className="flex-1">
                  <p className="text-xs font-medium">{p.name}</p>
                  <p className="text-[10px] text-muted-foreground">Seuil: {p.lowStockThreshold}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-or" style={{ color: '#B78428' }}>{p.stock}</p>
                  <p className="text-[10px] text-muted-foreground">restants</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
