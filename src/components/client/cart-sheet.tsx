'use client'

import { useAppStore, useCartTotal } from '@/lib/store'
import { formatPrice } from '@/lib/format'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Trash2, Minus, Plus, ShoppingCart, X } from 'lucide-react'

export function CartSheet() {
  const cart = useAppStore((s) => s.cart)
  const cartOpen = useAppStore((s) => s.cartOpen)
  const setCartOpen = useAppStore((s) => s.setCartOpen)
  const updateQuantity = useAppStore((s) => s.updateQuantity)
  const removeFromCart = useAppStore((s) => s.removeFromCart)
  const clearCart = useAppStore((s) => s.clearCart)
  const setClientView = useAppStore((s) => s.setClientView)
  const total = useCartTotal()

  // Groupage par magasin
  const byStore = cart.reduce((acc, item) => {
    const key = item.storeId
    if (!acc[key]) acc[key] = { storeName: item.storeName, items: [] }
    acc[key].items.push(item)
    return acc
  }, {} as Record<string, { storeName: string; items: typeof cart }>)

  const handleCheckout = () => {
    setCartOpen(false)
    setClientView('checkout')
  }

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" /> Mon panier
            </SheetTitle>
            <Button variant="ghost" size="icon" onClick={() => setCartOpen(false)} className="h-8 w-8">
              <X className="w-4 h-4" />
            </Button>
          </div>
          {cart.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {cart.reduce((s, i) => s + i.quantity, 0)} article(s) · {Object.keys(byStore).length} magasin(s)
            </p>
          )}
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="text-sm font-medium mb-1">Votre panier est vide</p>
              <p className="text-xs">Ajoutez des produits pour commencer</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setCartOpen(false)
                  setClientView('home')
                }}
              >
                Découvrir les magasins
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {Object.entries(byStore).map(([storeId, group]) => (
                <div key={storeId}>
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                    {group.storeName}
                  </p>
                  <div className="flex flex-col gap-2">
                    {group.items.map(item => (
                      <div key={item.productId} className="flex gap-3 p-2 bg-muted rounded-lg">
                        <div className="w-14 h-14 rounded-md bg-white overflow-hidden shrink-0">
                          {item.imageUrl && (
                             
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                          <p className="text-xs text-muted-foreground mb-1.5">
                            {formatPrice(item.priceCents)} / {item.unit}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 bg-white rounded-md p-0.5">
                              <button
                                onClick={() => updateQuantity(item.productId, -1)}
                                className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted"
                                aria-label="Diminuer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.productId, 1)}
                                className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted"
                                aria-label="Augmenter"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-primary">
                                {formatPrice(item.priceCents * item.quantity)}
                              </span>
                              <button
                                onClick={() => removeFromCart(item.productId)}
                                className="text-muted-foreground hover:text-destructive"
                                aria-label="Supprimer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <button
                onClick={clearCart}
                className="text-xs text-destructive hover:underline mt-2"
              >
                Vider le panier
              </button>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <SheetFooter className="p-4 border-t border-border flex-col gap-3">
            <div className="flex items-center justify-between w-full">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="text-xl font-bold text-primary">{formatPrice(total)}</span>
            </div>
            <Button
              className="w-full h-12 text-base"
              onClick={handleCheckout}
            >
              Commander · {formatPrice(total)}
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
