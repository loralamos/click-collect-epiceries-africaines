'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { formatPrice, timeAgo } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Plus, Minus, Package, AlertTriangle, XCircle, CheckCircle2, RotateCcw, History, TrendingDown, TrendingUp, Edit3, PackagePlus } from 'lucide-react'

type StockProduct = {
  id: string
  name: string
  slug: string
  priceCents: number
  stock: number
  lowStockThreshold: number
  unit: string
  imageUrl: string | null
  isPromo: boolean
  isActive: boolean
  category: { name: string; iconUrl: string | null }
}

type StockMovement = {
  id: string
  type: string
  quantityChange: number
  previousStock: number
  newStock: number
  reason: string | null
  createdAt: string
  product: { id: string; name: string; imageUrl: string | null; unit: string }
}

type StockStats = {
  total: number
  lowStock: number
  outOfStock: number
  inStock: number
}

const MOVEMENT_TYPE_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  order_sale: { label: 'Vente', color: 'text-blue-600', icon: TrendingDown },
  order_cancel: { label: 'Annulation', color: 'text-orange-600', icon: TrendingUp },
  restock: { label: 'Réappro', color: 'text-savane', icon: PackagePlus },
  loss: { label: 'Perte', color: 'text-destructive', icon: TrendingDown },
  adjustment: { label: 'Ajustement', color: 'text-or', icon: Edit3 },
  set: { label: 'Correction', color: 'text-purple-600', icon: RotateCcw },
  initial: { label: 'Initial', color: 'text-muted-foreground', icon: Package },
}

