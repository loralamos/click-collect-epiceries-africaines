/**
 * Store Zustand global pour la démo Click & Collect
 * Gère : rôle courant (client/commerçant), vue active, panier, store sélectionné
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Role = 'client' | 'merchant' | 'admin'
export type ClientView = 'home' | 'stores' | 'map' | 'store-detail' | 'search' | 'cart' | 'checkout' | 'orders' | 'profile' | 'product-detail'
export type MerchantView = 'dashboard' | 'orders' | 'preparation' | 'products' | 'stocks' | 'promotions' | 'predictions' | 'stats' | 'profile'
export type AdminView = 'dashboard' | 'stores' | 'users' | 'orders' | 'stats' | 'categories' | 'audit' | 'monitoring' | 'tickets' | 'email' | 'settings'

export interface CartItem {
  productId: string
  name: string
  imageUrl: string | null
  priceCents: number
  unit: string
  quantity: number
  storeId: string
  storeName: string
}

interface AppState {
  // Role & navigation
  role: Role
  clientView: ClientView
  merchantView: MerchantView
  adminView: AdminView
  selectedStoreId: string | null
  selectedProductId: string | null
  selectedOrderId: string | null
  // Merchant context
  merchantStoreId: string | null
  // Cart
  cart: CartItem[]
  cartOpen: boolean
  // Toasts
  toasts: { id: string; message: string; type: 'success' | 'error' | 'info' }[]

  // Actions
  setRole: (role: Role) => void
  setClientView: (view: ClientView) => void
  setMerchantView: (view: MerchantView) => void
  setAdminView: (view: AdminView) => void
  selectStore: (storeId: string | null) => void
  selectProduct: (productId: string | null) => void
  selectOrder: (orderId: string | null) => void
  setMerchantStore: (storeId: string) => void

  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, delta: number) => void
  clearCart: () => void
  setCartOpen: (open: boolean) => void

  pushToast: (message: string, type?: 'success' | 'error' | 'info') => void
  dismissToast: (id: string) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      role: 'client',
      clientView: 'home',
      merchantView: 'dashboard',
      adminView: 'dashboard',
      selectedStoreId: null,
      selectedProductId: null,
      selectedOrderId: null,
      merchantStoreId: null,
      cart: [],
      cartOpen: false,
      toasts: [],

      setRole: (role) => set({ role }),
      setClientView: (view) => set({ clientView: view }),
      setMerchantView: (view) => set({ merchantView: view }),
      setAdminView: (view) => set({ adminView: view }),
      selectStore: (storeId) => set({ selectedStoreId: storeId, clientView: storeId ? 'store-detail' : 'home' }),
      selectProduct: (productId) => set({ selectedProductId: productId, clientView: productId ? 'product-detail' : 'store-detail' }),
      selectOrder: (orderId) => set({ selectedOrderId: orderId }),
      setMerchantStore: (storeId) => set({ merchantStoreId: storeId }),

      addToCart: (item, quantity = 1) => {
        const existing = get().cart.find(c => c.productId === item.productId)
        if (existing) {
          set({
            cart: get().cart.map(c =>
              c.productId === item.productId ? { ...c, quantity: c.quantity + quantity } : c
            ),
          })
        } else {
          set({ cart: [...get().cart, { ...item, quantity }] })
        }
        get().pushToast(`${item.name} ajouté au panier`, 'success')
      },

      removeFromCart: (productId) => {
        set({ cart: get().cart.filter(c => c.productId !== productId) })
      },

      updateQuantity: (productId, delta) => {
        const cart = get().cart.map(c =>
          c.productId === productId
            ? { ...c, quantity: Math.max(1, c.quantity + delta) }
            : c
        )
        set({ cart })
      },

      clearCart: () => set({ cart: [] }),
      setCartOpen: (open) => set({ cartOpen: open }),

      pushToast: (message, type = 'info') => {
        const id = Math.random().toString(36).slice(2, 9)
        set({ toasts: [...get().toasts, { id, message, type }] })
        // Auto-dismiss après 3s
        setTimeout(() => {
          set({ toasts: get().toasts.filter(t => t.id !== id) })
        }, 3000)
      },

      dismissToast: (id) => set({ toasts: get().toasts.filter(t => t.id !== id) }),
    }),
    {
      name: 'click-collect-storage',
      partialize: (state) => ({
        role: state.role,
        cart: state.cart,
        merchantStoreId: state.merchantStoreId,
      }),
    }
  )
)

// Helpers dérivés
export const useCartTotal = () => {
  return useAppStore((s) => s.cart.reduce((sum, item) => sum + item.priceCents * item.quantity, 0))
}

export const useCartCount = () => {
  return useAppStore((s) => s.cart.reduce((sum, item) => sum + item.quantity, 0))
}
