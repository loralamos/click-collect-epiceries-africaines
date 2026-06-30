'use client'

import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { QrCode, ScanLine, X, CheckCircle2, AlertCircle, Camera, Loader2 } from 'lucide-react'
import { formatPrice, formatTime, getOrderStatusLabel } from '@/lib/format'
import { Html5Qrcode } from 'html5-qrcode'

interface QRScannerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type ScanResult = {
  status: 'idle' | 'scanning' | 'success' | 'error' | 'verifying'
  order?: any
  error?: string
}

export function QRScanner({ open, onOpenChange }: QRScannerProps) {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const pushToast = useAppStore((s) => s.pushToast)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [result, setResult] = useState<ScanResult>({ status: 'idle' })
  const [lastScan, setLastScan] = useState<string>('')

  // Démarrage du scanner
  useEffect(() => {
    if (!open) {
      // Cleanup
      if (scannerRef.current) {
        scannerRef.current.stop().then(() => {
          scannerRef.current?.clear()
          scannerRef.current = null
        }).catch(() => {
          scannerRef.current = null
        })
      }
      setResult({ status: 'idle' })
      return
    }

    setResult({ status: 'scanning' })

    // Petit délai pour laisser le DOM se monter
    const timer = setTimeout(async () => {
      try {
        const elementId = 'qr-reader'
        const el = document.getElementById(elementId)
        if (!el) return

        const html5Qrcode = new Html5Qrcode(elementId, { verbose: false })
        scannerRef.current = html5Qrcode

        await html5Qrcode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            handleScan(decodedText)
          },
          () => {
            // Ignore errors per-frame
          }
        )
      } catch (e) {
        console.error('Erreur démarrage scanner:', e)
        setResult({ status: 'error', error: 'Impossible d\'accéder à la caméra. Vérifiez les autorisations.' })
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [open])

  const handleScan = async (decodedText: string) => {
    // Évite les scans multiples du même code
    if (decodedText === lastScan || result.status === 'verifying' || result.status === 'success') return
    setLastScan(decodedText)
    setResult({ status: 'verifying' })

    try {
      // Le code scanné contient le qrCodeSecret de la commande
      // On cherche toutes les commandes du magasin et on trouve celle qui correspond
      const res = await fetch(`/api/orders?storeId=${storeId}`)
      if (!res.ok) throw new Error('Erreur API')
      const data = await res.json()
      const order = (data.orders ?? []).find((o: any) => o.qrCodeSecret === decodedText)

      if (!order) {
        setResult({ status: 'error', error: `Aucune commande trouvée pour le code: ${decodedText}` })
        pushToast('Code QR invalide', 'error')
        return
      }

      setResult({ status: 'success', order })
      pushToast(`Commande trouvée : ${order.orderNumber}`, 'success')

      // Stop le scanner
      if (scannerRef.current) {
        scannerRef.current.stop().then(() => {
          scannerRef.current?.clear()
          scannerRef.current = null
        }).catch(() => {})
      }
    } catch (e) {
      console.error(e)
      setResult({ status: 'error', error: 'Erreur lors de la vérification' })
    }
  }

  const handleValidatePickup = async () => {
    if (!result.order) return
    try {
      const res = await fetch(`/api/orders/${result.order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'delivered' }),
      })
      if (!res.ok) throw new Error('Erreur')
      const data = await res.json()
      pushToast(`✅ Commande ${data.order.orderNumber} récupérée par le client`, 'success')
      onOpenChange(false)
    } catch {
      pushToast('Erreur validation', 'error')
    }
  }

  const handleReset = () => {
    setResult({ status: 'scanning' })
    setLastScan('')
    // Redémarre le scanner
    if (scannerRef.current) {
      scannerRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => handleScan(decodedText),
        () => {}
      ).catch(() => {})
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ScanLine className="w-5 h-5 text-primary" />
            Scanner le code retrait
          </SheetTitle>
        </SheetHeader>

        <div className="p-4 space-y-4">
          {result.status === 'scanning' && (
            <div className="space-y-3">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-3">
                  Demandez au client de présenter son QR code de retrait
                </p>
              </div>
              <div className="relative aspect-square bg-black rounded-xl overflow-hidden">
                <div id="qr-reader" className="w-full h-full" />
                {/* Overlay cadre */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-56 h-56 border-2 border-white/70 rounded-2xl relative">
                    <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-primary rounded-tl-xl" />
                    <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-primary rounded-tr-xl" />
                    <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-primary rounded-bl-xl" />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-primary rounded-br-xl" />
                  </div>
                </div>
                <div className="absolute bottom-3 left-0 right-0 text-center text-white text-xs">
                  <Camera className="w-4 h-4 inline mr-1" />
                  Caméra active - pointez vers le QR code
                </div>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="w-3 h-3 animate-spin" />
                En attente d'un code QR...
              </div>
            </div>
          )}

          {result.status === 'verifying' && (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 mx-auto mb-3 text-primary animate-spin" />
              <p className="text-sm font-medium">Vérification du code...</p>
            </div>
          )}

          {result.status === 'success' && result.order && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-savane/10 flex items-center justify-center mx-auto mb-3" style={{ background: '#4D7C5715' }}>
                  <CheckCircle2 className="w-10 h-10 text-savane" style={{ color: '#4D7C57' }} />
                </div>
                <p className="text-base font-bold">Commande trouvée !</p>
                <p className="text-xs text-muted-foreground">Vérifiez les détails avant de valider</p>
              </div>

              <Card className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground">{result.order.orderNumber}</p>
                    <p className="text-sm font-bold">{result.order.user?.fullName ?? 'Client'}</p>
                  </div>
                  <Badge variant="outline" className={getOrderStatusLabel(result.order.status).color}>
                    {getOrderStatusLabel(result.order.status).label}
                  </Badge>
                </div>

                <div className="space-y-1 mb-3">
                  {result.order.items?.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-2 text-xs">
                      <span className="font-bold w-6 text-primary">×{item.quantity}</span>
                      <span className="flex-1 line-clamp-1">{item.product?.name}</span>
                      <span>{formatPrice(item.totalCents)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-2 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-muted-foreground">Créneau</p>
                    <p className="text-xs font-medium">{formatTime(result.order.pickupSlotStart)} - {formatTime(result.order.pickupSlotEnd)}</p>
                  </div>
                  <p className="text-lg font-bold text-primary">{formatPrice(result.order.totalCents)}</p>
                </div>
              </Card>

              {result.order.status !== 'ready' && (
                <Card className="p-3 bg-orange-50 border-orange-300">
                  <p className="text-xs flex items-start gap-2 text-orange-800">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>
                      Cette commande n'est pas marquée comme "prête" (statut actuel: {getOrderStatusLabel(result.order.status).label}).
                      Vous pouvez quand même valider la remise si le client est présent.
                    </span>
                  </p>
                </Card>
              )}

              <div className="space-y-2">
                <Button
                  className="w-full h-12 bg-savane hover:bg-savane/90" style={{ background: '#4D7C57' }}
                  onClick={handleValidatePickup}
                >
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Confirmer la remise au client
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleReset}
                >
                  <QrCode className="w-4 h-4 mr-2" /> Scanner un autre code
                </Button>
              </div>
            </div>
          )}

          {result.status === 'error' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-10 h-10 text-destructive" />
              </div>
              <p className="text-base font-bold mb-1">Erreur</p>
              <p className="text-xs text-muted-foreground mb-4">{result.error}</p>
              <Button onClick={handleReset} className="w-full">
                Réessayer
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
