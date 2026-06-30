'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Order as OrderType } from '@/lib/types'
import { formatPrice, formatDateTime, formatTime, getOrderStatusLabel, getPaymentMethodLabel } from '@/lib/format'
import { getPickupUrgency, formatPickupTime } from '@/lib/priority'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Check, X, Clock, Package, Printer, QrCode, Phone, MapPin, Euro, AlertCircle, ChefHat, Bell, ChevronRight, Info } from 'lucide-react'

// Workflow des statuts : chaque statut indique l'action principale suivante
const STATUS_ACTIONS: Record<string, { label: string; icon: any; color: string; next: string; urgent?: boolean }[]> = {
  pending: [
    { label: 'Accepter', icon: Check, color: 'bg-savane text-white hover:bg-savane/90 border-savane', next: 'accepted', urgent: true },
    { label: 'Refuser', icon: X, color: 'bg-white text-destructive border-destructive hover:bg-destructive/10', next: 'cancelled' },
  ],
  accepted: [
    { label: 'Commencer la préparation', icon: ChefHat, color: 'bg-primary text-white hover:bg-primary/90 border-primary', next: 'preparing', urgent: true },
  ],
  preparing: [
    { label: 'Marquer comme prête', icon: Bell, color: 'bg-savane text-white hover:bg-savane/90 border-savane', next: 'ready', urgent: true },
  ],
  ready: [
    { label: 'Confirmer la remise au client', icon: Check, color: 'bg-ocre text-white hover:bg-ocre/90 border-ocre', next: 'delivered', urgent: true },
    { label: 'Non récupérée', icon: X, color: 'bg-white text-destructive border-destructive hover:bg-destructive/10', next: 'no_show' },
  ],
  delivered: [],
  cancelled: [],
  no_show: [],
}

// L'icône à afficher selon le statut (pour la card)
const STATUS_ICON: Record<string, any> = {
  pending: AlertCircle,
  accepted: Check,
  preparing: ChefHat,
  ready: Bell,
  delivered: Package,
  cancelled: X,
  no_show: X,
}

