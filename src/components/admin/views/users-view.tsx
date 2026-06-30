'use client'

import { useEffect, useState } from 'react'
import { AdminUser } from '@/lib/types'
import { formatPrice, formatDate } from '@/lib/format'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAppStore } from '@/lib/store'
import { Search, Users as UsersIcon, Mail, Phone, Store, Package, Euro, Trash2, Shield, User, Crown } from 'lucide-react'

const ROLE_CONFIG: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  client: { label: 'Client', icon: User, color: 'text-savane', bg: 'bg-savane/10' },
  merchant: { label: 'Commerçant', icon: Store, color: 'text-primary', bg: 'bg-primary/10' },
  admin: { label: 'Admin', icon: Crown, color: 'text-or', bg: 'bg-or/10' },
}

export function UsersView() {
  const pushToast = useAppStore((s) => s.pushToast)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'client' | 'merchant' | 'admin'>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [editRole, setEditRole] = useState<string>('client')

  const loadUsers = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filter !== 'all') params.set('role', filter)
    if (search) params.set('search', search)
    fetch(`/api/admin/users?${params.toString()}`)
      .then(r => r.json())
      .then(data => {
        setUsers(data.users ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  useEffect(() => {
    const t = setTimeout(loadUsers, 300)
    return () => clearTimeout(t)
  }, [search, filter])

  const handleUpdateRole = async (userId: string, role: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      })
      if (!res.ok) throw new Error('Erreur')
      const data = await res.json()
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: data.user.role } : u))
      pushToast(`Rôle mis à jour : ${ROLE_CONFIG[role]?.label ?? role}`, 'success')
      setSelectedId(null)
    } catch {
      pushToast('Erreur lors de la mise à jour', 'error')
    }
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('Supprimer cet utilisateur et toutes ses données ?')) return
    try {
      await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' })
      setUsers(prev => prev.filter(u => u.id !== userId))
      setSelectedId(null)
      pushToast('Utilisateur supprimé', 'success')
    } catch {
      pushToast('Erreur lors de la suppression', 'error')
    }
  }

  const selectedUser = users.find(u => u.id === selectedId)

  const stats = {
    total: users.length,
    clients: users.filter(u => u.role === 'client').length,
    merchants: users.filter(u => u.role === 'merchant').length,
    admins: users.filter(u => u.role === 'admin').length,
  }

  return (
    <div className="space-y-4">
      {/* Stats résumé */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Total utilisateurs</p>
          <p className="text-xl font-bold">{stats.total}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Clients</p>
          <p className="text-xl font-bold text-savane" style={{ color: '#4D7C57' }}>{stats.clients}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Commerçants</p>
          <p className="text-xl font-bold text-primary">{stats.merchants}</p>
        </Card>
        <Card className="p-3">
          <p className="text-[10px] text-muted-foreground">Admins</p>
          <p className="text-xl font-bold text-or" style={{ color: '#B78428' }}>{stats.admins}</p>
        </Card>
      </div>

      {/* Barre recherche + filtres */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, email, téléphone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          {[
            { key: 'all' as const, label: 'Tous' },
            { key: 'client' as const, label: 'Clients' },
            { key: 'merchant' as const, label: 'Commerçants' },
            { key: 'admin' as const, label: 'Admins' },
          ].map(t => (
            <Button
              key={t.key}
              variant={filter === t.key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(t.key)}
            >
              {t.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Liste users */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Chargement...</div>
      ) : users.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          <UsersIcon className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Aucun utilisateur trouvé</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {users.map(user => {
              const roleConfig = ROLE_CONFIG[user.role] ?? ROLE_CONFIG.client
              const RoleIcon = roleConfig.icon
              return (
                <div key={user.id} className="p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className={`w-10 h-10 rounded-full ${roleConfig.bg} flex items-center justify-center shrink-0`}>
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className={`text-sm font-bold ${roleConfig.color}`}>
                          {user.fullName?.charAt(0) ?? user.email.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    {/* Infos */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{user.fullName ?? 'Sans nom'}</p>
                        <Badge variant="outline" className={`text-[10px] h-5 ${roleConfig.bg} ${roleConfig.color}`}>
                          <RoleIcon className="w-2.5 h-2.5 mr-0.5" />
                          {roleConfig.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-0.5">
                          <Mail className="w-2.5 h-2.5" /> {user.email}
                        </span>
                        {user.phone && (
                          <span className="flex items-center gap-0.5">
                            <Phone className="w-2.5 h-2.5" /> {user.phone}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-0.5">
                        {user.role === 'client' && (
                          <>
                            <span className="flex items-center gap-0.5">
                              <Package className="w-2.5 h-2.5" /> {user.ordersCount} commandes
                            </span>
                            <span className="flex items-center gap-0.5">
                              <Euro className="w-2.5 h-2.5" /> {formatPrice(user.totalSpent)}
                            </span>
                          </>
                        )}
                        {user.role === 'merchant' && (
                          <span className="flex items-center gap-0.5">
                            <Store className="w-2.5 h-2.5" /> {user.storesCount} magasin(s)
                          </span>
                        )}
                        <span>· Inscrit le {formatDate(user.createdAt)}</span>
                      </div>
                    </div>

                    {/* Action */}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 text-xs"
                      onClick={() => {
                        setEditRole(user.role)
                        setSelectedId(user.id)
                      }}
                    >
                      Gérer
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Détail user */}
      <Sheet open={!!selectedId} onOpenChange={(open) => { if (!open) setSelectedId(null) }}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {selectedUser && (
            <>
              <SheetHeader>
                <SheetTitle>Gérer l'utilisateur</SheetTitle>
              </SheetHeader>

              <div className="p-4 space-y-4">
                {/* Profil */}
                <Card className="p-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl mx-auto mb-2">
                    {selectedUser.fullName?.charAt(0) ?? selectedUser.email.charAt(0).toUpperCase()}
                  </div>
                  <p className="text-sm font-bold">{selectedUser.fullName ?? 'Sans nom'}</p>
                  <p className="text-xs text-muted-foreground">{selectedUser.email}</p>
                  <Badge
                    variant="outline"
                    className={`mt-2 ${ROLE_CONFIG[selectedUser.role]?.bg} ${ROLE_CONFIG[selectedUser.role]?.color}`}
                  >
                    {ROLE_CONFIG[selectedUser.role]?.label ?? selectedUser.role}
                  </Badge>
                </Card>

                {/* Infos */}
                <Card className="p-3 space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{selectedUser.email}</span>
                  </div>
                  {selectedUser.phone && (
                    <div className="flex items-center gap-2 text-xs">
                      <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                      <span>{selectedUser.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs">
                    <Shield className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>Inscrit le {formatDate(selectedUser.createdAt)}</span>
                  </div>
                </Card>

                {/* Stats si client */}
                {selectedUser.role === 'client' && (
                  <div className="grid grid-cols-2 gap-2">
                    <Card className="p-3 text-center">
                      <p className="text-[10px] text-muted-foreground">Commandes</p>
                      <p className="text-lg font-bold">{selectedUser.ordersCount}</p>
                    </Card>
                    <Card className="p-3 text-center">
                      <p className="text-[10px] text-muted-foreground">Total dépensé</p>
                      <p className="text-lg font-bold text-primary">{formatPrice(selectedUser.totalSpent)}</p>
                    </Card>
                  </div>
                )}

                {/* Magasins si commerçant */}
                {selectedUser.role === 'merchant' && selectedUser.ownedStores.length > 0 && (
                  <Card className="p-3">
                    <p className="text-xs font-semibold mb-2">Magasins possédés</p>
                    <div className="space-y-1">
                      {selectedUser.ownedStores.map(s => (
                        <div key={s.id} className="flex items-center gap-2 text-xs">
                          <Store className="w-3 h-3 text-muted-foreground" />
                          <span className="font-medium">{s.name}</span>
                          <span className="text-muted-foreground">· {s.city}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Changement de rôle */}
                <Card className="p-3">
                  <p className="text-xs font-semibold mb-2">Changer le rôle</p>
                  <Select value={editRole} onValueChange={setEditRole}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="client">
                        <span className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5" /> Client
                        </span>
                      </SelectItem>
                      <SelectItem value="merchant">
                        <span className="flex items-center gap-2">
                          <Store className="w-3.5 h-3.5" /> Commerçant
                        </span>
                      </SelectItem>
                      <SelectItem value="admin">
                        <span className="flex items-center gap-2">
                          <Crown className="w-3.5 h-3.5" /> Admin
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </Card>
              </div>

              <SheetFooter className="p-4 border-t border-border flex-col gap-2">
                <Button
                  className="w-full"
                  onClick={() => handleUpdateRole(selectedUser.id, editRole)}
                  disabled={editRole === selectedUser.role}
                >
                  Enregistrer le rôle
                </Button>
                <Button
                  variant="outline"
                  className="w-full border-destructive text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(selectedUser.id)}
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Supprimer l'utilisateur
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
