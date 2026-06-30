'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Product as ProductType, Category as CategoryType } from '@/lib/types'
import { formatPrice } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Search, Plus, Apple, AlertTriangle, Pencil, Package, CheckSquare, X, Edit3, Percent, TrendingUp } from 'lucide-react'

export function ProductsView() {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const pushToast = useAppStore((s) => s.pushToast)

  const [products, setProducts] = useState<(ProductType & { category: CategoryType })[]>([])
  const [categories, setCategories] = useState<CategoryType[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'promo' | 'low_stock'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  // Mode édition en masse
  const [bulkMode, setBulkMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkEditOpen, setBulkEditOpen] = useState(false)
  const [bulkForm, setBulkForm] = useState({
    action: 'percent_increase', // percent_increase | percent_decrease | fixed_set | add_stock
    value: 10,
  })

  const loadProducts = () => {
    if (!storeId) return
    setLoading(true)
    fetch(`/api/products?storeId=${storeId}&limit=1000`)
      .then(r => r.json())
      .then(data => setProducts(data.products ?? []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadProducts()
    fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.categories ?? []))
  }, [storeId])   

  const filtered = products.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false
    if (filter === 'promo' && !p.isPromo) return false
    if (filter === 'low_stock' && p.stock > p.lowStockThreshold) return false
    return true
  })

  const selectedProduct = products.find(p => p.id === selectedId)
  const [editForm, setEditForm] = useState<{
    name: string
    priceCents: number
    stock: number
    categoryId: string
    description: string
    isPromo: boolean
    oldPriceCents: number | null
  } | null>(null)

  useEffect(() => {
    if (selectedProduct) {
      setEditForm({
        name: selectedProduct.name,
        priceCents: selectedProduct.priceCents,
        stock: selectedProduct.stock,
        categoryId: selectedProduct.categoryId,
        description: selectedProduct.description,
        isPromo: selectedProduct.isPromo,
        oldPriceCents: selectedProduct.oldPriceCents ?? null,
      })
    }
  }, [selectedProduct])

  const handleSave = async () => {
    if (!selectedProduct || !editForm) return
    try {
      const res = await fetch(`/api/products/${selectedProduct.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) throw new Error('Erreur')
      pushToast('Produit mis à jour', 'success')
      setSelectedId(null)
      loadProducts()
    } catch {
      pushToast('Erreur lors de la mise à jour', 'error')
    }
  }

  return (
    <div className="space-y-4">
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
            variant={filter === 'promo' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('promo')}
          >
            En promo
          </Button>
          <Button
            variant={filter === 'low_stock' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('low_stock')}
          >
            <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Stock bas
          </Button>
          <Button
            variant={bulkMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setBulkMode(!bulkMode)
              setSelectedIds(new Set())
            }}
          >
            <CheckSquare className="w-3.5 h-3.5 mr-1" /> {bulkMode ? 'Annuler sélection' : 'Sélection multiple'}
          </Button>
        </div>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-1" /> Ajouter
        </Button>
      </div>

      {/* Barre actions en masse */}
      {bulkMode && (
        <Card className="p-3 bg-primary/5 border-primary/30">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <Checkbox
                checked={selectedIds.size === filtered.length && filtered.length > 0}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setSelectedIds(new Set(filtered.map(p => p.id)))
                  } else {
                    setSelectedIds(new Set())
                  }
                }}
              />
              <span className="text-sm font-medium">
                {selectedIds.size} produit{selectedIds.size > 1 ? 's' : ''} sélectionné{selectedIds.size > 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={selectedIds.size === 0}
                onClick={() => setBulkEditOpen(true)}
              >
                <Edit3 className="w-3.5 h-3.5 mr-1" /> Modifier prix/stock
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={selectedIds.size === 0}
                onClick={async () => {
                  // Applique promo 10% à tous les sélectionnés
                  for (const id of selectedIds) {
                    const p = products.find(pp => pp.id === id)
                    if (p) {
                      await fetch(`/api/products/${id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          isPromo: true,
                          oldPriceCents: p.priceCents,
                          priceCents: Math.round(p.priceCents * 0.9),
                        }),
                      })
                    }
                  }
                  pushToast(`${selectedIds.size} produit(s) en promo -10%`, 'success')
                  setBulkMode(false)
                  setSelectedIds(new Set())
                  loadProducts()
                }}
              >
                <Percent className="w-3.5 h-3.5 mr-1" /> Promo -10%
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={selectedIds.size === 0}
                onClick={async () => {
                  for (const id of selectedIds) {
                    await fetch(`/api/products/${id}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ isPromo: false, oldPriceCents: null }),
                    })
                  }
                  pushToast('Promo retirée des produits sélectionnés', 'success')
                  setBulkMode(false)
                  setSelectedIds(new Set())
                  loadProducts()
                }}
              >
                Retirer promo
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setBulkMode(false)
                  setSelectedIds(new Set())
                }}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Stats résumé */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Total produits</p>
          <p className="text-xl font-bold">{products.length}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">En promotion</p>
          <p className="text-xl font-bold text-primary">{products.filter(p => p.isPromo).length}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Stock bas</p>
          <p className="text-xl font-bold text-or" style={{ color: '#B78428' }}>
            {products.filter(p => p.stock <= p.lowStockThreshold).length}
          </p>
        </Card>
      </div>

      {/* Liste produits */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Chargement...</div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucun produit trouvé</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {filtered.map(product => (
              <div
                key={product.id}
                className={`flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors ${
                  bulkMode && selectedIds.has(product.id) ? 'bg-primary/5' : ''
                }`}
              >
                {bulkMode && (
                  <Checkbox
                    checked={selectedIds.has(product.id)}
                    onCheckedChange={(checked) => {
                      const newSet = new Set(selectedIds)
                      if (checked) newSet.add(product.id)
                      else newSet.delete(product.id)
                      setSelectedIds(newSet)
                    }}
                  />
                )}
                <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden shrink-0">
                  {product.imageUrl && (
                     
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium line-clamp-1">{product.name}</p>
                    {product.isPromo && (
                      <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/30">
                        Promo
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{product.category.name}</p>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold">{formatPrice(product.priceCents)}</p>
                  <p className="text-[10px] text-muted-foreground">/ {product.unit}</p>
                </div>
                <div className="text-right">
                  {product.stock <= product.lowStockThreshold ? (
                    <Badge variant="destructive" className="text-[10px]">
                      <AlertTriangle className="w-2.5 h-2.5 mr-0.5" /> {product.stock}
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-[10px]">
                      Stock: {product.stock}
                    </Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setSelectedId(product.id)}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Modal édition en masse */}
      <Sheet open={bulkEditOpen} onOpenChange={setBulkEditOpen}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Modification en masse - {selectedIds.size} produit(s)</SheetTitle>
          </SheetHeader>
          <div className="p-4 space-y-4">
            <Card className="p-3 bg-muted">
              <p className="text-xs">
                <strong>{selectedIds.size}</strong> produit(s) seront modifiés en une seule opération.
                Choisissez l'action à appliquer à tous.
              </p>
            </Card>

            <div>
              <Label>Action</Label>
              <Select value={bulkForm.action} onValueChange={(v) => setBulkForm({ ...bulkForm, action: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent_increase">Augmenter le prix de X%</SelectItem>
                  <SelectItem value="percent_decrease">Baisser le prix de X%</SelectItem>
                  <SelectItem value="fixed_set">Définir un prix fixe (€)</SelectItem>
                  <SelectItem value="add_stock">Ajouter du stock</SelectItem>
                  <SelectItem value="remove_stock">Retirer du stock</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>
                {bulkForm.action === 'percent_increase' && 'Pourcentage d\'augmentation (%)'}
                {bulkForm.action === 'percent_decrease' && 'Pourcentage de baisse (%)'}
                {bulkForm.action === 'fixed_set' && 'Nouveau prix (€)'}
                {bulkForm.action === 'add_stock' && 'Quantité à ajouter'}
                {bulkForm.action === 'remove_stock' && 'Quantité à retirer'}
              </Label>
              <Input
                type="number"
                step={bulkForm.action.includes('percent') ? '0.5' : '1'}
                value={bulkForm.value}
                onChange={(e) => setBulkForm({ ...bulkForm, value: parseFloat(e.target.value) })}
              />
            </div>

            {/* Aperçu impact */}
            <Card className="p-3 bg-muted/50">
              <p className="text-xs font-semibold mb-2">Aperçu de l'impact</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {Array.from(selectedIds).slice(0, 5).map(id => {
                  const p = products.find(pp => pp.id === id)
                  if (!p) return null
                  let newPrice = p.priceCents
                  let newStock = p.stock
                  if (bulkForm.action === 'percent_increase') newPrice = Math.round(p.priceCents * (1 + bulkForm.value / 100))
                  else if (bulkForm.action === 'percent_decrease') newPrice = Math.round(p.priceCents * (1 - bulkForm.value / 100))
                  else if (bulkForm.action === 'fixed_set') newPrice = Math.round(bulkForm.value * 100)
                  else if (bulkForm.action === 'add_stock') newStock = p.stock + bulkForm.value
                  else if (bulkForm.action === 'remove_stock') newStock = Math.max(0, p.stock - bulkForm.value)
                  return (
                    <div key={id} className="flex items-center justify-between text-[10px]">
                      <span className="truncate flex-1">{p.name}</span>
                      <span className="text-muted-foreground">
                        {bulkForm.action.includes('stock')
                          ? `${p.stock} → ${newStock}`
                          : `${formatPrice(p.priceCents)} → ${formatPrice(newPrice)}`
                        }
                      </span>
                    </div>
                  )
                })}
                {selectedIds.size > 5 && <p className="text-[10px] text-muted-foreground">+ {selectedIds.size - 5} autres...</p>}
              </div>
            </Card>
          </div>
          <SheetFooter className="p-4 border-t border-border">
            <Button variant="outline" onClick={() => setBulkEditOpen(false)}>Annuler</Button>
            <Button
              onClick={async () => {
                for (const id of selectedIds) {
                  const p = products.find(pp => pp.id === id)
                  if (!p) continue
                  const update: any = {}
                  if (bulkForm.action === 'percent_increase') {
                    update.priceCents = Math.round(p.priceCents * (1 + bulkForm.value / 100))
                  } else if (bulkForm.action === 'percent_decrease') {
                    update.priceCents = Math.round(p.priceCents * (1 - bulkForm.value / 100))
                  } else if (bulkForm.action === 'fixed_set') {
                    update.priceCents = Math.round(bulkForm.value * 100)
                  } else if (bulkForm.action === 'add_stock') {
                    update.stock = p.stock + bulkForm.value
                  } else if (bulkForm.action === 'remove_stock') {
                    update.stock = Math.max(0, p.stock - bulkForm.value)
                  }
                  await fetch(`/api/products/${id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(update),
                  })
                }
                pushToast(`${selectedIds.size} produit(s) modifié(s)`, 'success')
                setBulkEditOpen(false)
                setBulkMode(false)
                setSelectedIds(new Set())
                loadProducts()
              }}
            >
              Appliquer à {selectedIds.size} produit(s)
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Modal édition unitaire */}
      <Sheet open={!!selectedId} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {selectedProduct && editForm && (
            <>
              <SheetHeader>
                <SheetTitle>Modifier le produit</SheetTitle>
              </SheetHeader>
              <div className="p-4 space-y-4">
                {/* Aperçu */}
                <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                  <div className="w-16 h-16 rounded-lg bg-white overflow-hidden">
                    {selectedProduct.imageUrl && (
                       
                      <img src={selectedProduct.imageUrl} alt="" className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{selectedProduct.name}</p>
                    <p className="text-xs text-muted-foreground">{selectedProduct.category.name}</p>
                  </div>
                </div>

                <div>
                  <Label htmlFor="name">Nom du produit</Label>
                  <Input
                    id="name"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    className="w-full p-2 bg-background border border-input rounded-md text-sm min-h-[80px]"
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="price">Prix (€)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={editForm.priceCents / 100}
                      onChange={(e) => setEditForm({ ...editForm, priceCents: Math.round(parseFloat(e.target.value || '0') * 100) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="stock">Stock</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={editForm.stock}
                      onChange={(e) => setEditForm({ ...editForm, stock: parseInt(e.target.value || '0') })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="category">Catégorie</Label>
                  <Select
                    value={editForm.categoryId}
                    onValueChange={(v) => setEditForm({ ...editForm, categoryId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(c => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.iconUrl} {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isPromo"
                    checked={editForm.isPromo}
                    onChange={(e) => setEditForm({ ...editForm, isPromo: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="isPromo" className="cursor-pointer">En promotion</Label>
                </div>

                {editForm.isPromo && (
                  <div>
                    <Label htmlFor="oldPrice">Ancien prix (€)</Label>
                    <Input
                      id="oldPrice"
                      type="number"
                      step="0.01"
                      value={editForm.oldPriceCents ? editForm.oldPriceCents / 100 : ''}
                      onChange={(e) => setEditForm({
                        ...editForm,
                        oldPriceCents: e.target.value ? Math.round(parseFloat(e.target.value) * 100) : null
                      })}
                    />
                  </div>
                )}
              </div>

              <SheetFooter className="p-4 border-t border-border">
                <Button variant="outline" onClick={() => setSelectedId(null)}>
                  Annuler
                </Button>
                <Button onClick={handleSave}>
                  Enregistrer
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
