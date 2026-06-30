'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Store as StoreType } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Store, MapPin, Phone, Clock, Star, Save } from 'lucide-react'

const DAY_NAMES = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

export function ProfileView() {
  const storeId = useAppStore((s) => s.merchantStoreId)
  const pushToast = useAppStore((s) => s.pushToast)
  const [store, setStore] = useState<(StoreType & { hours: any[] }) | null>(null)

  useEffect(() => {
    if (!storeId) return
    fetch(`/api/stores/${storeId}`)
      .then(r => r.json())
      .then(data => setStore(data.store))
      .catch(console.error)
  }, [storeId])

  if (!store) {
    return <div className="text-center py-12 text-muted-foreground">Chargement...</div>
  }

  return (
    <div className="space-y-4 max-w-3xl">
      {/* En-tête */}
      <Card className="overflow-hidden">
        <div className="h-32 bg-muted relative">
          {store.coverUrl && (
             
            <img src={store.coverUrl} alt={store.name} className="w-full h-full object-cover" />
          )}
          <div className="absolute -bottom-8 left-4 w-20 h-20 rounded-xl bg-white border-4 border-card overflow-hidden shadow">
            {store.logoUrl && (
               
              <img src={store.logoUrl} alt={store.name} className="w-full h-full object-cover" />
            )}
          </div>
        </div>
        <div className="pt-10 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold">{store.name}</h2>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                <Star className="w-3.5 h-3.5" style={{ fill: '#B78428', color: '#B78428' }} />
                <span className="font-medium">{store.rating.toFixed(1)}</span>
                <span>({store.reviewsCount} avis)</span>
                {store.isOpen ? (
                  <Badge className="bg-savane text-white text-[10px]">Ouvert</Badge>
                ) : (
                  <Badge variant="destructive" className="text-[10px]">Fermé</Badge>
                )}
              </div>
            </div>
            <Button size="sm">
              <Save className="w-3.5 h-3.5 mr-1" /> Sauvegarder
            </Button>
          </div>
        </div>
      </Card>

      {/* Informations générales */}
      <Card className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Store className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold">Informations générales</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="store-name">Nom du magasin</Label>
            <Input id="store-name" defaultValue={store.name} />
          </div>
          <div>
            <Label htmlFor="store-phone">Téléphone</Label>
            <Input id="store-phone" defaultValue={store.phone} />
          </div>
        </div>

        <div>
          <Label htmlFor="store-desc">Description</Label>
          <textarea
            id="store-desc"
            className="w-full p-2 bg-background border border-input rounded-md text-sm min-h-[80px]"
            defaultValue={store.description}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="store-address">Adresse</Label>
            <Input id="store-address" defaultValue={store.address} />
          </div>
          <div>
            <Label htmlFor="store-postal">Code postal & ville</Label>
            <Input id="store-postal" defaultValue={`${store.postalCode} ${store.city}`} />
          </div>
        </div>
      </Card>

      {/* Horaires */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold">Horaires d'ouverture</h3>
        </div>
        <div className="space-y-2">
          {(store.hours ?? []).sort((a: any, b: any) => a.dayOfWeek - b.dayOfWeek).map((hour: any) => (
            <div key={hour.id} className="flex items-center justify-between p-2 bg-muted rounded-lg">
              <span className="text-sm font-medium w-24">{DAY_NAMES[hour.dayOfWeek]}</span>
              {hour.closed ? (
                <Badge variant="destructive" className="text-xs">Fermé</Badge>
              ) : (
                <span className="text-sm text-muted-foreground">
                  {hour.openTime} - {hour.closeTime}
                </span>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Contact rapide */}
      <Card className="p-4">
        <h3 className="text-sm font-bold mb-3">Contact</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
            <Phone className="w-4 h-4 text-primary" />
            <div>
              <p className="text-[10px] text-muted-foreground">Téléphone</p>
              <p className="text-sm font-medium">{store.phone}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
            <MapPin className="w-4 h-4 text-primary" />
            <div>
              <p className="text-[10px] text-muted-foreground">Adresse</p>
              <p className="text-sm font-medium">{store.address}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Abonnement */}
      <Card className="p-4 bg-gradient-warm text-white border-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs opacity-90">Abonnement actuel</p>
            <p className="text-lg font-bold">Plan Pro · 49 €/mois</p>
            <p className="text-xs opacity-90 mt-1">Commission 6% · Renouvellement le 15/07/2026</p>
          </div>
          <Button variant="secondary" className="bg-white text-primary hover:bg-white/90">
            Changer de palier
          </Button>
        </div>
      </Card>
    </div>
  )
}
