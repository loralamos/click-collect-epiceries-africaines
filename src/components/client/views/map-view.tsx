'use client'

import { useEffect, useState, useRef } from 'react'
import { useAppStore } from '@/lib/store'
import { Store as StoreType } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, MapPin, Navigation, Clock, Crosshair } from 'lucide-react'

export function MapView() {
  const selectStore = useAppStore((s) => s.selectStore)
  const [stores, setStores] = useState<StoreType[]>([])
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null)
  const [mapCenter, setMapCenter] = useState({ lat: 45.7640, lng: 4.8357 }) // Lyon centre
  const canvasRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/stores')
      .then(r => r.json())
      .then(data => setStores(data.stores ?? []))
      .catch(console.error)

    // Essayer de récupérer la position utilisateur
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude })
          setMapCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        },
        () => {}, // ignore errors
        { timeout: 5000 }
      )
    }
  }, [])

  // Calcul de distance simple
  const calcDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371 // km
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLng = (lng2 - lng1) * Math.PI / 180
    const a = Math.sin(dLat/2) ** 2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLng/2) ** 2
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  }

  const storesWithDistance = stores.map(s => ({
    ...s,
    distance: userPos ? calcDistance(userPos.lat, userPos.lng, s.latitude, s.longitude) : null,
  })).sort((a, b) => (a.distance ?? 99) - (b.distance ?? 99))

  // Bornes carte pour adapter le zoom
  const allLats = [...stores.map(s => s.latitude), userPos?.lat].filter(Boolean) as number[]
  const allLngs = [...stores.map(s => s.longitude), userPos?.lng].filter(Boolean) as number[]
  const minLat = Math.min(...allLats), maxLat = Math.max(...allLats)
  const minLng = Math.min(...allLngs), maxLng = Math.max(...allLngs)
  const latRange = maxLat - minLat || 0.05
  const lngRange = maxLng - minLng || 0.05

  // Projection des coords GPS vers % de la carte
  const project = (lat: number, lng: number) => {
    const x = ((lng - minLng) / lngRange) * 100
    const y = ((maxLat - lat) / latRange) * 100 // inversé car Y va de haut en bas
    return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) }
  }

  const selectedStore = stores.find(s => s.id === selectedStoreId)

  return (
    <div className="animate-fade-in-up">
      <div className="px-4 py-3">
        <h1 className="text-xl font-bold mb-1">Magasins sur la carte</h1>
        <p className="text-xs text-muted-foreground">
          {stores.length} magasins à Lyon · {userPos ? 'Localisé' : 'Localisation non disponible'}
        </p>
      </div>

      {/* Carte */}
      <div className="px-4">
        <Card className="overflow-hidden">
          <div
            ref={canvasRef}
            className="relative w-full h-80 bg-gradient-to-br from-savane/5 via-muted to-primary/5"
            style={{
              backgroundImage: `
                linear-gradient(rgba(210, 200, 168, 0.15) 1px, transparent 1px),
                linear-gradient(90deg, rgba(210, 200, 168, 0.15) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
            }}
          >
            {/* "Rivières" décoratifs Saône/Rhône style */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
              <path
                d={`M ${project(45.78, 4.82).x}% ${project(45.78, 4.82).y}% Q ${project(45.75, 4.83).x}% ${project(45.75, 4.83).y}% ${project(45.72, 4.84).x}% ${project(45.72, 4.84).y}%`}
                stroke="#426C96" strokeWidth="3" fill="none" opacity="0.3"
              />
              <path
                d={`M ${project(45.80, 4.85).x}% ${project(45.80, 4.85).y}% Q ${project(45.76, 4.86).x}% ${project(45.76, 4.86).y}% ${project(45.72, 4.86).x}% ${project(45.72, 4.86).y}%`}
                stroke="#426C96" strokeWidth="3" fill="none" opacity="0.3"
              />
            </svg>

            {/* Position utilisateur */}
            {userPos && (
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                style={{ left: `${project(userPos.lat, userPos.lng).x}%`, top: `${project(userPos.lat, userPos.lng).y}%` }}
              >
                <div className="relative">
                  <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-lg" />
                  <div className="absolute inset-0 w-4 h-4 rounded-full bg-blue-500 animate-ping opacity-50" />
                </div>
                <p className="text-[9px] font-semibold text-blue-700 mt-1 whitespace-nowrap">Vous</p>
              </div>
            )}

            {/* Pins magasins */}
            {storesWithDistance.map(store => {
              const pos = project(store.latitude, store.longitude)
              const isSelected = selectedStoreId === store.id
              return (
                <button
                  key={store.id}
                  onClick={() => setSelectedStoreId(store.id)}
                  className="absolute -translate-x-1/2 -translate-y-full z-20 transition-transform hover:scale-110"
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  aria-label={store.name}
                >
                  <div className={`flex flex-col items-center ${isSelected ? 'scale-125' : ''} transition-transform`}>
                    <div className={`px-2 py-1 rounded-full shadow-lg border-2 border-white ${
                      isSelected ? 'bg-primary text-white' : 'bg-white text-primary'
                    }`}>
                      <span className="text-[10px] font-bold whitespace-nowrap">{store.name.split(' ')[0]}</span>
                    </div>
                    <div className={`w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent ${
                      isSelected ? 'border-t-primary' : 'border-t-white'
                    }`} />
                  </div>
                </button>
              )
            })}

            {/* Légende */}
            <div className="absolute top-2 left-2 bg-card/90 backdrop-blur rounded-lg p-2 text-[10px] shadow">
              <p className="font-semibold mb-1">Carte de Lyon</p>
              <p className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" /> Magasin
              </p>
              {userPos && (
                <p className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> Votre position
                </p>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Carte de détails du magasin sélectionné */}
      {selectedStore && (
        <div className="px-4 py-3">
          <Card className="p-4 ring-2 ring-primary">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold">{selectedStore.name}</h2>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                  <Star className="w-3.5 h-3.5" style={{ fill: '#B78428', color: '#B78428' }} />
                  <span className="font-medium">{selectedStore.rating.toFixed(1)}</span>
                  <span>·</span>
                  <MapPin className="w-3 h-3" />
                  <span>{selectedStore.city} {selectedStore.postalCode}</span>
                </div>
              </div>
              {selectedStore.isOpen ? (
                <Badge className="bg-savane text-white" style={{ background: '#4D7C57' }}>Ouvert</Badge>
              ) : (
                <Badge variant="destructive">Fermé</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{selectedStore.description}</p>
            <div className="flex items-center gap-2 mb-3">
              {(() => {
                const dist = storesWithDistance.find(s => s.id === selectedStore.id)?.distance
                return dist !== null && dist !== undefined && (
                  <Badge variant="secondary" className="text-[10px]">
                    <Navigation className="w-2.5 h-2.5 mr-0.5" /> {dist.toFixed(1)} km
                  </Badge>
                )
              })()}
              <Badge variant="secondary" className="text-[10px]">
                <Clock className="w-2.5 h-2.5 mr-0.5" /> 10h-20h
              </Badge>
            </div>
            <Button
              className="w-full"
              onClick={() => selectStore(selectedStore.id)}
            >
              Voir le catalogue
            </Button>
          </Card>
        </div>
      )}

      {/* Liste des magasins triés par distance */}
      <div className="px-4 py-3">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
          <Crosshair className="w-4 h-4 text-primary" />
          {userPos ? 'Du plus proche au plus éloigné' : 'Tous les magasins'}
        </h3>
        <div className="flex flex-col gap-2">
          {storesWithDistance.map((store, idx) => (
            <Card key={store.id} className="p-3 hover:shadow-md transition-shadow">
              <button
                className="w-full text-left"
                onClick={() => selectStore(store.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0 font-bold text-primary">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold line-clamp-1">{store.name}</p>
                      {store.distance !== null && (
                        <span className="text-xs font-bold text-primary shrink-0">{store.distance.toFixed(1)} km</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                      <span className="flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5" style={{ fill: '#B78428', color: '#B78428' }} />
                        {store.rating.toFixed(1)}
                      </span>
                      <span>·</span>
                      <span>{store.city} {store.postalCode}</span>
                    </div>
                  </div>
                </div>
              </button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
