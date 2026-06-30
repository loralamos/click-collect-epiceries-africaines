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
import { Package, Clock, ChevronRight, MapPin, RotateCcw, Phone, CheckCircle2, ChefHat, Bell, PackageCheck, QrCode } from 'lucide-react'
import { QRCodeImage } from '@/components/shared/qrcode-image'

const ORDER_STEPS = [
  { key: 'pending', label: 'Confirmée', icon: CheckCircle2 },
  { key: 'accepted', label: 'Acceptée', icon: CheckCircle2 },
  { key: 'preparing', label: 'Préparation', icon: ChefHat },
  { key: 'ready', label: 'Prête', icon: Bell },
  { key: 'delivered', label: 'Récupérée', icon: PackageCheck },
]

export function OrdersView() {
  const addToCart = useAppStore((s) => s.addToCart)
  const setCartOpen = useAppStore((s) => s.setCartOpen)
  const setClientView = useAppStore((s) => s.setClientView)
  const pushToast = useAppStore((s) => s.pushToast)

  const [orders, setOrders] = useState<OrderType[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/stores')
      .then(r => r.json())
      .then(async (data) => {
        const storeIds = (data.stores ?? []).map((s: { id: string }) => s.id)
        const allOrders: OrderType[] = []
        for (const sid of storeIds) {
          const r = await fetch(`/api/orders?storeId=${sid}`)
          const d = await r.json()
          allOrders.push(...(d.orders ?? []))
        }
        allOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        setOrders(allOrders)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const selectedOrder = orders.find(o => o.id === selectedId)

  const handleReorder = (order: OrderType) => {
    if (!order.items || !order.store) return
    let count = 0
    for (const item of order.items) {
      if (item.product) {
        addToCart({
          productId: item.product.id,
          name: item.product.name,
          imageUrl: item.product.imageUrl,
          priceCents: item.product.priceCents,
          unit: item.product.unit,
          storeId: order.storeId,
          storeName: order.store.name,
        }, item.quantity)
        count += item.quantity
      }
    }
    pushToast(`${count} article(s) ajouté(s) au panier`, 'success')
    setCartOpen(true)
  }

  if (loading) {
    return <div className="p-4 text-center text-muted-foreground text-sm">Chargement des commandes...</div>
  }

  return (
    <div className="animate-fade-in-up px-4 py-4 pb-24">
      <h1 className="text-xl font-bold mb-3">Mes commandes</h1>

      {orders.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Package className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Aucune commande pour le moment</p>
          <p className="text-xs mt-1">Vos commandes apparaîtront ici</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setClientView('home')}
          >
            Découvrir les magasins
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map(order => {
            const status = getOrderStatusLabel(order.status)
            const urgency = getPickupUrgency(order.pickupSlotStart, order.status)
            const isCancelled = order.status === 'cancelled' || order.status === 'no_show'
            const isDelivered = order.status === 'delivered'

            return (
              <Card key={order.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <button
                  className="w-full text-left p-3"
                  onClick={() => setSelectedId(order.id)}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-xs text-muted-foreground">{order.orderNumber}</p>
                      <p className="text-sm font-bold">{order.store?.name ?? 'Magasin'}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="outline" className={status.color}>
                        {status.label}
                      </Badge>
                      {!isCancelled && !isDelivered && urgency.level !== 'none' && (
                        <Badge variant="outline" className={`text-[9px] h-4 ${urgency.badgeClass}`}>
                          {urgency.label}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Créneau de retrait */}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 bg-muted/50 p-2 rounded-md">
                    <Clock className="w-3 h-3" />
                    <span>Retrait prévu : <strong className="text-foreground">{formatPickupTime(order.pickupSlotStart)} - {formatTime(order.pickupSlotEnd)}</strong></span>
                  </div>

                  {/* Mini récap items */}
                  <div className="flex gap-2 mb-3">
                    {order.items?.slice(0, 4).map(item => (
                      <div key={item.id} className="w-12 h-12 rounded-lg bg-muted overflow-hidden shrink-0">
                        {item.product?.imageUrl && (
                          <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                        )}
                      </div>
                    ))}
                    {order.items && order.items.length > 4 && (
                      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-xs font-medium">
                        +{order.items.length - 4}
                      </div>
                    )}
                  </div>

                  {/* Stepper de progression (si actif) */}
                  {!isCancelled && (
                    <div className="flex items-center justify-between mb-3 px-1">
                      {ORDER_STEPS.map((step, idx) => {
                        const currentIdx = ORDER_STEPS.findIndex(s => s.key === order.status)
                        const isDone = idx <= currentIdx
                        const isCurrent = idx === currentIdx
                        const Icon = step.icon
                        return (
                          <div key={step.key} className="flex items-center flex-1">
                            <div className="flex flex-col items-center gap-1 flex-1">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                                isCurrent ? 'bg-primary text-white animate-pulse-soft scale-110' :
                                isDone ? 'bg-savane text-white' : 'bg-muted text-muted-foreground'
                              }`} style={isDone && !isCurrent ? { backgroundColor: '#4D7C57' } : {}}>
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                              <span className={`text-[8px] text-center ${isCurrent ? 'font-bold text-primary' : isDone ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {step.label}
                              </span>
                            </div>
                            {idx < ORDER_STEPS.length - 1 && (
                              <div className={`h-0.5 flex-1 -mt-3 ${idx < currentIdx ? 'bg-savane' : 'bg-muted'}`} style={idx < currentIdx ? { backgroundColor: '#4D7C57' } : {}} />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* QR code mini pour retrait (commandes actives) */}
                  {!isCancelled && !isDelivered && (
                    <div className="flex items-center gap-3 mb-3 p-2.5 bg-primary/5 rounded-lg border border-primary/20">
                      <div className="p-1 bg-white rounded-md border border-primary/20 shrink-0">
                        <QRCodeImage value={order.qrCodeSecret} size={56} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold flex items-center gap-1">
                          <QrCode className="w-3 h-3 text-primary" />
                          Code de retrait
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {order.status === 'ready'
                            ? '✅ Présentez ce code au magasin pour récupérer votre commande'
                            : 'Présentez ce code au magasin lors du retrait'}
                        </p>
                        <p className="text-[9px] text-muted-foreground font-mono mt-0.5 truncate">
                          {order.qrCodeSecret}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between border-t border-border pt-2">
                    <div>
                      <p className="text-[10px] text-muted-foreground">Total · {getPaymentMethodLabel(order.paymentMethod)}</p>
                      <p className="text-base font-bold text-primary">{formatPrice(order.totalCents)}</p>
                    </div>
                    {isDelivered && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs border-primary text-primary hover:bg-primary hover:text-white"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleReorder(order)
                        }}
                      >
                        <RotateCcw className="w-3 h-3 mr-1" /> Recommander
                      </Button>
                    )}
                    {!isDelivered && (
                      <Button size="sm" variant="ghost" className="text-xs" onClick={(e) => {
                        e.stopPropagation()
                        setSelectedId(order.id)
                      }}>
                        Détails <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    )}
                  </div>
                </button>
              </Card>
            )
          })}
        </div>
      )}

      {/* Détail commande */}
      <Sheet open={!!selectedId} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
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
                {/* Stepper large */}
                {!['cancelled', 'no_show'].includes(selectedOrder.status) && (
                  <Card className="p-4">
                    <p className="text-xs font-semibold mb-3">Suivi en temps réel</p>
                    <div className="flex items-center justify-between">
                      {ORDER_STEPS.map((step, idx) => {
                        const currentIdx = ORDER_STEPS.findIndex(s => s.key === selectedOrder.status)
                        const isDone = idx <= currentIdx
                        const isCurrent = idx === currentIdx
                        const Icon = step.icon
                        return (
                          <div key={step.key} className="flex items-center flex-1">
                            <div className="flex flex-col items-center gap-1.5 flex-1">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                                isCurrent ? 'bg-primary text-white animate-pulse-soft scale-110' :
                                isDone ? 'bg-savane text-white' : 'bg-muted text-muted-foreground'
                              }`} style={isDone && !isCurrent ? { backgroundColor: '#4D7C57' } : {}}>
                                <Icon className="w-5 h-5" />
                              </div>
                              <span className={`text-[10px] text-center ${isCurrent ? 'font-bold text-primary' : isDone ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {step.label}
                              </span>
                            </div>
                            {idx < ORDER_STEPS.length - 1 && (
                              <div className={`h-0.5 flex-1 -mt-5 ${idx < currentIdx ? 'bg-savane' : 'bg-muted'}`} style={idx < currentIdx ? { backgroundColor: '#4D7C57' } : {}} />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </Card>
                )}

                {/* Magasin */}
                {selectedOrder.store && (
                  <Card className="p-3">
                    <p className="text-xs font-semibold mb-2">Magasin</p>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden">
                        {selectedOrder.store.logoUrl && (
                          <img src={selectedOrder.store.logoUrl} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{selectedOrder.store.name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {selectedOrder.store.address}
                        </p>
                      </div>
                      <Button variant="outline" size="icon" className="h-8 w-8">
                        <Phone className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                )}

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

                {/* Articles */}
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

                {/* QR CODE DE RETRAIT - visible dès que la commande est confirmée */}
                {!['cancelled', 'no_show'].includes(selectedOrder.status) && (
                  <Card className="p-4 text-center ring-2 ring-primary/30">
                    <p className="text-xs font-semibold mb-1 flex items-center justify-center gap-1.5">
                      <QrCode className="w-4 h-4 text-primary" />
                      Code de retrait à présenter au magasin
                    </p>
                    <p className="text-[10px] text-muted-foreground mb-3">
                      Montrez ce QR code au commerçant lors du retrait de votre commande
                    </p>
                    <div className="inline-block p-3 bg-white rounded-xl border-2 border-primary/20 shadow-sm">
                      <QRCodeImage value={selectedOrder.qrCodeSecret} size={180} />
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-2 font-mono break-all">
                      {selectedOrder.qrCodeSecret}
                    </p>
                    <div className="mt-2 flex items-center justify-center gap-2 text-[10px]">
                      {selectedOrder.status === 'pending' && (
                        <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
                          En attente de validation
                        </Badge>
                      )}
                      {selectedOrder.status === 'accepted' && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                          Commande acceptée
                        </Badge>
                      )}
                      {selectedOrder.status === 'preparing' && (
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300">
                          En préparation
                        </Badge>
                      )}
                      {selectedOrder.status === 'ready' && (
                        <Badge className="bg-savane text-white" style={{ background: '#4D7C57' }}>
                          ✅ Prête pour le retrait !
                        </Badge>
                      )}
                    </div>
                  </Card>
                )}

                {/* Bouton recommander */}
                <Button
                  variant="outline"
                  className="w-full border-primary text-primary hover:bg-primary hover:text-white"
                  onClick={() => {
                    handleReorder(selectedOrder)
                    setSelectedId(null)
                  }}
                >
                  <RotateCcw className="w-4 h-4 mr-2" /> Recommander ces articles
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
