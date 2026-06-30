'use client'

import { useEffect, useState } from 'react'
import { AdminStore } from '@/lib/types'
import { formatPrice, formatDate } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { useAppStore } from '@/lib/store'
import { Search, Store as StoreIcon, Star, MapPin, Phone, Package, Euro, CheckCircle2, Ban, Trash2, AlertTriangle, Clock } from 'lucide-react'

export function StoresView() {
  const pushToast = useAppStore((s) => s.pushToast)
  const [stores, setStores] = useState<AdminStore[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'pending' | 'suspended'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const loadStores = () => {
    setLoading(true)
    fetch('/api/admin/stores')
      .then(r => r.json())
      .then(data => {
        setStores(data.stores ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    loadStores()
  }, [])

  const handleUpdate = async (storeId: string, updates: Record<string, unknown>) => {
    try {
      const res = await fetch(`/api/admin/stores/${storeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (!res.ok) throw new Error('Erreur')
      const data = await res.json()
      setStores(prev => prev.map(s => s.id === storeId ? { ...s, ...data.store } : s))
      pushToast('Magasin mis à jour', 'success')
    } catch {
      pushToast('Erreur lors de la mise à jour', 'error')
    }
  }

  const handleDelete = async (storeId: string) => {
    if (!confirm('Supprimer définitivement ce magasin et toutes ses données ?')) return
    try {
      await fetch(`/api/admin/stores/${storeId}`, { method: 'DELETE' })
      setStores(prev => prev.filter(s => s.id !== storeId))
      setSelectedId(null)
      pushToast('Magasin supprimé', 'success')
    } catch {
      pushToast('Erreur lors de la suppression', 'error')
    }
  }

  const filtered = stores.filter(s => {
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.city.toLowerCase().includes(search.toLowerCase())) return false
    if (filter === 'active' && !s.isOpen) return false
    if (filter === 'pending' && s.isOpen) return false
    if (filter === 'suspended' && s.isOpen) return false
    return true
  })

  const selectedStore = stores.find(s => s.id === selectedId)

  const stats = {
    total: stores.length,
    active: stores.filter(s => s.isOpen).length,
    pending: stores.filter(s => !s.isOpen).length,
    totalRevenue: stores.reduce((sum, s) => sum + s.revenue, 0),
  }

  const filterTabs = [
    { key: 'all' as const, label: 'Tous', count: stats.total },
    { key: 'active' as const, label: 'Actifs', count: stats.active },
    { key: 'pending' as const, label: 'En attente', count: stats.pending },
  ]

  return (
    <div className="space-y-4">
      {/* Stats résumé */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Total magasins</p>
          <p className="text-xl font-bold">{stats.total}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Actifs</p>
          <p className="text-xl font-bold text-savane" style={{ color: '#4D7C57' }}>{stats.active}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">En attente validation</p>
          <p className="text-xl font-bold text-or" style={{ color: '#B78428' }}>{stats.pending}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">CA cumulé</p>
          <p className="text-xl font-bold text-primary">{formatPrice(stats.totalRevenue)}</p>
        </Card>
      </div>

      {/* Barre recherche + filtres */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, ville, code postal..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          {filterTabs.map(t => (
            <Button
              key={t.key}
              variant={filter === t.key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(t.key)}
            >
              {t.label} ({t.count})
            </Button>
          ))}
        </div>
      </div>

      {/* Liste magasins */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Chargement...</div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <StoreIcon className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucun magasin trouvé</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {filtered.map(store => (
              <div key={store.id} className="p-3 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  {/* Logo */}
                  <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden shrink-0">
                    {store.logoUrl && (
                      <img src={store.logoUrl} alt={store.name} className="w-full h-full object-cover" />
                    )}
                  </div>

                  {/* Infos */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold line-clamp-1">{store.name}</p>
                      {store.isOpen ? (
                        <Badge className="text-[10px] h-5 bg-savane text-white" style={{ background: '#4D7C57' }}>Actif</Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px] h-5 bg-orange-50 text-orange-700 border-orange-300">
                          <Clock className="w-2.5 h-2.5 mr-0.5" /> En attente
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-0.5">
                      <span className="flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5" style={{ fill: '#B78428', color: '#B78428' }} />
                        {store.rating.toFixed(1)}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-2.5 h-2.5" /> {store.city} {store.postalCode}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Package className="w-2.5 h-2.5" /> {store._count.products} produits
                      </span>
                      <span className="hidden sm:flex items-center gap-0.5">
                        <Euro className="w-2.5 h-2.5" /> {formatPrice(store.revenue)}
                      </span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Propriétaire : {store.owner.fullName ?? 'N/A'} · {store.owner.email}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    {!store.isOpen && (
                      <Button
                        size="sm"
                        className="h-8 bg-savane hover:bg-savane/90 text-xs" style={{ background: '#4D7C57' }}
                        onClick={() => handleUpdate(store.id, { isOpen: true })}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Valider
                      </Button>
                    )}
                    {store.isOpen && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs border-or text-or hover:bg-or/10" style={{ borderColor: '#B78428', color: '#B78428' }}
                        onClick={() => handleUpdate(store.id, { isOpen: false })}
                      >
                        <Ban className="w-3.5 h-3.5 mr-1" /> Suspendre
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 text-xs"
                      onClick={() => setSelectedId(store.id)}
                    >
                      Détails
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Détail magasin */}
      <Sheet open={!!selectedId} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedStore && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center justify-between">
                  <span>{selectedStore.name}</span>
                  {selectedStore.isOpen ? (
                    <Badge className="bg-savane text-white" style={{ background: '#4D7C57' }}>Actif</Badge>
                  ) : (
                    <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
                      En attente
                    </Badge>
                  )}
                </SheetTitle>
              </SheetHeader>

              <div className="p-4 space-y-4">
                {/* Cover */}
                <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                  {selectedStore.coverUrl && (
                    <img src={selectedStore.coverUrl} alt="" className="w-full h-full object-cover" />
                  )}
                </div>

                {/* Stats magasins */}
                <div className="grid grid-cols-3 gap-2">
                  <Card className="p-3 text-center">
                    <p className="text-[10px] text-muted-foreground">CA total</p>
                    <p className="text-lg font-bold text-primary">{formatPrice(selectedStore.revenue)}</p>
                  </Card>
                  <Card className="p-3 text-center">
                    <p className="text-[10px] text-muted-foreground">Commandes</p>
                    <p className="text-lg font-bold">{selectedStore.ordersCount}</p>
                  </Card>
                  <Card className="p-3 text-center">
                    <p className="text-[10px] text-muted-foreground">Produits</p>
                    <p className="text-lg font-bold">{selectedStore._count.products}</p>
                  </Card>
                </div>

                {/* Description */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-1">Description</p>
                  <p className="text-xs text-muted-foreground">{selectedStore.description}</p>
                </Card>

                {/* Coordonnées */}
                <Card className="p-3 space-y-2">
                  <p className="text-xs font-semibold mb-1">Coordonnées</p>
                  <div className="flex items-start gap-2 text-xs">
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground mt-0.5" />
                    <span>{selectedStore.address}, {selectedStore.postalCode} {selectedStore.city}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{selectedStore.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Star className="w-3.5 h-3.5" style={{ fill: '#B78428', color: '#B78428' }} />
                    <span>{selectedStore.rating.toFixed(1)} ({selectedStore.reviewsCount} avis)</span>
                  </div>
                </Card>

                {/* Propriétaire */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-2">Propriétaire</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {selectedStore.owner.fullName?.charAt(0) ?? 'M'}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{selectedStore.owner.fullName ?? 'N/A'}</p>
                      <p className="text-xs text-muted-foreground">{selectedStore.owner.email}</p>
                      <p className="text-xs text-muted-foreground">{selectedStore.owner.phone ?? '—'}</p>
                    </div>
                  </div>
                </Card>

                {/* Inscription */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-1">Inscription</p>
                  <p className="text-xs text-muted-foreground">
                    Inscrit le {formatDate(selectedStore.createdAt)}
                  </p>
                </Card>

                {/* Actions */}
                <div className="space-y-2 pt-2 border-t border-border">
                  {!selectedStore.isOpen ? (
                    <Button
                      className="w-full bg-savane hover:bg-savane/90" style={{ background: '#4D7C57' }}
                      onClick={() => {
                        handleUpdate(selectedStore.id, { isOpen: true })
                        setSelectedId(null)
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Valider l'inscription
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full border-or text-or hover:bg-or/10" style={{ borderColor: '#B78428', color: '#B78428' }}
                      onClick={() => {
                        handleUpdate(selectedStore.id, { isOpen: false })
                        setSelectedId(null)
                      }}
                    >
                      <Ban className="w-4 h-4 mr-2" /> Suspendre le magasin
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="w-full border-destructive text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(selectedStore.id)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Supprimer définitivement
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
