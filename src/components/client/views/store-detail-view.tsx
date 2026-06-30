'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Store as StoreType, Product as ProductType, Category as CategoryType } from '@/lib/types'
import { formatPrice } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, MapPin, Clock, Phone, ArrowLeft, Search, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StoreDetailView() {
  const storeId = useAppStore((s) => s.selectedStoreId)
  const selectProduct = useAppStore((s) => s.selectProduct)
  const setClientView = useAppStore((s) => s.setClientView)
  const addToCart = useAppStore((s) => s.addToCart)

  const [store, setStore] = useState<(StoreType & { products: (ProductType & { category: CategoryType })[]; owner: { fullName: string } }) | null>(null)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  useEffect(() => {
    if (!storeId) return
    fetch(`/api/stores/${storeId}`)
      .then(r => r.json())
      .then(data => setStore(data.store))
      .catch(console.error)
  }, [storeId])

  if (!store) {
    return <div className="p-4 text-center text-muted-foreground">Chargement...</div>
  }

  const categories = Array.from(new Set(store.products.map(p => p.category.id)))
    .map(id => store.products.find(p => p.category.id === id)?.category)
    .filter((c): c is CategoryType => !!c)

  const filtered = store.products.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.description.toLowerCase().includes(search.toLowerCase())) {
      return false
    }
    if (activeCategory && p.category.id !== activeCategory) return false
    return true
  })

  return (
    <div className="animate-fade-in-up">
      {/* Cover */}
      <div className="relative h-40 bg-muted">
        {store.coverUrl && (
           
          <img src={store.coverUrl} alt={store.name} className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <button
          onClick={() => setClientView('stores')}
          className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-gray-900 hover:bg-white"
          aria-label="Retour"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <h1 className="text-xl font-bold drop-shadow">{store.name}</h1>
          <div className="flex items-center gap-2 text-xs mt-1">
            <Star className="w-3.5 h-3.5" style={{ fill: '#B78428', color: '#B78428' }} />
            <span className="font-semibold">{store.rating.toFixed(1)}</span>
            <span className="opacity-90">·</span>
            <span className="opacity-90">{store.reviewsCount} avis</span>
            <span className="opacity-90">·</span>
            <span className="opacity-90">{store.products.length} produits</span>
          </div>
        </div>
      </div>

      {/* Infos pratiques */}
      <div className="px-4 py-3 border-b border-border">
        <p className="text-sm text-muted-foreground mb-3">{store.description}</p>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="text-center font-medium">{store.postalCode}</span>
          </div>
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted">
            <Clock className="w-4 h-4 text-primary" />
            <span className="font-medium">10h-20h</span>
          </div>
          <div className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted">
            <Phone className="w-4 h-4 text-primary" />
            <span className="font-medium truncate">{store.phone.slice(-8)}</span>
          </div>
        </div>
      </div>

      {/* Recherche + filtres */}
      <div className="px-4 py-3 sticky top-0 bg-background/95 backdrop-blur-md z-10 border-b border-border">
        <div className="flex items-center gap-2 p-2.5 bg-muted rounded-lg mb-2">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Rechercher dans ce magasin"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent outline-none text-sm"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <Button
            variant={activeCategory === null ? 'default' : 'outline'}
            size="sm"
            className="shrink-0 rounded-full h-7 text-xs"
            onClick={() => setActiveCategory(null)}
          >
            Tout
          </Button>
          {categories.map(cat => (
            <Button
              key={cat.id}
              variant={activeCategory === cat.id ? 'default' : 'outline'}
              size="sm"
              className="shrink-0 rounded-full h-7 text-xs"
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.iconUrl} {cat.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Liste produits */}
      <div className="px-4 py-3">
        <p className="text-xs text-muted-foreground mb-3">{filtered.length} produits</p>
        <div className="grid grid-cols-2 gap-3">
          {filtered.map(product => (
            <Card key={product.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <button
                className="w-full text-left"
                onClick={() => selectProduct(product.id)}
              >
                <div className="aspect-square bg-muted relative">
                  {product.imageUrl && (
                     
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                  )}
                  {product.isPromo && product.oldPriceCents && (
                    <Badge className="absolute top-2 left-2 bg-primary text-white text-[10px]">
                      -{Math.round((1 - product.priceCents / product.oldPriceCents) * 100)}%
                    </Badge>
                  )}
                  {product.stock <= product.lowStockThreshold && (
                    <Badge variant="destructive" className="absolute top-2 right-2 text-[10px]">
                      Stock bas
                    </Badge>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-medium line-clamp-2 mb-1 h-8">{product.name}</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm font-bold text-primary">{formatPrice(product.priceCents)}</span>
                    {product.oldPriceCents && (
                      <span className="text-[10px] text-muted-foreground line-through">
                        {formatPrice(product.oldPriceCents)}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground">/ {product.unit}</p>
                </div>
              </button>
              <div className="px-2.5 pb-2.5">
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full h-8 text-xs border-primary text-primary hover:bg-primary hover:text-white"
                  onClick={() => addToCart({
                    productId: product.id,
                    name: product.name,
                    imageUrl: product.imageUrl,
                    priceCents: product.priceCents,
                    unit: product.unit,
                    storeId: store.id,
                    storeName: store.name,
                  })}
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Ajouter
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
