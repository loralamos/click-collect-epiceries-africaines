'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { formatPrice, formatDate } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Brain, AlertTriangle, TrendingDown, CheckCircle2, Eye, Zap, Calendar, Activity } from 'lucide-react'

type Prediction = {
  productId: string
  name: string
  stock: number
  unit: string
  imageUrl: string | null
  priceCents: number
  dailyConsumption: number
  totalSold30d: number
  daysUntilStockout: number | null
  predictedStockoutDate: string | null
  confidenceScore: number
  recommendation: 'restock_now' | 'monitor' | 'ok'
  lowStockThreshold: number
}

export function PredictionsView() {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const setView = useAppStore((s) => s.setMerchantView)
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [stats, setStats] = useState({ total: 0, restockNow: 0, monitor: 0, ok: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!storeId) return
    fetch(`/api/merchant/predictions?storeId=${storeId}`)
      .then(r => r.json())
      .then(data => {
        setPredictions(data.predictions ?? [])
        setStats(data.stats ?? { total: 0, restockNow: 0, monitor: 0, ok: 0 })
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [storeId])

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Calcul des prédictions IA...</div>
  }

  const REC_CONFIG = {
    restock_now: {
      label: 'Réappro immédiat',
      color: 'bg-destructive text-white',
      icon: Zap,
      bg: 'bg-destructive/10',
    },
    monitor: {
      label: 'À surveiller',
      color: 'bg-or text-white',
      icon: Eye,
      bg: 'bg-or/10',
    },
    ok: {
      label: 'Stock OK',
      color: 'bg-savane text-white',
      icon: CheckCircle2,
      bg: 'bg-savane/10',
    },
  }

  return (
    <div className="space-y-4">
      {/* Header IA */}
      <Card className="p-4 bg-gradient-to-r from-primary/5 to-savane/5 border-primary/20">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Brain className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold mb-1">Prédictions de rupture - IA</p>
            <p className="text-xs text-muted-foreground">
              Analyse de l'historique des ventes sur 30 jours pour anticiper les ruptures de stock.
            </p>
          </div>
        </div>
      </Card>

      {/* Stats prédictions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground">Produits analysés</span>
          </div>
          <p className="text-xl font-bold">{stats.total}</p>
        </Card>
        <Card className={`p-3 ${stats.restockNow > 0 ? 'bg-red-50 border-red-300' : ''}`}>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-3.5 h-3.5 text-red-600" />
            <span className="text-[10px] text-muted-foreground">Réappro urgent</span>
          </div>
          <p className="text-xl font-bold text-red-600">{stats.restockNow}</p>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <Eye className="w-3.5 h-3.5 text-or" style={{ color: '#B78428' }} />
            <span className="text-[10px] text-muted-foreground">À surveiller</span>
          </div>
          <p className="text-xl font-bold text-or" style={{ color: '#B78428' }}>{stats.monitor}</p>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-savane" style={{ color: '#4D7C57' }} />
            <span className="text-[10px] text-muted-foreground">Stock OK</span>
          </div>
          <p className="text-xl font-bold text-savane" style={{ color: '#4D7C57' }}>{stats.ok}</p>
        </Card>
      </div>

      {/* Alertes critiques */}
      {stats.restockNow > 0 && (
        <Card className="p-3 bg-red-50 border-red-400">
          <div className="flex items-center gap-2 text-sm">
            <AlertTriangle className="w-5 h-5 text-red-600 animate-pulse-soft" />
            <span className="font-semibold text-red-900">
              ⚠️ {stats.restockNow} produit(s) en risque de rupture imminente !
            </span>
            <Button
              variant="outline"
              size="sm"
              className="ml-auto border-red-300 text-red-700 hover:bg-red-100 h-7"
              onClick={() => setView('stocks')}
            >
              Réappro
            </Button>
          </div>
        </Card>
      )}

      {/* Liste prédictions */}
      {predictions.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <Brain className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucune donnée à analyser</p>
          <p className="text-xs mt-1">Les prédictions apparaîtront après quelques ventes</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {predictions.map(p => {
            const config = REC_CONFIG[p.recommendation]
            const Icon = config.icon
            return (
              <Card
                key={p.productId}
                className={`p-3 ${p.recommendation === 'restock_now' ? 'border-red-300 bg-red-50/30' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden shrink-0">
                    {p.imageUrl && <img src={p.imageUrl} alt="" className="w-full h-full object-cover" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold line-clamp-1">{p.name}</p>
                      <Badge className={`text-[10px] ${config.color}`}>
                        <Icon className="w-2.5 h-2.5 mr-0.5" /> {config.label}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1">
                      <span>Stock: <strong>{p.stock}</strong> / {p.unit}</span>
                      <span>·</span>
                      <span>Vente: <strong>{p.dailyConsumption}/jour</strong></span>
                      <span>·</span>
                      <span>30j: {p.totalSold30d} vendus</span>
                    </div>
                    {p.daysUntilStockout !== null && p.daysUntilStockout < 999 && (
                      <div className="flex items-center gap-2 text-[11px] mt-1">
                        <Calendar className="w-3 h-3 text-muted-foreground" />
                        <span className={p.daysUntilStockout <= 3 ? 'text-red-700 font-bold' : 'text-muted-foreground'}>
                          Rupture prévue dans {p.daysUntilStockout} jour{p.daysUntilStockout > 1 ? 's' : ''}
                          {p.predictedStockoutDate && ` (${formatDate(p.predictedStockoutDate)})`}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Score confiance */}
                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-muted-foreground mb-1">Confiance</div>
                    <div className="flex items-center gap-1">
                      <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${p.confidenceScore * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold">{Math.round(p.confidenceScore * 100)}%</span>
                    </div>
                  </div>
                </div>

                {p.recommendation === 'restock_now' && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <Button
                      size="sm"
                      className="w-full bg-savane hover:bg-savane/90"
                      style={{ background: '#4D7C57' }}
                      onClick={() => setView('stocks')}
                    >
                      <Zap className="w-3.5 h-3.5 mr-1" /> Réapprovisionner maintenant
                    </Button>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Légende */}
      <Card className="p-3 bg-muted/50">
        <p className="text-xs font-semibold mb-2">Comment ça marche ?</p>
        <div className="space-y-1.5 text-[11px] text-muted-foreground">
          <p>🧠 L'IA analyse les ventes des 30 derniers jours pour calculer la <strong>consommation journalière moyenne</strong> par produit.</p>
          <p>📊 Elle en déduit le <strong>nombre de jours avant rupture</strong> selon le stock actuel.</p>
          <p>🎯 Les recommandations sont : <strong>Réappro immédiat</strong> (≤3 jours), <strong>À surveiller</strong> (≤7 jours), <strong>Stock OK</strong>.</p>
          <p>💯 Le <strong>score de confiance</strong> augmente avec le nombre de ventes analysées.</p>
        </div>
      </Card>
    </div>
  )
}
