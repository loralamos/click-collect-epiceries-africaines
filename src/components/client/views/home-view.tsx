'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { formatPrice } from '@/lib/format'
import { Store as StoreType, Product as ProductType, Category as CategoryType } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Search, MapPin, Star, TrendingUp, Clock, ChevronRight } from 'lucide-react'

type StoreWithCount = StoreType & { _count?: { products: number } }

export function HomeView() {
  const setClientView = useAppStore((s) => s.setClientView)
  const selectStore = useAppStore((s) => s.selectStore)
  const selectProduct = useAppStore((s) => s.selectProduct)
  const addToCart = useAppStore((s) => s.addToCart)

  const [stores, setStores] = useState<StoreWithCount[]>([])
  const [promos, setPromos] = useState<(ProductType & { store: { name: string } })[]>([])
  const [featured, setFeatured] = useState<(ProductType & { store: { name: string } })[]>([])
  const [categories, setCategories] = useState<CategoryType[]>([])

  useEffect(() => {
    Promise.all([
      fetch('/api/stores').then(r => r.json()),
      fetch('/api/products?promo=true&limit=10').then(r => r.json()),
      fetch('/api/products?featured=true&limit=6').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]).then(([s, p, f, c]) => {
      setStores(s.stores ?? [])
      setPromos(p.products ?? [])
      setFeatured(f.products ?? [])
      setCategories(c.categories ?? [])
    }).catch(console.error)
  }, [])

  return (
    <div className="animate-fade-in-up">
      {/* Hero */}
      <section className="px-4 pt-4 pb-2">
        <div className="gradient-warm rounded-2xl p-5 text-white relative overflow-hidden">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/10 rounded-full" />
          <div className="absolute -right-2 top-8 w-20 h-20 bg-white/5 rounded-full" />
          <div className="relative">
            <p className="text-xs uppercase tracking-wider opacity-90 mb-1">Bonjour 👋</p>
            <h1 className="text-2xl font-bold leading-tight mb-2">
              Vos produits africains<br />à portée de clic
            </h1>
            <p className="text-sm opacity-90 mb-4">
              Commandez en ligne, retirez en magasin en 30 minutes
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="bg-white text-primary hover:bg-white/90"
              onClick={() => setClientView('search')}
            >
              <Search className="w-4 h-4 mr-1.5" /> Rechercher un produit
            </Button>
          </div>
        </div>
      </section>

      {/* Recherche rapide */}
      <section className="px-4 py-3">
        <button
          onClick={() => setClientView('search')}
          className="w-full flex items-center gap-2 p-3.5 bg-muted rounded-xl border border-border text-muted-foreground hover:border-primary transition-colors"
        >
          <Search className="w-5 h-5" />
          <span className="text-sm">Que cherchez-vous aujourd'hui ?</span>
        </button>
      </section>

      {/* Catégories */}
      <section className="px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold">Catégories</h2>
          <button className="text-xs text-primary font-medium" onClick={() => setClientView('search')}>
            Tout voir
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {categories.slice(0, 8).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setClientView('search')}
              className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-muted transition-colors"
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                style={{ backgroundColor: (cat.color ?? '#7E7047') + '20' }}
              >
                {cat.iconUrl ?? '🛒'}
              </div>
              <span className="text-[10px] font-medium text-center leading-tight line-clamp-2">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Magasins à proximité */}
      <section className="px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold">Magasins près de vous</h2>
          <button className="text-xs text-primary font-medium" onClick={() => setClientView('stores')}>
            Voir tout
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x">
          {stores.map((store) => (
            <button
              key={store.id}
              onClick={() => selectStore(store.id)}
              className="snap-start shrink-0 w-64 text-left"
            >
              <Card className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="h-24 bg-muted relative">
                  {store.coverUrl && (
                     
                    <img
                      src={store.coverUrl}
                      alt={store.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur rounded-full px-2 py-0.5 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-or text-or" style={{ fill: '#B78428', color: '#B78428' }} />
                    <span className="text-xs font-bold">{store.rating.toFixed(1)}</span>
                  </div>
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm mb-1 line-clamp-1">{store.name}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                    <MapPin className="w-3 h-3" /> {store.city} · {store.postalCode}
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[10px] h-5">
                      <Clock className="w-2.5 h-2.5 mr-0.5" /> 10h-20h
                    </Badge>
                    {store.isOpen && (
                      <Badge className="text-[10px] h-5 bg-savane text-white">Ouvert</Badge>
                    )}
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>
      </section>

      {/* Promotions */}
      {promos.length > 0 && (
        <section className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-primary" /> Promotions
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {promos.slice(0, 4).map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <button
                  className="w-full text-left"
                  onClick={() => selectProduct(product.id)}
                >
                  <div className="aspect-square bg-muted relative">
                    {product.imageUrl && (
                       
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    )}
                    <Badge className="absolute top-2 left-2 bg-primary text-white text-[10px]">
                      -{Math.round((1 - product.priceCents / (product.oldPriceCents ?? product.priceCents)) * 100)}%
                    </Badge>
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
                    className="w-full h-8 text-xs"
                    onClick={(e) => {
                      e.stopPropagation()
                      addToCart({
                        productId: product.id,
                        name: product.name,
                        imageUrl: product.imageUrl,
                        priceCents: product.priceCents,
                        unit: product.unit,
                        storeId: product.storeId,
                        storeName: product.store.name,
                      })
                    }}
                  >
                    + Panier
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Produits populaires */}
      {featured.length > 0 && (
        <section className="px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold">Produits populaires</h2>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x">
            {featured.map((product) => (
              <Card key={product.id} className="snap-start shrink-0 w-36 overflow-hidden hover:shadow-md transition-shadow">
                <button
                  className="w-full text-left"
                  onClick={() => selectProduct(product.id)}
                >
                  <div className="aspect-square bg-muted">
                    {product.imageUrl && (
                       
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium line-clamp-2 mb-1 h-8">{product.name}</p>
                    <p className="text-sm font-bold text-primary">{formatPrice(product.priceCents)}</p>
                    <p className="text-[10px] text-muted-foreground">/ {product.unit}</p>
                  </div>
                </button>
              </Card>
            ))}
          </div>
        </section>
      )}

      <div className="h-4" />
    </div>
  )
}
