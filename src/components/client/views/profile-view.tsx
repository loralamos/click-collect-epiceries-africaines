'use client'

import { useAppStore } from '@/lib/store'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ChevronRight, Heart, MapPin, CreditCard, Bell, Globe, HelpCircle, FileText, LogOut, ShoppingBag, Star } from 'lucide-react'

export function ProfileView() {
  const setRole = useAppStore((s) => s.setRole)
  const cart = useAppStore((s) => s.cart)

  const totalOrders = 12 // Démo
  const totalSaved = 1840 // Démo

  const menuItems = [
    { icon: ShoppingBag, label: 'Mes commandes', count: totalOrders, action: 'orders' },
    { icon: Heart, label: 'Mes favoris', count: 8, action: 'favorites' },
    { icon: Star, label: 'Mes avis', count: 5, action: 'reviews' },
    { icon: MapPin, label: 'Mes adresses', count: 2, action: 'addresses' },
    { icon: CreditCard, label: 'Moyens de paiement', count: 1, action: 'payments' },
    { icon: Bell, label: 'Notifications', action: 'notifications' },
    { icon: Globe, label: 'Langue', value: 'Français', action: 'language' },
    { icon: HelpCircle, label: 'Aide & support', action: 'help' },
    { icon: FileText, label: 'Conditions et confidentialité', action: 'legal' },
  ]

  return (
    <div className="animate-fade-in-up px-4 py-4">
      {/* Header profil */}
      <Card className="p-4 mb-4">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="w-16 h-16">
            <AvatarFallback className="bg-primary text-white text-xl font-bold">
              AD
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-lg font-bold">Amina Diallo</h2>
            <p className="text-xs text-muted-foreground">amina.diallo@example.com</p>
            <p className="text-xs text-muted-foreground">+33 6 12 34 56 78</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center p-2 rounded-lg bg-muted">
            <p className="text-lg font-bold text-primary">{totalOrders}</p>
            <p className="text-[10px] text-muted-foreground">Commandes</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-muted">
            <p className="text-lg font-bold text-savane">{(totalSaved / 100).toFixed(0)}€</p>
            <p className="text-[10px] text-muted-foreground">Économisé</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-muted">
            <p className="text-lg font-bold text-or" style={{ color: '#B78428' }}>4.8</p>
            <p className="text-[10px] text-muted-foreground">Note moyenne</p>
          </div>
        </div>
      </Card>

      {/* Switch vers commerçant */}
      <Card className="p-3 mb-4 bg-gradient-warm text-white border-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Vous êtes commerçant ?</p>
            <p className="text-xs opacity-90">Espace gestion des commandes</p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="bg-white text-primary hover:bg-white/90"
            onClick={() => setRole('merchant')}
          >
            Espace commerçant
          </Button>
        </div>
      </Card>

      {/* Menu */}
      <Card className="overflow-hidden">
        {menuItems.map((item, idx) => (
          <button
            key={item.label}
            className={`w-full flex items-center gap-3 p-3 hover:bg-muted transition-colors ${
              idx < menuItems.length - 1 ? 'border-b border-border' : ''
            }`}
          >
            <item.icon className="w-5 h-5 text-muted-foreground" />
            <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
            {item.value && (
              <span className="text-xs text-muted-foreground">{item.value}</span>
            )}
            {item.count !== undefined && (
              <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {item.count}
              </span>
            )}
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        ))}
      </Card>

      <Button
        variant="ghost"
        className="w-full mt-4 text-destructive hover:text-destructive hover:bg-destructive/10"
      >
        <LogOut className="w-4 h-4 mr-2" /> Se déconnecter
      </Button>

      <p className="text-center text-[10px] text-muted-foreground mt-6">
        Click &amp; Collect Épiceries Africaines · v1.0
      </p>
    </div>
  )
}
