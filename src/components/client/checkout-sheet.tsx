'use client'

import { useState, useEffect } from 'react'
import { useAppStore, useCartTotal } from '@/lib/store'
import { formatPrice } from '@/lib/format'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, CreditCard, Apple, Smartphone, Banknote, Clock, Calendar, ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CheckoutSheet() {
  const cart = useAppStore((s) => s.cart)
  const total = useCartTotal()
  const clientView = useAppStore((s) => s.clientView)
  const setClientView = useAppStore((s) => s.setClientView)
  const clearCart = useAppStore((s) => s.clearCart)
  const pushToast = useAppStore((s) => s.pushToast)

  const [step, setStep] = useState<'payment' | 'slot' | 'confirmation'>('payment')
  const [paymentMethod, setPaymentMethod] = useState('stripe')
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Ferme le checkout quand on quitte la vue checkout
  const isOpen = clientView === 'checkout'

  // Slots disponibles (générés pour les 3 prochains jours)
  const slots = [
    { id: 'today-14', label: "Aujourd'hui 14h-15h", date: new Date() },
    { id: 'today-16', label: "Aujourd'hui 16h-17h", date: new Date() },
    { id: 'today-18', label: "Aujourd'hui 18h-19h", date: new Date() },
    { id: 'tomorrow-10', label: "Demain 10h-11h", date: new Date(Date.now() + 86400000) },
    { id: 'tomorrow-14', label: "Demain 14h-15h", date: new Date(Date.now() + 86400000) },
    { id: 'tomorrow-17', label: "Demain 17h-18h", date: new Date(Date.now() + 86400000) },
  ]

  const paymentOptions = [
    { id: 'stripe', label: 'Carte bancaire', icon: CreditCard, desc: 'Visa, Mastercard, Amex' },
    { id: 'apple_pay', label: 'Apple Pay', icon: Apple, desc: 'Paiement sécurisé Touch/Face ID' },
    { id: 'google_pay', label: 'Google Pay', icon: Smartphone, desc: 'Paiement 1 clic' },
    { id: 'on_place', label: 'Sur place', icon: Banknote, desc: 'Espèces ou carte au retrait' },
  ]

  useEffect(() => {
    if (isOpen) {
      setStep('payment')
      setSelectedSlot(null)
    }
  }, [isOpen])

  const handleClose = () => {
    setClientView('home')
  }

  const handleConfirmOrder = async () => {
    if (!selectedSlot) return
    setSubmitting(true)
    // Pour la démo on prend le premier storeId du panier et un user fixe
    const firstItem = cart[0]
    if (!firstItem) return

    const slotDate = slots.find(s => s.id === selectedSlot)?.date ?? new Date()
    const slotEnd = new Date(slotDate)
    slotEnd.setHours(slotEnd.getHours() + 1)

    try {
      // On récupère un user client (Amina)
      const userRes = await fetch('/api/stores')
      const userData = await userRes.json()
      // Pour la démo, on prend le premier client du premier store
      // En réalité il faudrait une vraie auth
      const store1 = userData.stores[0]

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: store1.ownerId, // pour démo : on utilise le merchant comme client simulé
          storeId: firstItem.storeId,
          items: cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
          pickupSlotStart: slotDate.toISOString(),
          pickupSlotEnd: slotEnd.toISOString(),
          paymentMethod,
          notesClient: 'Commande test démo',
        }),
      })

      if (!res.ok) throw new Error('Erreur création commande')

      const data = await res.json()
      setStep('confirmation')
      pushToast('Commande confirmée !', 'success')
      // On vide le panier après confirmation
      setTimeout(() => {
        clearCart()
      }, 2000)
    } catch (error) {
      console.error(error)
      pushToast('Erreur lors de la commande', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (cart.length === 0 && step !== 'confirmation') {
    return null
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => { if (!open) handleClose() }}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0 overflow-y-auto">
        <SheetHeader className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            {step !== 'confirmation' && (
              <button
                onClick={() => step === 'slot' ? setStep('payment') : handleClose()}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Retour"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <SheetTitle>
              {step === 'payment' && 'Paiement'}
              {step === 'slot' && 'Créneau de retrait'}
              {step === 'confirmation' && 'Commande confirmée'}
            </SheetTitle>
          </div>
        </SheetHeader>

        <div className="flex-1 p-4">
          {/* Étape 1 : Paiement */}
          {step === 'payment' && (
            <div className="space-y-4">
              {/* Récap */}
              <Card className="p-3 bg-muted">
                <p className="text-xs text-muted-foreground mb-2">Récapitulatif</p>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Sous-total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Frais de service</span>
                    <span>0,50 €</span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-1.5 border-t border-border">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(total + 50)}</span>
                  </div>
                </div>
              </Card>

              {/* Méthodes de paiement */}
              <div>
                <p className="text-sm font-semibold mb-2">Mode de paiement</p>
                <div className="space-y-2">
                  {paymentOptions.map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setPaymentMethod(opt.id)}
                      className={cn(
                        'w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all',
                        paymentMethod === opt.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      )}
                    >
                      <div className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center',
                        paymentMethod === opt.id ? 'bg-primary text-white' : 'bg-muted'
                      )}>
                        <opt.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-medium">{opt.label}</p>
                        <p className="text-xs text-muted-foreground">{opt.desc}</p>
                      </div>
                      {paymentMethod === opt.id && (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                className="w-full h-12"
                onClick={() => setStep('slot')}
              >
                Continuer
              </Button>
            </div>
          )}

          {/* Étape 2 : Créneau */}
          {step === 'slot' && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" /> Choisissez votre créneau
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  Retrait au magasin · {cart[0]?.storeName ?? ''}
                </p>
              </div>

              <div className="space-y-2">
                {slots.map(slot => (
                  <button
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot.id)}
                    className={cn(
                      'w-full flex items-center justify-between p-3 rounded-lg border-2 transition-all',
                      selectedSlot === slot.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm font-medium">{slot.label}</span>
                    </div>
                    {selectedSlot === slot.id && (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    )}
                  </button>
                ))}
              </div>

              <Button
                className="w-full h-12"
                disabled={!selectedSlot || submitting}
                onClick={handleConfirmOrder}
              >
                {submitting ? 'Traitement...' : `Payer ${formatPrice(total + 50)}`}
              </Button>
            </div>
          )}

          {/* Étape 3 : Confirmation */}
          {step === 'confirmation' && (
            <div className="text-center py-6">
              <div className="w-20 h-20 rounded-full bg-savane/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-12 h-12 text-savane" style={{ color: '#4D7C57' }} />
              </div>
              <h2 className="text-xl font-bold mb-2">Commande confirmée !</h2>
              <p className="text-sm text-muted-foreground mb-6">
                Vous recevrez une notification quand votre commande sera prête
              </p>

              <Card className="p-4 text-left mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">N° de commande</span>
                  <Badge variant="outline" className="text-xs">LY-2026-XXXXXXX</Badge>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">Magasin</span>
                  <span className="text-sm font-medium">{cart[0]?.storeName ?? '—'}</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">Créneau</span>
                  <span className="text-sm font-medium">
                    {slots.find(s => s.id === selectedSlot)?.label ?? '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-xs text-muted-foreground">Total payé</span>
                  <span className="text-base font-bold text-primary">{formatPrice(total + 50)}</span>
                </div>
              </Card>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setClientView('orders')
                  }}
                >
                  Voir mes commandes
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    setClientView('home')
                  }}
                >
                  Retour accueil
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