export function StocksView() {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const pushToast = useAppStore((s) => s.pushToast)

  const [products, setProducts] = useState<StockProduct[]>([])
  const [stats, setStats] = useState<StockStats | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all')
  const [loading, setLoading] = useState(true)

  // États pour les dialogues
  const [adjustProduct, setAdjustProduct] = useState<StockProduct | null>(null)
  const [adjustAction, setAdjustAction] = useState<'restock' | 'loss' | 'adjustment' | 'set'>('restock')
  const [adjustQuantity, setAdjustQuantity] = useState(1)
  const [adjustReason, setAdjustReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Historique
  const [historyOpen, setHistoryOpen] = useState(false)
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [historyProductFilter, setHistoryProductFilter] = useState<string>('all')

  const loadProducts = useCallback(() => {
    if (!storeId) return
    setLoading(true)
    fetch(`/api/merchant/stock?storeId=${storeId}&filter=${filter}`)
      .then(r => r.json())
      .then(data => {
        setProducts(data.products ?? [])
        setStats(data.stats ?? null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [storeId, filter])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const loadHistory = (productId?: string) => {
    if (!storeId) return
    const params = new URLSearchParams({ storeId, limit: '50' })
    if (productId && productId !== 'all') params.set('productId', productId)
    fetch(`/api/merchant/stock/history?${params.toString()}`)
      .then(r => r.json())
      .then(data => setMovements(data.movements ?? []))
      .catch(console.error)
  }

  const openAdjust = (product: StockProduct, action: 'restock' | 'loss' | 'adjustment' | 'set') => {
    setAdjustProduct(product)
    setAdjustAction(action)
    setAdjustQuantity(action === 'set' ? product.stock : 1)
    setAdjustReason('')
  }

  const handleAdjust = async () => {
    if (!adjustProduct || adjustQuantity < 0) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/merchant/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: adjustProduct.id,
          action: adjustAction,
          quantity: adjustQuantity,
          reason: adjustReason || undefined,
          storeId,
        }),
      })
      if (!res.ok) throw new Error('Erreur')
      const data = await res.json()
      pushToast(`Stock mis à jour : ${data.movement.previousStock} → ${data.movement.newStock}`, 'success')
      setAdjustProduct(null)
      loadProducts()
    } catch {
      pushToast('Erreur lors de la mise à jour du stock', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Action rapide +/- 1 depuis la liste
  const quickAdjust = async (product: StockProduct, delta: number) => {
    const action = delta > 0 ? 'restock' : 'loss'
    const qty = Math.abs(delta)
    try {
      const res = await fetch('/api/merchant/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          action,
          quantity: qty,
          storeId,
        }),
      })
      if (!res.ok) throw new Error('Erreur')
      const data = await res.json()
      pushToast(`${product.name} : ${data.movement.previousStock} → ${data.movement.newStock}`, 'success')
      loadProducts()
    } catch {
      pushToast('Erreur', 'error')
    }
  }

  const filteredProducts = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      {/* Stats résumé */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card className="p-3">
            <div className="flex items-center gap-2 mb-1">
              <Package className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">Total produits</span>
            </div>
            <p className="text-xl font-bold">{stats.total}</p>
          </Card>
          <Card className="p-3">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-savane" style={{ color: '#4D7C57' }} />
              <span className="text-[10px] text-muted-foreground">En stock</span>
            </div>
            <p className="text-xl font-bold text-savane" style={{ color: '#4D7C57' }}>{stats.inStock}</p>
          </Card>
          <Card className="p-3">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-3.5 h-3.5 text-or" style={{ color: '#B78428' }} />
              <span className="text-[10px] text-muted-foreground">Stock bas</span>
            </div>
            <p className="text-xl font-bold text-or" style={{ color: '#B78428' }}>{stats.lowStock}</p>
          </Card>
          <Card className="p-3">
            <div className="flex items-center gap-2 mb-1">
              <XCircle className="w-3.5 h-3.5 text-destructive" />
              <span className="text-[10px] text-muted-foreground">Rupture</span>
            </div>
            <p className="text-xl font-bold text-destructive">{stats.outOfStock}</p>
          </Card>
        </div>
      )}

      {/* Barre actions */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un produit..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            Tous
          </Button>
          <Button
            variant={filter === 'low' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('low')}
          >
            <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Stock bas
          </Button>
          <Button
            variant={filter === 'out' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('out')}
          >
            <XCircle className="w-3.5 h-3.5 mr-1" /> Ruptures
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setHistoryOpen(true)
              loadHistory()
            }}
          >
            <History className="w-3.5 h-3.5 mr-1" /> Historique
          </Button>
        </div>
      </div>

      {/* Liste produits avec contrôles stock */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Chargement...</div>
      ) : filteredProducts.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucun produit trouvé</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {filteredProducts.map(product => {
              const isOutOfStock = product.stock === 0
              const isLowStock = product.stock > 0 && product.stock <= product.lowStockThreshold
              return (
                <div key={product.id} className="p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    {/* Image */}
                    <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden shrink-0">
                      {product.imageUrl && (
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                      )}
                    </div>

                    {/* Infos */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium line-clamp-1">{product.name}</p>
                        {product.isPromo && (
                          <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/30">
                            Promo
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {product.category.iconUrl} {product.category.name} · {formatPrice(product.priceCents)}/{product.unit}
                      </p>
                    </div>

                    {/* Stock actuel */}
                    <div className="text-right shrink-0 min-w-[80px]">
                      {isOutOfStock ? (
                        <Badge variant="destructive" className="text-[10px]">Rupture</Badge>
                      ) : isLowStock ? (
                        <Badge variant="outline" className="text-[10px] bg-orange-50 text-orange-700 border-orange-300">
                          Bas : {product.stock}
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px] bg-savane/10 text-savane" style={{ color: '#4D7C57' }}>
                          {product.stock} en stock
                        </Badge>
                      )}
                      <p className="text-[9px] text-muted-foreground mt-0.5">seuil: {product.lowStockThreshold}</p>
                    </div>

                    {/* Contrôles rapides */}
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 border-destructive text-destructive hover:bg-destructive/10"
                        onClick={() => quickAdjust(product, -1)}
                        disabled={product.stock === 0}
                        aria-label="Retirer 1"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 border-savane text-savane hover:bg-savane/10" style={{ borderColor: '#4D7C57', color: '#4D7C57' }}
                        onClick={() => quickAdjust(product, 1)}
                        aria-label="Ajouter 1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 text-xs"
                        onClick={() => openAdjust(product, 'restock')}
                      >
                        <Edit3 className="w-3.5 h-3.5 mr-1" /> Gérer
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Modal d'ajustement manuel */}
      <Sheet open={!!adjustProduct} onOpenChange={(open) => { if (!open) setAdjustProduct(null) }}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {adjustProduct && (
            <>
              <SheetHeader>
                <SheetTitle>Gérer le stock</SheetTitle>
              </SheetHeader>

              <div className="p-4 space-y-4">
                {/* Produit */}
                <Card className="p-3 flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg bg-muted overflow-hidden shrink-0">
                    {adjustProduct.imageUrl && (
                      <img src={adjustProduct.imageUrl} alt="" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold line-clamp-1">{adjustProduct.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatPrice(adjustProduct.priceCents)}/{adjustProduct.unit}
                    </p>
                    <div className="mt-1">
                      <Badge variant="outline" className="text-[10px]">
                        Stock actuel : <span className="font-bold ml-1">{adjustProduct.stock}</span>
                      </Badge>
                    </div>
                  </div>
                </Card>

                {/* Choix de l'action */}
                <div>
                  <Label className="text-xs font-semibold">Type d'action</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {[
                      { key: 'restock' as const, label: 'Réappro', icon: PackagePlus, color: 'border-savane text-savane' },
                      { key: 'loss' as const, label: 'Perte/Casse', icon: TrendingDown, color: 'border-destructive text-destructive' },
                      { key: 'adjustment' as const, label: 'Ajuster ±', icon: Edit3, color: 'border-or text-or' },
                      { key: 'set' as const, label: 'Définir', icon: RotateCcw, color: 'border-purple-500 text-purple-600' },
                    ].map(opt => {
                      const isActive = adjustAction === opt.key
                      const Icon = opt.icon
                      return (
                        <button
                          key={opt.key}
                          onClick={() => {
                            setAdjustAction(opt.key)
                            if (opt.key === 'set') setAdjustQuantity(adjustProduct.stock)
                            else if (opt.key === 'loss') setAdjustQuantity(1)
                            else if (opt.key === 'restock') setAdjustQuantity(1)
                            else setAdjustQuantity(1)
                          }}
                          className={`flex flex-col items-center gap-1 p-3 rounded-lg border-2 text-xs font-medium transition-all ${
                            isActive
                              ? `${opt.color} bg-current/5`
                              : 'border-border hover:bg-muted'
                          }`}
                          style={isActive ? { borderColor: opt.color.includes('savane') ? '#4D7C57' : opt.color.includes('destructive') ? undefined : opt.color.includes('or') ? '#B78428' : undefined } : {}}
                        >
                          <Icon className="w-5 h-5" />
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Quantité */}
                <div>
                  <Label htmlFor="qty">
                    {adjustAction === 'set' ? 'Nouveau stock exact' : 'Quantité'}
                  </Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-10 w-10"
                      onClick={() => setAdjustQuantity(Math.max(0, adjustQuantity - 1))}
                      aria-label="Diminuer"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      id="qty"
                      type="number"
                      min="0"
                      value={adjustQuantity}
                      onChange={(e) => setAdjustQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                      className="text-center text-lg font-bold"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-10 w-10"
                      onClick={() => setAdjustQuantity(adjustQuantity + 1)}
                      aria-label="Augmenter"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {/* Raccourcis */}
                  {adjustAction !== 'set' && (
                    <div className="flex gap-1.5 mt-2">
                      {[5, 10, 20, 50].map(q => (
                        <Button
                          key={q}
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs flex-1"
                          onClick={() => setAdjustQuantity(q)}
                        >
                          +{q}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Raison (optionnel) */}
                <div>
                  <Label htmlFor="reason">Raison (optionnel)</Label>
                  <Input
                    id="reason"
                    value={adjustReason}
                    onChange={(e) => setAdjustReason(e.target.value)}
                    placeholder={
                      adjustAction === 'restock' ? 'Ex : Réception fournisseur, commande XYZ...' :
                      adjustAction === 'loss' ? 'Ex : Casse, péremption, vol...' :
                      adjustAction === 'set' ? 'Ex : Inventaire du 15/06...' :
                      'Ex : Erreur de saisie initiale...'
                    }
                  />
                </div>

                {/* Aperçu résultat */}
                <Card className="p-3 bg-muted">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Stock actuel</span>
                    <span className="font-semibold">{adjustProduct.stock}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-1">
                    <span className="text-muted-foreground">
                      {adjustAction === 'restock' && 'Ajout'}
                      {adjustAction === 'loss' && 'Retrait'}
                      {adjustAction === 'adjustment' && 'Ajustement'}
                      {adjustAction === 'set' && 'Nouveau stock'}
                    </span>
                    <span className={`font-bold ${
                      adjustAction === 'loss' ? 'text-destructive' :
                      adjustAction === 'restock' ? 'text-savane' :
                      'text-primary'
                    }`} style={adjustAction === 'restock' ? { color: '#4D7C57' } : {}}>
                      {adjustAction === 'set'
                        ? adjustQuantity
                        : `${adjustAction === 'loss' ? '-' : '+'}${adjustQuantity}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-2 pt-2 border-t border-border">
                    <span className="font-semibold">Nouveau stock</span>
                    <span className="text-lg font-bold text-primary">
                      {adjustAction === 'set'
                        ? adjustQuantity
                        : Math.max(0, adjustProduct.stock + (adjustAction === 'loss' ? -adjustQuantity : adjustQuantity))}
                    </span>
                  </div>
                </Card>
              </div>

              <SheetFooter className="p-4 border-t border-border">
                <Button
                  variant="outline"
                  onClick={() => setAdjustProduct(null)}
                  disabled={submitting}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleAdjust}
                  disabled={submitting || (adjustAction !== 'set' && adjustQuantity === 0)}
                >
                  {submitting ? 'Traitement...' : 'Confirmer'}
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Modal historique */}
      <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <History className="w-4 h-4" /> Historique des mouvements
            </SheetTitle>
          </SheetHeader>

          <div className="p-4 space-y-4">
            {/* Filtre produit */}
            <div>
              <Label className="text-xs">Filtrer par produit</Label>
              <Select
                value={historyProductFilter}
                onValueChange={(v) => {
                  setHistoryProductFilter(v)
                  loadHistory(v)
                }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les produits</SelectItem>
                  {products.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Liste mouvements */}
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {movements.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-xs">Aucun mouvement enregistré</p>
                </div>
              ) : (
                movements.map(m => {
                  const config = MOVEMENT_TYPE_CONFIG[m.type] ?? MOVEMENT_TYPE_CONFIG.adjustment
                  const Icon = config.icon
                  const isPositive = m.quantityChange >= 0
                  return (
                    <div key={m.id} className="flex items-start gap-3 p-2.5 bg-muted rounded-lg">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isPositive ? 'bg-savane/10' : 'bg-destructive/10'
                      }`} style={isPositive ? { background: '#4D7C5715' } : {}}>
                        <Icon className={`w-4 h-4 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold line-clamp-1">{m.product.name}</p>
                          <span className={`text-xs font-bold shrink-0 ${isPositive ? 'text-savane' : 'text-destructive'}`} style={isPositive ? { color: '#4D7C57' } : {}}>
                            {isPositive ? '+' : ''}{m.quantityChange}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                          <Badge variant="outline" className="text-[9px] h-4">
                            {config.label}
                          </Badge>
                          <span>{m.previousStock} → {m.newStock}</span>
                          <span>· {timeAgo(m.createdAt)}</span>
                        </div>
                        {m.reason && (
                          <p className="text-[10px] text-muted-foreground mt-1 italic">
                            "{m.reason}"
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Légende */}
            <Card className="p-3 bg-muted">
              <p className="text-xs font-semibold mb-2">Légende des types</p>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                {Object.entries(MOVEMENT_TYPE_CONFIG).map(([key, conf]) => {
                  const Icon = conf.icon
                  return (
                    <div key={key} className="flex items-center gap-1.5">
                      <Icon className={`w-3 h-3 ${conf.color}`} />
                      <span>{conf.label}</span>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
