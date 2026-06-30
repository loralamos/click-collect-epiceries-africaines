'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Product as ProductType, Category as CategoryType } from '@/lib/types'
import { formatPrice } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Search, X, Plus } from 'lucide-react'

export function SearchView() {
  const selectProduct = useAppStore((s) => s.selectProduct)
  const addToCart = useAppStore((s) => s.addToCart)

  const [products, setProducts] = useState<(ProductType & { store: { name: string }; category: CategoryType })[]>([])
  const [categories, setCategories] = useState<CategoryType[]>([])
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.categories ?? []))
  }, [])

  useEffect(() => {
    let cancelled = false
    const fetchData = async () => {
      try {
        const params = new URLSearchParams()
        if (search) params.set('search', search)
        if (activeCategory) params.set('categoryId', activeCategory)
        const r = await fetch(`/api/products?${params.toString()}`)
        const data = await r.json()
        if (!cancelled) {
          setProducts(data.products ?? [])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchData()
    return () => { cancelled = true }
  }, [search, activeCategory])

  return (
    <div className="animate-fade-in-up">
      {/* Barre de recherche */}
      <div className="px-4 py-3 sticky top-0 bg-background/95 backdrop-blur-md z-10 border-b border-border">
        <div className="flex items-center gap-2 p-3 bg-muted rounded-xl">
          <Search className="w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Rechercher : attiéké, yam, bissap..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent outline-none text-sm"
            autoFocus
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Effacer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Catégories */}
      <div className="px-4 py-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <Button
            variant={activeCategory === null ? 'default' : 'outline'}
            size="sm"
            className="shrink-0 rounded-full h-7 text-xs"
            onClick={() => setActiveCategory(null)}
          >
            Toutes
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

      {/* Résultats */}
      <div className="px-4 pb-4">
        <p className="text-xs text-muted-foreground mb-3">
          {loading ? 'Recherche...' : `${products.length} produits trouvés`}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {products.map(product => (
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
                </div>
                <div className="p-2.5">
                  <p className="text-[10px] text-muted-foreground mb-0.5 truncate">{product.store.name}</p>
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
                    storeId: product.storeId,
                    storeName: product.store.name,
                  })}
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Ajouter
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {!loading && products.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p className="text-sm">Aucun produit trouvé</p>
            <p className="text-xs mt-1">Essayez un autre terme de recherche</p>
          </div>
        )}
      </div>
    </div>
  )
}