export function OrdersView() {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const pushToast = useAppStore((s) => s.pushToast)
  const [orders, setOrders] = useState<OrderType[]>([])
  const [filter, setFilter] = useState<string>('action_required')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const loadOrders = () => {
    if (!storeId) return
    setLoading(true)
    fetch(`/api/orders?storeId=${storeId}`)
      .then(r => r.json())
      .then(data => {
        setOrders(data.orders ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    loadOrders()
  }, [storeId])

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (!res.ok) throw new Error('Erreur MAJ')
      const data = await res.json()
      setOrders(prev => prev.map(o => o.id === orderId ? data.order : o))
      const statusLabel = getOrderStatusLabel(newStatus).label
      let message = `Statut mis à jour : ${statusLabel}`
      if (newStatus === 'accepted') message = '✓ Commande acceptée — le client est notifié'
      else if (newStatus === 'preparing') message = '👨‍🍳 Préparation commencée'
      else if (newStatus === 'ready') message = '🔔 Commande prête — le client est prévenu par notification'
      else if (newStatus === 'delivered') message = '✓ Commande récupérée par le client'
      else if (newStatus === 'cancelled') message = 'Commande refusée — le client est notifié'
      pushToast(message, 'success')
    } catch (e) {
      pushToast('Erreur lors de la mise à jour', 'error')
    }
  }

  // Commandes nécessitant une action immédiate
  const actionRequiredStatuses = ['pending', 'accepted', 'preparing', 'ready']
  const actionRequiredCount = orders.filter(o => actionRequiredStatuses.includes(o.status)).length

  const filtered = filter === 'all'
    ? orders
    : filter === 'action_required'
    ? orders.filter(o => actionRequiredStatuses.includes(o.status))
    : orders.filter(o => o.status === filter)

  // Tri : par priorité de retrait (urgence du créneau + statut)
  // Les commandes terminées sont repoussées à la fin
  const sortedFiltered = [...filtered].sort((a, b) => {
    const urgencyA = getPickupUrgency(a.pickupSlotStart, a.status)
    const urgencyB = getPickupUrgency(b.pickupSlotStart, b.status)
    // 1. Priorité d'urgence (1 = le plus urgent)
    if (urgencyA.priority !== urgencyB.priority) {
      return urgencyA.priority - urgencyB.priority
    }
    // 2. À urgence égale, par heure de retrait
    return new Date(a.pickupSlotStart).getTime() - new Date(b.pickupSlotStart).getTime()
  })

  const selectedOrder = orders.find(o => o.id === selectedId)

  const filterTabs = [
    { key: 'action_required', label: 'À traiter', count: actionRequiredCount, highlight: true },
    { key: 'all', label: 'Toutes', count: orders.length },
    { key: 'pending', label: 'En attente', count: orders.filter(o => o.status === 'pending').length },
    { key: 'accepted', label: 'Acceptées', count: orders.filter(o => o.status === 'accepted').length },
    { key: 'preparing', label: 'Préparation', count: orders.filter(o => o.status === 'preparing').length },
    { key: 'ready', label: 'Prêtes', count: orders.filter(o => o.status === 'ready').length },
    { key: 'delivered', label: 'Récupérées', count: orders.filter(o => o.status === 'delivered').length },
  ]

  return (
    <div className="space-y-4">
      {/* Bannière d'aide - workflow */}
      <Card className="p-4 bg-gradient-to-r from-primary/5 to-savane/5 border-primary/20">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Info className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold mb-1">Workflow de traitement d'une commande</p>
            <div className="flex items-center gap-1.5 flex-wrap text-xs">
              <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
                1. En attente
              </Badge>
              <ChevronRight className="w-3 h-3 text-muted-foreground" />
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                2. Acceptée
              </Badge>
              <ChevronRight className="w-3 h-3 text-muted-foreground" />
              <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300">
                3. Préparation
              </Badge>
              <ChevronRight className="w-3 h-3 text-muted-foreground" />
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                4. Prête
              </Badge>
              <ChevronRight className="w-3 h-3 text-muted-foreground" />
              <Badge variant="outline" className="bg-gray-100 text-gray-700 border-gray-300">
                5. Récupérée
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Le client reçoit automatiquement une notification à chaque changement de statut.
            </p>
          </div>
        </div>
      </Card>

      {/* Alerte si commandes en attente */}
      {actionRequiredCount > 0 && (
        <Card className="p-3 bg-orange-50 border-orange-300">
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle className="w-5 h-5 text-orange-600 animate-pulse-soft" />
            <span className="font-semibold text-orange-900">
              {actionRequiredCount} commande(s) nécessitent votre attention
            </span>
          </div>
        </Card>
      )}

      {/* Filtres */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filterTabs.map(t => {
          const isActive = filter === t.key
          const isHighlight = t.highlight && t.count > 0
          return (
            <Button
              key={t.key}
              variant={isActive ? 'default' : 'outline'}
              size="sm"
              className={`shrink-0 h-9 ${
                isHighlight && !isActive
                  ? 'border-primary text-primary bg-primary/5'
                  : ''
              }`}
              onClick={() => setFilter(t.key)}
            >
              {t.label}
              <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full ${
                isActive ? 'bg-white/20' : 'bg-muted'
              }`}>
                {t.count}
              </span>
            </Button>
          )
        })}
      </div>

      {/* Liste commandes */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Chargement...</div>
      ) : sortedFiltered.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm font-medium mb-1">
            {filter === 'action_required' ? 'Aucune commande à traiter 🎉' : 'Aucune commande'}
          </p>
          <p className="text-xs">
            {filter === 'action_required'
              ? 'Toutes les commandes en cours ont été traitées'
              : 'Les commandes apparaîtront ici en temps réel'}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sortedFiltered.map(order => {
            const status = getOrderStatusLabel(order.status)
            const actions = STATUS_ACTIONS[order.status] ?? []
            const StatusIcon = STATUS_ICON[order.status] ?? Package
            const isUrgent = order.status === 'pending'
            const hasActions = actions.length > 0
            const urgency = getPickupUrgency(order.pickupSlotStart, order.status)
            const isPickupUrgent = urgency.level === 'urgent' || urgency.level === 'past'
            const isPickupSoon = urgency.level === 'soon'

            return (
              <Card
                key={order.id}
                className={`p-4 hover:shadow-md transition-shadow relative overflow-hidden ${
                  isPickupUrgent ? 'border-red-400 bg-red-50/30 ring-1 ring-red-300' :
                  isUrgent ? 'border-orange-300 bg-orange-50/30' :
                  isPickupSoon ? 'border-orange-200' :
                  ''
                } ${hasActions ? 'ring-1 ring-primary/20' : ''}`}
              >
                {/* Bande colorée gauche selon urgence de retrait */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                    isPickupUrgent ? 'bg-red-500 animate-pulse-soft' :
                    order.status === 'pending' ? 'bg-orange-500' :
                    order.status === 'accepted' ? 'bg-blue-500' :
                    order.status === 'preparing' ? 'bg-purple-500' :
                    order.status === 'ready' ? 'bg-green-500' :
                    'bg-gray-300'
                  }`}
                />

                {/* Header : numéro + statut + URGENCE */}
                <div className="flex items-start justify-between mb-2 ml-2.5 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isPickupUrgent ? 'bg-red-100 text-red-600' :
                      order.status === 'pending' ? 'bg-orange-100 text-orange-600' :
                      order.status === 'accepted' ? 'bg-blue-100 text-blue-600' :
                      order.status === 'preparing' ? 'bg-purple-100 text-purple-600' :
                      order.status === 'ready' ? 'bg-green-100 text-green-600' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      <StatusIcon className={`w-4 h-4 ${isPickupUrgent ? 'animate-pulse-soft' : ''}`} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground truncate">{order.orderNumber}</p>
                      <p className="text-sm font-bold truncate">{order.user?.fullName ?? 'Client'}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant="outline" className={`text-[10px] ${status.color}`}>{status.label}</Badge>
                    {/* Badge d'urgence du retrait */}
                    {urgency.level !== 'none' && (
                      <Badge variant="outline" className={`text-[9px] h-4 px-1 ${urgency.badgeClass}`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1 ${urgency.dotColor} ${isPickupUrgent ? 'animate-pulse-soft' : ''}`} />
                        {urgency.label}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Créneau + total */}
                <div className="flex items-center justify-between pt-2 border-t border-border mb-3 ml-2.5">
                  <div>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" /> Créneau retrait
                    </p>
                    <p className={`text-xs font-medium ${isPickupUrgent ? 'text-red-700' : ''}`}>
                      {formatPickupTime(order.pickupSlotStart)} - {formatTime(order.pickupSlotEnd)}
                    </p>
                  </div>
                  <p className="text-base font-bold text-primary">{formatPrice(order.totalCents)}</p>
                </div>

                {/* Items */}
                <div className="space-y-1 mb-3 max-h-28 overflow-y-auto ml-2">
                  {order.items?.map(item => (
                    <div key={item.id} className="flex items-center gap-2 text-xs">
                      <div className="w-7 h-7 rounded bg-muted overflow-hidden shrink-0">
                        {item.product?.imageUrl && (
                          <img src={item.product.imageUrl} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>
                      <span className="flex-1 line-clamp-1">{item.product?.name}</span>
                      <span className="font-medium">×{item.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* ACTIONS PRINCIPALES - bien visibles */}
                {hasActions ? (
                  <div className="space-y-2 ml-2">
                    {/* Label d'action requise */}
                    {isUrgent && (
                      <div className="flex items-center gap-1.5 text-xs text-orange-700 font-semibold mb-1">
                        <AlertCircle className="w-3 h-3 animate-pulse-soft" />
                        Action requise
                      </div>
                    )}
                    {actions.map(action => {
                      const Icon = action.icon
                      return (
                        <Button
                          key={action.next}
                          size="sm"
                          className={`w-full h-11 text-sm font-semibold border-2 ${action.color}`}
                          onClick={() => handleStatusChange(order.id, action.next)}
                        >
                          <Icon className="w-4 h-4 mr-1.5" />
                          {action.label}
                        </Button>
                      )
                    })}
                    <button
                      className="w-full text-xs text-muted-foreground hover:text-foreground py-1"
                      onClick={() => setSelectedId(order.id)}
                    >
                      Voir les détails →
                    </button>
                  </div>
                ) : (
                  <div className="ml-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full h-9 text-xs"
                      onClick={() => setSelectedId(order.id)}
                    >
                      Voir les détails
                    </Button>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Détail commande */}
      <Sheet open={!!selectedId} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedOrder && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center justify-between">
                  <span>Commande {selectedOrder.orderNumber}</span>
                  <Badge variant="outline" className={getOrderStatusLabel(selectedOrder.status).color}>
                    {getOrderStatusLabel(selectedOrder.status).label}
                  </Badge>
                </SheetTitle>
              </SheetHeader>

              <div className="p-4 space-y-4">
                {/* Workflow visuel */}
                <Card className="p-3 bg-muted/50">
                  <p className="text-xs font-semibold mb-2">Progression</p>
                  <div className="flex items-center justify-between">
                    {[
                      { key: 'pending', label: 'Reçue', icon: AlertCircle },
                      { key: 'accepted', label: 'Acceptée', icon: Check },
                      { key: 'preparing', label: 'Préparée', icon: ChefHat },
                      { key: 'ready', label: 'Prête', icon: Bell },
                      { key: 'delivered', label: 'Récupérée', icon: Package },
                    ].map((step, idx, arr) => {
                      const statusOrder = ['pending', 'accepted', 'preparing', 'ready', 'delivered']
                      const currentIdx = statusOrder.indexOf(selectedOrder.status)
                      const stepIdx = statusOrder.indexOf(step.key)
                      const isDone = stepIdx <= currentIdx && currentIdx >= 0
                      const isCurrent = step.key === selectedOrder.status
                      const Icon = step.icon
                      return (
                        <div key={step.key} className="flex items-center flex-1">
                          <div className="flex flex-col items-center gap-1 flex-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                              isCurrent ? 'bg-primary text-white animate-pulse-soft' :
                              isDone ? 'bg-savane text-white' :
                              'bg-muted text-muted-foreground'
                            }`} style={isDone && !isCurrent ? { backgroundColor: '#4D7C57' } : {}}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className={`text-[9px] text-center ${isCurrent ? 'font-bold text-primary' : isDone ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {step.label}
                            </span>
                          </div>
                          {idx < arr.length - 1 && (
                            <div className={`h-0.5 flex-1 -mt-4 ${stepIdx < currentIdx ? 'bg-savane' : 'bg-muted'}`} style={stepIdx < currentIdx ? { backgroundColor: '#4D7C57' } : {}} />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </Card>

                {/* Client */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-2">Client</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {selectedOrder.user?.fullName?.charAt(0) ?? 'C'}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{selectedOrder.user?.fullName}</p>
                      <p className="text-xs text-muted-foreground">{selectedOrder.user?.phone}</p>
                    </div>
                    <Button variant="outline" size="icon" className="h-8 w-8">
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>

                {/* Créneau */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Créneau de retrait
                  </p>
                  <p className="text-sm">
                    {new Date(selectedOrder.pickupSlotStart).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                  <p className="text-sm font-medium">
                    {formatTime(selectedOrder.pickupSlotStart)} - {formatTime(selectedOrder.pickupSlotEnd)}
                  </p>
                </Card>

                {/* Items */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-2">Articles ({selectedOrder.items?.length ?? 0})</p>
                  <div className="space-y-2">
                    {selectedOrder.items?.map(item => (
                      <div key={item.id} className="flex items-center gap-2 text-sm">
                        <div className="w-10 h-10 rounded bg-muted overflow-hidden shrink-0">
                          {item.product?.imageUrl && (
                            <img src={item.product.imageUrl} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-medium">{item.product?.name}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {formatPrice(item.unitPriceCents)} × {item.quantity}
                          </p>
                        </div>
                        <p className="text-sm font-bold">{formatPrice(item.totalCents)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                    <span className="text-sm font-semibold">Total</span>
                    <span className="text-lg font-bold text-primary">{formatPrice(selectedOrder.totalCents)}</span>
                  </div>
                </Card>

                {/* Paiement */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                    <Euro className="w-3.5 h-3.5" /> Paiement
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{getPaymentMethodLabel(selectedOrder.paymentMethod)}</span>
                    <Badge variant="outline">{getOrderStatusLabel(selectedOrder.paymentStatus).label}</Badge>
                  </div>
                </Card>

                {/* QR Code (si prête) */}
                {selectedOrder.status === 'ready' && (
                  <Card className="p-4 text-center">
                    <p className="text-xs font-semibold mb-2 flex items-center justify-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5" /> QR Code de retrait
                    </p>
                    <div className="w-32 h-32 mx-auto bg-black rounded-lg flex items-center justify-center text-white text-[10px] p-2">
                      <div className="grid grid-cols-8 grid-rows-8 gap-0.5 w-full h-full">
                        {Array.from({ length: 64 }).map((_, i) => (
                          <div
                            key={i}
                            className={Math.random() > 0.5 ? 'bg-white' : 'bg-black'}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-2 font-mono">
                      {selectedOrder.qrCodeSecret}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Le client présente ce code au retrait
                    </p>
                  </Card>
                )}

                {/* Actions dans la fiche détails - bien visibles */}
                {(STATUS_ACTIONS[selectedOrder.status] ?? []).length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-border">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Action requise pour cette commande
                    </p>
                    {STATUS_ACTIONS[selectedOrder.status].map(action => {
                      const Icon = action.icon
                      return (
                        <Button
                          key={action.next}
                          className={`w-full h-12 text-sm font-semibold border-2 ${action.color}`}
                          onClick={async () => {
                          await handleStatusChange(selectedOrder.id, action.next)
                          setSelectedId(null)
                        }}
                        >
                          <Icon className="w-4 h-4 mr-2" />
                          {action.label}
                        </Button>
                      )
                    })}
                  </div>
                )}

                {/* Bouton imprimer PDF */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    import('@/lib/pdf-generator').then(({ generatePreparationPDF }) => {
                      generatePreparationPDF({
                        order: selectedOrder,
                        storeName: selectedOrder.store?.name,
                        storeAddress: selectedOrder.store ? `${selectedOrder.store.address}, ${selectedOrder.store.postalCode} ${selectedOrder.store.city}` : undefined,
                        storePhone: selectedOrder.store?.phone,
                      })
                      pushToast('Bon de préparation téléchargé (PDF)', 'success')
                    })
                  }}
                >
                  <Printer className="w-4 h-4 mr-2" /> Imprimer le bon de préparation
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
