'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useAppStore } from '@/lib/store'
import { formatPrice, timeAgo } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import {
  Bell, Check, CheckCheck, Trash2, Package, AlertTriangle, XCircle,
  Star, TrendingUp, Euro, MessageSquare, Store as StoreIcon, ChevronRight, X
} from 'lucide-react'
import { cn } from '@/lib/utils'

type NotificationType = {
  id: string
  type: string
  title: string
  message: string
  linkType: string | null
  linkId: string | null
  priority: string
  isRead: boolean
  readAt: string | null
  metadata: string | null
  createdAt: string
}

const TYPE_CONFIG: Record<string, { icon: any; color: string; bg: string }> = {
  new_order: { icon: Package, color: 'text-savane', bg: 'bg-savane/10' },
  order_accepted: { icon: Check, color: 'text-blue-600', bg: 'bg-blue-50' },
  order_ready: { icon: Bell, color: 'text-savane', bg: 'bg-savane/10' },
  order_delivered: { icon: CheckCheck, color: 'text-muted-foreground', bg: 'bg-muted' },
  order_cancelled: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
  low_stock: { icon: AlertTriangle, color: 'text-or', bg: 'bg-or/10' },
  out_of_stock: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
  new_review: { icon: Star, color: 'text-or', bg: 'bg-or/10' },
  new_store_subscription: { icon: StoreIcon, color: 'text-primary', bg: 'bg-primary/10' },
  payment_received: { icon: Euro, color: 'text-savane', bg: 'bg-savane/10' },
  system_message: { icon: MessageSquare, color: 'text-muted-foreground', bg: 'bg-muted' },
  promotion_created: { icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10' },
}

export function NotificationBell() {
  const merchantStoreId = useAppStore((s) => s.merchantStoreId)
  const setMerchantView = useAppStore((s) => s.setMerchantView)
  const setRole = useAppStore((s) => s.setRole)
  const role = useAppStore((s) => s.role)
  const pushToast = useAppStore((s) => s.pushToast)

  const [notifications, setNotifications] = useState<NotificationType[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  // Référence pour détecter le clic extérieur
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Audio context pour le son de notification
  const audioContextRef = useRef<AudioContext | null>(null)
  const prevUnreadCountRef = useRef(0)

  // Pour la démo : on simule le user ID du commerçant propriétaire du store
  // En prod, ça serait l'ID de l'utilisateur connecté
  const [recipientId, setRecipientId] = useState<string | null>(null)

  // Récupère le propriétaire du store
  useEffect(() => {
    if (!merchantStoreId || role !== 'merchant') return
    fetch(`/api/stores/${merchantStoreId}`)
      .then(r => r.json())
      .then(data => {
        if (data.store?.ownerId) setRecipientId(data.store.ownerId)
      })
      .catch(console.error)
  }, [merchantStoreId, role])

  // Son de notification (Web Audio API) - déclaré avant usage
  const playNotificationSoundRef = useRef<() => void>(() => {})

  useEffect(() => {
    playNotificationSoundRef.current = () => {
      try {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
        }
        const ctx = audioContextRef.current
        // Deux notes ascendantes (alarme douce)
        const playNote = (freq: number, start: number, duration: number) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.frequency.value = freq
          osc.type = 'sine'
          gain.gain.setValueAtTime(0, ctx.currentTime + start)
          gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + start + 0.02)
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + start + duration)
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.start(ctx.currentTime + start)
          osc.stop(ctx.currentTime + start + duration)
        }
        playNote(880, 0, 0.2)    // La5
        playNote(1174.66, 0.15, 0.3)  // Ré6
      } catch {
        // silent
      }
    }
  }, [])

  // Polling des notifications toutes les 10 secondes
  const loadNotifications = useCallback(async () => {
    if (!recipientId) return
    try {
      const res = await fetch(`/api/notifications?recipientId=${recipientId}&limit=20`)
      if (!res.ok) return
      const data = await res.json()
      setNotifications(data.notifications ?? [])
      const newUnread = data.unreadCount ?? 0

      // Son si nouvelle notification
      if (newUnread > prevUnreadCountRef.current && prevUnreadCountRef.current !== -1) {
        playNotificationSoundRef.current()
        // Toast si dropdown fermé
        if (!isOpen) {
          const latest = data.notifications?.[0]
          if (latest) {
            pushToast(`🔔 ${latest.title}`, 'info')
          }
        }
      }
      prevUnreadCountRef.current = newUnread
      setUnreadCount(newUnread)
    } catch {
      // silent fail
    }
  }, [recipientId, isOpen, pushToast])

  useEffect(() => {
    if (!recipientId) return
    prevUnreadCountRef.current = -1 // évite le son au premier chargement
    const interval = setInterval(loadNotifications, 10000) // 10s
    // Premier appel après un court délai pour laisser les composants se monter
    const initialTimer = setTimeout(loadNotifications, 100)
    return () => {
      clearInterval(interval)
      clearTimeout(initialTimer)
    }
  }, [recipientId, loadNotifications])

  // Ferme le dropdown au clic extérieur
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        buttonRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Son de notification (Web Audio API)
  // (déplacé en haut via playNotificationSoundRef)

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true }),
      })
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (e) {
      console.error(e)
    }
  }

  const markAllAsRead = async () => {
    if (!recipientId) return
    try {
      await fetch(`/api/notifications/unread-count`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientId, storeId: merchantStoreId }),
      })
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true, readAt: new Date().toISOString() })))
      setUnreadCount(0)
      pushToast('Toutes les notifications marquées comme lues', 'success')
    } catch (e) {
      console.error(e)
    }
  }

  const deleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await fetch(`/api/notifications/${id}`, { method: 'DELETE' })
      setNotifications(prev => prev.filter(n => n.id !== id))
      pushToast('Notification supprimée', 'success')
    } catch (e) {
      console.error(e)
    }
  }

  const handleNotificationClick = (notif: NotificationType) => {
    if (!notif.isRead) markAsRead(notif.id)
    setIsOpen(false)
    // Navigation selon le type
    if (notif.linkType === 'order' || notif.type.startsWith('order_')) {
      setMerchantView('orders')
    } else if (notif.type === 'low_stock' || notif.type === 'out_of_stock') {
      setMerchantView('stocks')
    } else if (notif.type === 'new_review') {
      setMerchantView('stats')
    } else if (notif.type === 'promotion_created') {
      setMerchantView('products')
    }
  }

  // Ne pas afficher la cloche si pas en mode commerçant
  if (role !== 'merchant') return null

  return (
    <div className="relative">
      {/* Bouton cloche */}
      <button
        ref={buttonRef}
        onClick={() => {
          setIsOpen(!isOpen)
          if (!isOpen) setLoading(true)
          setTimeout(() => {
            loadNotifications()
            setLoading(false)
          }, 100)
        }}
        className="relative w-10 h-10 rounded-full hover:bg-muted flex items-center justify-center transition-colors"
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} non lues)` : ''}`}
      >
        <Bell className={cn('w-5 h-5', unreadCount > 0 && 'text-primary animate-pulse-soft')} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-white text-[10px] font-bold flex items-center justify-center animate-fade-in-up">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute right-0 top-12 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-card border border-border rounded-xl shadow-2xl z-50 animate-fade-in-up overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b border-border bg-muted/50">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-bold">Notifications</h3>
              {unreadCount > 0 && (
                <Badge variant="outline" className="text-[10px] bg-destructive/10 text-destructive border-destructive/30">
                  {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs"
                  onClick={markAllAsRead}
                >
                  <CheckCheck className="w-3.5 h-3.5 mr-1" /> Tout lire
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0"
                onClick={() => setIsOpen(false)}
                aria-label="Fermer"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Liste */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-6 text-center text-xs text-muted-foreground">
                Chargement...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm font-medium mb-1">Aucune notification</p>
                <p className="text-xs">Vous serez notifié des nouvelles commandes ici</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {notifications.map(notif => {
                  const config = TYPE_CONFIG[notif.type] ?? TYPE_CONFIG.system_message
                  const Icon = config.icon
                  const isUrgent = notif.priority === 'urgent'
                  return (
                    <button
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={cn(
                        'w-full flex items-start gap-3 p-3 hover:bg-muted/50 transition-colors text-left relative',
                        !notif.isRead && 'bg-primary/5',
                        isUrgent && !notif.isRead && 'border-l-4 border-l-destructive'
                      )}
                    >
                      {/* Icône */}
                      <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center shrink-0', config.bg)}>
                        <Icon className={cn('w-4 h-4', config.color)} />
                      </div>

                      {/* Contenu */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={cn('text-xs font-semibold line-clamp-1', !notif.isRead && 'text-foreground')}>
                            {notif.title}
                          </p>
                          {!notif.isRead && (
                            <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                          {notif.message}
                        </p>
                        <div className="flex items-center justify-between mt-1.5">
                          <span className="text-[10px] text-muted-foreground">
                            {timeAgo(notif.createdAt)}
                          </span>
                          <div className="flex items-center gap-1">
                            {!notif.isRead && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  markAsRead(notif.id)
                                }}
                                className="text-[10px] text-primary hover:underline"
                              >
                                Marquer lu
                              </button>
                            )}
                            <button
                              onClick={(e) => deleteNotification(notif.id, e)}
                              className="text-muted-foreground hover:text-destructive p-1"
                              aria-label="Supprimer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-2 border-t border-border bg-muted/30">
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  setIsOpen(false)
                  setMerchantView('orders')
                }}
              >
                Voir toutes les notifications <ChevronRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
