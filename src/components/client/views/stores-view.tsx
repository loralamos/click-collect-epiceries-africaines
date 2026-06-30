'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Store as StoreType } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star, MapPin, Clock, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function StoresView() {
  const selectStore = useAppStore((s) => s.selectStore)
  const [stores, setStores] = useState<StoreType[]>([])
  const [filter, setFilter] = useState<'all' | 'open' | 'top'>('all')

  useEffect(() => {
    fetch('/api/stores')
      .then(r => r.json())
      .then(data => setStores(data.stores ?? []))
      .catch(console.error)
  }, [])

  const filtered = stores.filter(s => {
    if (filter === 'open') return s.isOpen
    if (filter === 'top') return s.rating >= 4.5
    return true
  })

  return (
    <div className="animate-fade-in-up px-4 py-4">
      <h1 className="text-xl font-bold mb-3">Magasins à Lyon</h1>

      {/* Filtres */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {[
          { key: 'all' as const, label: 'Tous' },
          { key: 'open' as const, label: 'Ouverts maintenant' },
          { key: 'top' as const, label: 'Note 4.5+' },
        ].map(f => (
          <Button
            key={f.key}
            variant={filter === f.key ? 'default' : 'outline'}
            size="sm"
            className="shrink-0 rounded-full h-8"
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {/* Liste magasins */}
      <div className="flex flex-col gap-3">
        {filtered.map(store => (
          <Card key={store.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <button
              className="w-full text-left"
              onClick={() => selectStore(store.id)}
            >
              <div className="flex gap-3 p-3">
                <div className="w-20 h-20 rounded-lg bg-muted overflow-hidden shrink-0">
                  {store.logoUrl && (
                     
                    <img src={store.logoUrl} alt={store.name} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-sm line-clamp-1">{store.name}</h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <Star className="w-3.5 h-3.5" style={{ fill: '#B78428', color: '#B78428' }} />
                      <span className="text-xs font-bold">{store.rating.toFixed(1)}</span>
                      <span className="text-[10px] text-muted-foreground">({store.reviewsCount})</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{store.description}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" className="text-[10px] h-5">
                      <MapPin className="w-2.5 h-2.5 mr-0.5" /> {store.city} {store.postalCode}
                    </Badge>
                    <Badge variant="secondary" className="text-[10px] h-5">
                      <Clock className="w-2.5 h-2.5 mr-0.5" /> 10h-20h
                    </Badge>
                    {store.isOpen ? (
                      <Badge className="text-[10px] h-5 bg-savane text-white">Ouvert</Badge>
                    ) : (
                      <Badge variant="destructive" className="text-[10px] h-5">Fermé</Badge>
                    )}
                  </div>
                </div>
              </div>
            </button>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Filter className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Aucun magasin ne correspond à ce filtre</p>
        </div>
      )}
    </div>
  )
}
