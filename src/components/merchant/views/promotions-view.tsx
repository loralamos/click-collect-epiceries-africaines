'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { formatPrice, formatDate } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Percent, Plus, Trash2, Pencil, Tag, Clock, TrendingUp, Gift, Target } from 'lucide-react'

type Promotion = {
  id: string
  name: string
  description: string | null
  type: string
  value: number
  targetType: string
  product: { id: string; name: string; imageUrl: string | null } | null
  startsAt: string
  endsAt: string
  maxUsages: number
  usagesCount: number
  isActive: boolean
  _count: { usages: number }
}

export function PromotionsView() {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const pushToast = useAppStore((s) => s.pushToast)

  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)

  // Formulaire
  const [form, setForm] = useState({
    name: '',
    description: '',
    type: 'percent',
    value: 10,
    targetType: 'all',
    productId: '',
    categoryId: '',
    startsAt: new Date().toISOString().slice(0, 16),
    endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    maxUsages: 0,
  })

  const loadPromotions = () => {
    if (!storeId) return
    setLoading(true)
    fetch(`/api/merchant/promotions?storeId=${storeId}`)
      .then(r => r.json())
      .then(data => {
        setPromotions(data.promotions ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    loadPromotions()
    if (storeId) {
      fetch(`/api/products?storeId=${storeId}&limit=1000`).then(r => r.json()).then(d => setProducts(d.products ?? []))
      fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.categories ?? []))
    }
  }, [storeId])

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/merchant/promotions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId,
          ...form,
          startsAt: new Date(form.startsAt).toISOString(),
          endsAt: new Date(form.endsAt).toISOString(),
        }),
      })
      if (!res.ok) throw new Error('Erreur')
      pushToast('Promotion créée', 'success')
      setIsCreating(false)
      setForm({
        name: '', description: '', type: 'percent', value: 10,
        targetType: 'all', productId: '', categoryId: '',
        startsAt: new Date().toISOString().slice(0, 16),
        endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
        maxUsages: 0,
      })
      loadPromotions()
    } catch {
      pushToast('Erreur création', 'error')
    }
  }

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      await fetch(`/api/merchant/promotions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      })
      setPromotions(prev => prev.map(p => p.id === id ? { ...p, isActive: !isActive } : p))
      pushToast(`Promotion ${!isActive ? 'activée' : 'désactivée'}`, 'success')
    } catch {
      pushToast('Erreur', 'error')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette promotion ?')) return
    try {
      await fetch(`/api/merchant/promotions/${id}`, { method: 'DELETE' })
      setPromotions(prev => prev.filter(p => p.id !== id))
      pushToast('Promotion supprimée', 'success')
    } catch {
      pushToast('Erreur', 'error')
    }
  }

  const isPromoActive = (p: Promotion) => {
    const now = new Date()
    return p.isActive && new Date(p.startsAt) <= now && new Date(p.endsAt) >= now
  }

  const stats = {
    total: promotions.length,
    active: promotions.filter(isPromoActive).length,
    usages: promotions.reduce((s, p) => s + p._count.usages, 0),
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <Tag className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] text-muted-foreground">Total promos</span>
          </div>
          <p className="text-xl font-bold">{stats.total}</p>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-3.5 h-3.5 text-savane" style={{ color: '#4D7C57' }} />
            <span className="text-[10px] text-muted-foreground">Actives</span>
          </div>
          <p className="text-xl font-bold text-savane" style={{ color: '#4D7C57' }}>{stats.active}</p>
        </Card>
        <Card className="p-3">
          <div className="flex items-center gap-2 mb-1">
            <Gift className="w-3.5 h-3.5 text-or" style={{ color: '#B78428' }} />
            <span className="text-[10px] text-muted-foreground">Utilisations</span>
          </div>
          <p className="text-xl font-bold text-or" style={{ color: '#B78428' }}>{stats.usages}</p>
        </Card>
      </div>

      {/* Bouton création */}
      <Button onClick={() => setIsCreating(true)} className="w-full">
        <Plus className="w-4 h-4 mr-2" /> Créer une promotion
      </Button>

      {/* Liste */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Chargement...</div>
      ) : promotions.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <Tag className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm font-medium mb-1">Aucune promotion</p>
          <p className="text-xs">Créez votre première promotion pour attirer plus de clients</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {promotions.map(promo => {
            const active = isPromoActive(promo)
            const now = new Date()
            const startsIn = new Date(promo.startsAt) > now
            const ended = new Date(promo.endsAt) < now
            return (
              <Card key={promo.id} className={`p-4 ${active ? 'ring-1 ring-savane' : 'opacity-75'}`} style={active ? { boxShadow: '0 0 0 1px #4D7C57' } : {}}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold">{promo.name}</p>
                      {active && <Badge className="bg-savane text-white text-[10px]" style={{ background: '#4D7C57' }}>Active</Badge>}
                      {startsIn && <Badge variant="outline" className="text-[10px]">À venir</Badge>}
                      {ended && <Badge variant="outline" className="text-[10px] bg-muted">Terminée</Badge>}
                    </div>
                    {promo.description && <p className="text-xs text-muted-foreground mt-1">{promo.description}</p>}
                  </div>
                  <Switch
                    checked={promo.isActive}
                    onCheckedChange={(v) => handleToggle(promo.id, v)}
                  />
                </div>

                <div className="flex items-center gap-3 text-xs mb-2">
                  <Badge variant="outline" className="text-[10px]">
                    {promo.type === 'percent' && <Percent className="w-2.5 h-2.5 mr-0.5" />}
                    {promo.type === 'percent' ? `${promo.value}%` : promo.type === 'fixed' ? `${promo.value}€` : 'Produit offert'}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    <Target className="w-2.5 h-2.5 mr-0.5" />
                    {promo.targetType === 'all' ? 'Tous produits' : promo.targetType === 'product' ? promo.product?.name : 'Catégorie'}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    <Clock className="w-2.5 h-2.5 mr-0.5" />
                    {formatDate(promo.startsAt)} → {formatDate(promo.endsAt)}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {promo._count.usages} utilisation{promo._count.usages > 1 ? 's' : ''}
                  </Badge>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-border">
                  <Button size="sm" variant="ghost" className="text-destructive h-7" onClick={() => handleDelete(promo.id)}>
                    <Trash2 className="w-3 h-3 mr-1" /> Supprimer
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Modal création */}
      <Sheet open={isCreating} onOpenChange={setIsCreating}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Nouvelle promotion</SheetTitle>
          </SheetHeader>

          <div className="p-4 space-y-4">
            <div>
              <Label>Nom de la promotion</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex : Promo Igname -20%"
              />
            </div>

            <div>
              <Label>Description (optionnel)</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Ex : Sur tous les tubercules frais"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Type de remise</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">Pourcentage (%)</SelectItem>
                    <SelectItem value="fixed">Montant fixe (€)</SelectItem>
                    <SelectItem value="product_free">Produit offert</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{form.type === 'percent' ? 'Valeur (%)' : form.type === 'fixed' ? 'Valeur (€)' : 'Quantité offerte'}</Label>
                <Input
                  type="number"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <Label>Ciblage</Label>
              <Select value={form.targetType} onValueChange={(v) => setForm({ ...form, targetType: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les produits</SelectItem>
                  <SelectItem value="product">Produit spécifique</SelectItem>
                  <SelectItem value="category">Catégorie</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {form.targetType === 'product' && (
              <div>
                <Label>Produit ciblé</Label>
                <Select value={form.productId} onValueChange={(v) => setForm({ ...form, productId: v })}>
                  <SelectTrigger><SelectValue placeholder="Choisir un produit" /></SelectTrigger>
                  <SelectContent>
                    {products.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {form.targetType === 'category' && (
              <div>
                <Label>Catégorie ciblée</Label>
                <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                  <SelectTrigger><SelectValue placeholder="Choisir une catégorie" /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.iconUrl} {c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Début</Label>
                <Input
                  type="datetime-local"
                  value={form.startsAt}
                  onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                />
              </div>
              <div>
                <Label>Fin</Label>
                <Input
                  type="datetime-local"
                  value={form.endsAt}
                  onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>Limite d'utilisations (0 = illimité)</Label>
              <Input
                type="number"
                value={form.maxUsages}
                onChange={(e) => setForm({ ...form, maxUsages: parseInt(e.target.value) || 0 })}
              />
            </div>

            {/* Aperçu */}
            <Card className="p-3 bg-muted">
              <p className="text-xs font-semibold mb-1">Aperçu</p>
              <div className="flex items-center gap-2">
                <Badge className="bg-primary text-white">
                  {form.type === 'percent' ? `-${form.value}%` : form.type === 'fixed' ? `-${form.value}€` : '1 offert'}
                </Badge>
                <span className="text-sm font-medium">{form.name || 'Nom promotion'}</span>
              </div>
            </Card>
          </div>

          <SheetFooter className="p-4 border-t border-border">
            <Button variant="outline" onClick={() => setIsCreating(false)}>Annuler</Button>
            <Button onClick={handleCreate} disabled={!form.name}>Créer</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
