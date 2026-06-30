// Types partagés pour la démo Click & Collect

export interface Store {
  id: string
  name: string
  slug: string
  description: string
  address: string
  city: string
  postalCode: string
  latitude: number
  longitude: number
  phone: string
  whatsapp?: string | null
  logoUrl?: string | null
  coverUrl?: string | null
  rating: number
  reviewsCount: number
  isOpen: boolean
  ownerId: string
  createdAt: string
  updatedAt: string
  hours?: StoreHour[]
  products?: Product[]
}

export interface StoreHour {
  id: string
  storeId: string
  dayOfWeek: number
  openTime: string
  closeTime: string
  closed: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  iconUrl?: string | null
  color?: string | null
  parentId?: string | null
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  priceCents: number
  oldPriceCents?: number | null
  unit: string
  stock: number
  lowStockThreshold: number
  barreCode?: string | null
  imageUrl?: string | null
  isActive: boolean
  isPromo: boolean
  isFeatured: boolean
  storeId: string
  categoryId: string
  store?: { id: string; name: string; slug: string }
  category?: Category
}

export interface Order {
  id: string
  orderNumber: string
  userId: string
  storeId: string
  status: string
  subtotalCents: number
  discountCents: number
  commissionCents: number
  totalCents: number
  paymentMethod: string
  paymentStatus: string
  qrCodeSecret: string
  notesClient?: string | null
  notesMerchant?: string | null
  pickupSlotStart: string
  pickupSlotEnd: string
  acceptedAt?: string | null
  readyAt?: string | null
  deliveredAt?: string | null
  cancelledAt?: string | null
  createdAt: string
  updatedAt: string
  items?: OrderItem[]
  store?: Store
  user?: { id: string; fullName: string; phone: string | null; avatarUrl?: string | null }
}

export interface OrderItem {
  id: string
  orderId: string
  productId: string
  quantity: number
  unitPriceCents: number
  totalCents: number
  product?: Product
}

export interface MerchantStats {
  todayOrders: number
  pendingOrders: number
  readyOrders: number
  todayRevenue: number
  weekRevenue: number
  totalOrders: number
  totalProducts: number
  lowStockCount: number
  lowStockProducts: { id: string; name: string; stock: number; lowStockThreshold: number; imageUrl: string | null }[]
  topProducts: { name: string; imageUrl: string | null; count: number; revenue: number }[]
  ordersByDay: { date: string; count: number; revenue: number }[]
}

export interface AdminStats {
  // Totaux
  totalStores: number
  activeStores: number
  pendingStores: number
  totalUsers: number
  totalClients: number
  totalMerchants: number
  totalProducts: number
  totalOrders: number
  pendingOrders: number
  // CA
  totalRevenue: number
  totalCommission: number
  todayRevenue: number
  weekRevenue: number
  monthRevenue: number
  todayOrders: number
  weekOrders: number
  monthOrders: number
  // Graphiques
  ordersByDay: { date: string; count: number; revenue: number; commission: number }[]
  ordersByStatus: { pending: number; accepted: number; preparing: number; ready: number; delivered: number; cancelled: number }
  topStores: {
    id: string
    name: string
    city: string
    rating: number
    ordersCount: number
    revenue: number
    commission: number
    productsCount: number
    isOpen: boolean
  }[]
  recentStores: {
    id: string
    name: string
    city: string
    rating: number
    isOpen: boolean
    createdAt: string
    owner: { fullName: string }
    _count: { products: number }
  }[]
  recentUsers: {
    id: string
    email: string
    fullName: string | null
    role: string
    createdAt: string
  }[]
}

export interface AdminStore {
  id: string
  name: string
  slug: string
  description: string
  address: string
  city: string
  postalCode: string
  phone: string
  whatsapp?: string | null
  logoUrl?: string | null
  coverUrl?: string | null
  rating: number
  reviewsCount: number
  isOpen: boolean
  createdAt: string
  owner: { id: string; fullName: string | null; email: string; phone: string | null }
  hours: StoreHour[]
  _count: { products: number; orders: number }
  revenue: number
  ordersCount: number
  pendingOrdersCount: number
}

export interface AdminUser {
  id: string
  email: string
  fullName: string | null
  phone: string | null
  role: string
  avatarUrl?: string | null
  createdAt: string
  storesCount: number
  ordersCount: number
  totalSpent: number
  ownedStores: { id: string; name: string; city: string }[]
}
