'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Product as ProductType, Store as StoreType } from '@/lib/types'
import { formatPrice } from '@/lib/format'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { X, Minus, Plus, Heart, ShoppingCart, Star, MapPin, ChevronRight } from 'lucide-react'

export function ProductDetailModal() {
  const productId = useAppStore((s) => s.selectedProductId)
  const selectProduct = useAppStore((s) => s.selectProduct)
  const selectStore = useAppStore((s) => s.selectStore)
  const addToCart = useAppStore((s) => s.addToCart)
  const setCartOpen = useAppStore((s) => s.setCartOpen)

  // Force le remontage du composant interne à chaque changement de productId
  // pour réinitialiser automatiquement quantity et isFavorite
  return (
    <ProductDetailModalInner
      key={productId ?? 'closed'}
      productId={productId}
      onClose={() => selectProduct(null)}
      onSelectStore={(id) => selectStore(id)}
      onAddToCart={addToCart}
      onOpenCart={() => setCartOpen(true)}
    />
  )
}

function ProductDetailModalInner({
  productId,
  onClose,
  onSelectStore,
  onAddToCart,
  onOpenCart,
}: {
  productId: string | null
  onClose: () => void
  onSelectStore: (id: string) => void
  onAddToCart: (item: {
    productId: string
    name: string
    imageUrl: string | null
    priceCents: number
    unit: string
    storeId: string
    storeName: string
  }, quantity?: number) => void
  onOpenCart: () => void
}) {
  const [product, setProduct] = useState<(ProductType & { store: StoreType; category: { name: string } }) | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    if (!productId) {
      return
    }
    let cancelled = false
    fetch(`/api/products?featured=true&limit=1000`)
      .then(r => r.json())
      .then(data => {
        if (cancelled) return
        const found = (data.products ?? []).find((p: ProductType) => p.id === productId)
        setProduct(found ?? null)
      })
      .catch(console.error)
    return () => { cancelled = true }
  }, [productId])

  const isOpen = !!productId

  const handleClose = () => {
    onClose()
  }

  const handleAddToCart = () => {
    if (!product) return
    onAddToCart({
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      priceCents: product.priceCents,
      unit: product.unit,
      storeId: product.storeId,
      storeName: product.store.name,
    }, quantity)
    handleClose()
    onOpenCart()
  }

  if (!product) return null

  return (
    <Sheet open={isOpen} onOpenChange={(open) => { if (!open) handleClose() }}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0 overflow-y-auto">
        {/* Image produit */}
        <div className="relative aspect-square bg-muted">
          {product.imageUrl && (
             
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          )}
          <button
            onClick={handleClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-gray-900 hover:bg-white"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-gray-900 hover:bg-white"
            aria-label="Favori"
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-primary text-primary' : ''}`} />
          </button>
          {product.isPromo && product.oldPriceCents && (
            <Badge className="absolute bottom-3 left-3 bg-primary text-white">
              -{Math.round((1 - product.priceCents / product.oldPriceCents) * 100)}%
            </Badge>
          )}
        </div>

        <SheetHeader className="p-4 pb-2">
          <div className="flex items-start justify-between gap-2">
            <SheetTitle className="text-xl leading-tight">{product.name}</SheetTitle>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <button
              onClick={() => {
                onSelectStore(product.storeId)
              }}
              className="flex items-center gap-1 hover:text-primary"
            >
              <MapPin className="w-3 h-3" /> {product.store.name}
              <ChevronRight className="w-3 h-3" />
            </button>
            <span>·</span>
            <span>{product.category.name}</span>
          </div>
        </SheetHeader>

        <div className="p-4 space-y-4">
          {/* Prix */}
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-primary">{formatPrice(product.priceCents)}</span>
            {product.oldPriceCents && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.oldPriceCents)}
              </span>
            )}
            <span className="text-xs text-muted-foreground">/ {product.unit}</span>
          </div>

          {/* Description */}
          <div>
            <p className="text-sm font-semibold mb-1">Description</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
          </div>

          {/* Stock info */}
          <div className="flex items-center gap-2 text-xs">
            {product.stock > product.lowStockThreshold ? (
              <Badge variant="secondary" className="bg-savane/10 text-savane" style={{ color: '#4D7C57' }}>
                En stock ({product.stock} disponibles)
              </Badge>
            ) : product.stock > 0 ? (
              <Badge variant="destructive">Plus que {product.stock} en stock !</Badge>
            ) : (
              <Badge variant="destructive">Rupture de stock</Badge>
            )}
          </div>

          {/* Avis (démo) */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold">Avis clients</p>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4" style={{ fill: '#B78428', color: '#B78428' }} />
                <span className="text-sm font-bold">4.6</span>
                <span className="text-xs text-muted-foreground">(23 avis)</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="p-2 bg-muted rounded-lg">
                <div className="flex items-center gap-1 mb-1">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className="w-3 h-3" style={{ fill: '#B78428', color: '#B78428' }} />
                  ))}
                  <span className="text-xs font-medium ml-1">Amina D.</span>
                </div>
                <p className="text-xs text-muted-foreground">Très bon produit, frais et de qualité.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer : sélecteur quantité + bouton */}
        <div className="sticky bottom-0 bg-background border-t border-border p-4 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-9 h-9 rounded-md flex items-center justify-center hover:bg-white"
              aria-label="Diminuer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-base font-bold w-6 text-center">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-9 h-9 rounded-md flex items-center justify-center hover:bg-white"
              aria-label="Augmenter"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <Button
            className="flex-1 h-12"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Ajouter · {formatPrice(product.priceCents * quantity)}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
