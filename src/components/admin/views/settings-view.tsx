'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useAppStore } from '@/lib/store'
import { Settings as SettingsIcon, Percent, Bell, Globe, Shield, Save } from 'lucide-react'
import { useState } from 'react'

export function SettingsView() {
  const pushToast = useAppStore((s) => s.pushToast)
  const [settings, setSettings] = useState({
    commissionRate: 6,
    serviceFeeCents: 50,
    maintenanceMode: false,
    autoAcceptOrders: false,
    requireStoreValidation: true,
    enableMultilingual: false,
    enablePushNotifications: true,
    enableWhatsApp: false,
    defaultLanguage: 'fr',
    minOrderCents: 500,
    maxOrderItems: 50,
  })

  const handleSave = () => {
    pushToast('Paramètres enregistrés (simulation démo)', 'success')
  }

  return (
    <div className="space-y-4 max-w-3xl">
      {/* Commissions &amp; frais */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Percent className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold">Commissions &amp; frais</h3>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="commission">Taux de commission (%)</Label>
              <Input
                id="commission"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={settings.commissionRate}
                onChange={(e) => setSettings({ ...settings, commissionRate: parseFloat(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="service-fee">Frais de service (€)</Label>
              <Input
                id="service-fee"
                type="number"
                min="0"
                step="0.10"
                value={settings.serviceFeeCents / 100}
                onChange={(e) => setSettings({ ...settings, serviceFeeCents: Math.round(parseFloat(e.target.value) * 100) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="min-order">Minimum de commande (€)</Label>
              <Input
                id="min-order"
                type="number"
                min="0"
                step="1"
                value={settings.minOrderCents / 100}
                onChange={(e) => setSettings({ ...settings, minOrderCents: Math.round(parseFloat(e.target.value) * 100) })}
              />
            </div>
            <div>
              <Label htmlFor="max-items">Max articles par commande</Label>
              <Input
                id="max-items"
                type="number"
                min="1"
                value={settings.maxOrderItems}
                onChange={(e) => setSettings({ ...settings, maxOrderItems: parseInt(e.target.value) })}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Modération */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold">Modération &amp; validation</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Validation manuelle des magasins</p>
              <p className="text-xs text-muted-foreground">Les nouveaux magasins doivent être validés par un admin</p>
            </div>
            <Switch
              checked={settings.requireStoreValidation}
              onCheckedChange={(v) => setSettings({ ...settings, requireStoreValidation: v })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Acceptation automatique des commandes</p>
              <p className="text-xs text-muted-foreground">Les commandes sont acceptées automatiquement par les commerçants</p>
            </div>
            <Switch
              checked={settings.autoAcceptOrders}
              onCheckedChange={(v) => setSettings({ ...settings, autoAcceptOrders: v })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Mode maintenance</p>
              <p className="text-xs text-muted-foreground">Suspend temporairement l'accès à la plateforme</p>
            </div>
            <Switch
              checked={settings.maintenanceMode}
              onCheckedChange={(v) => setSettings({ ...settings, maintenanceMode: v })}
            />
          </div>
        </div>
      </Card>

      {/* Notifications &amp; langues */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold">Notifications &amp; langues</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Notifications push</p>
              <p className="text-xs text-muted-foreground">Envoi de notifications push aux clients et commerçants</p>
            </div>
            <Switch
              checked={settings.enablePushNotifications}
              onCheckedChange={(v) => setSettings({ ...settings, enablePushNotifications: v })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Intégration WhatsApp Business</p>
              <p className="text-xs text-muted-foreground">Bouton WhatsApp sur les fiches magasins</p>
            </div>
            <Switch
              checked={settings.enableWhatsApp}
              onCheckedChange={(v) => setSettings({ ...settings, enableWhatsApp: v })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Multilingue (6 langues)</p>
              <p className="text-xs text-muted-foreground">FR, EN, AR, Lingala, Bambara, Wolof</p>
            </div>
            <Switch
              checked={settings.enableMultilingual}
              onCheckedChange={(v) => setSettings({ ...settings, enableMultilingual: v })}
            />
          </div>

          <div>
            <Label htmlFor="lang">Langue par défaut</Label>
            <Input
              id="lang"
              value={settings.defaultLanguage}
              onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
              maxLength={2}
            />
          </div>
        </div>
      </Card>

      {/* Récap paliers abonnements */}
      <Card className="p-4 bg-gradient-warm text-white border-0">
        <div className="flex items-center gap-2 mb-3">
          <SettingsIcon className="w-4 h-4" />
          <h3 className="text-sm font-bold">Paliers d'abonnement commerçants</h3>
        </div>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="bg-white/10 backdrop-blur rounded-lg p-3">
            <p className="font-bold">Essentiel</p>
            <p className="text-lg font-bold">29€/mois</p>
            <p className="opacity-90 mt-1">Com. {100 - settings.commissionRate - 2}% · 200 produits max</p>
          </div>
          <div className="bg-white/20 backdrop-blur rounded-lg p-3 ring-2 ring-white/40">
            <div className="flex items-center justify-between">
              <p className="font-bold">Pro</p>
              <Badge className="bg-white text-primary text-[9px]">Recommandé</Badge>
            </div>
            <p className="text-lg font-bold">49€/mois</p>
            <p className="opacity-90 mt-1">Com. {100 - settings.commissionRate}% · Produits illimités</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-lg p-3">
            <p className="font-bold">Premium</p>
            <p className="text-lg font-bold">99€/mois</p>
            <p className="opacity-90 mt-1">Com. {100 - settings.commissionRate + 1}% · Multi-magasins</p>
          </div>
        </div>
      </Card>

      {/* Bouton sauvegarder */}
      <div className="sticky bottom-4">
        <Button
          className="w-full h-12 shadow-lg"
          onClick={handleSave}
        >
          <Save className="w-4 h-4 mr-2" /> Enregistrer les paramètres
        </Button>
      </div>
    </div>
  )
}
