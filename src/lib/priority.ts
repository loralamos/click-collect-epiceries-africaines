/**
 * Helpers pour la gestion des priorités de retrait de commandes
 */

export type PickupUrgency = 'urgent' | 'soon' | 'today' | 'tomorrow' | 'later' | 'past' | 'none'

export interface UrgencyInfo {
  level: PickupUrgency
  label: string
  badgeClass: string
  dotColor: string
  priority: number // pour le tri (1 = le plus urgent)
  minutesUntilPickup: number | null
}

/**
 * Calcule l'urgence d'une commande en fonction de son créneau de retrait
 */
export function getPickupUrgency(pickupSlotStart: string | Date, status: string): UrgencyInfo {
  // Les commandes terminées/annulées n'ont pas d'urgence
  if (status === 'delivered' || status === 'cancelled' || status === 'no_show') {
    return {
      level: 'none',
      label: status === 'delivered' ? 'Récupérée' : 'Annulée',
      badgeClass: 'bg-gray-100 text-gray-600 border-gray-300',
      dotColor: 'bg-gray-400',
      priority: 99,
      minutesUntilPickup: null,
    }
  }

  const now = new Date()
  const pickup = typeof pickupSlotStart === 'string' ? new Date(pickupSlotStart) : pickupSlotStart
  const diffMs = pickup.getTime() - now.getTime()
  const diffMin = Math.round(diffMs / 60000)

  // Déjà passé (en retard)
  if (diffMin < -15) {
    return {
      level: 'past',
      label: `En retard ${Math.abs(diffMin)}min`,
      badgeClass: 'bg-red-100 text-red-700 border-red-400 animate-pulse-soft',
      dotColor: 'bg-red-500',
      priority: 1,
      minutesUntilPickup: diffMin,
    }
  }

  // Imminent (< 30 min)
  if (diffMin < 30) {
    return {
      level: 'urgent',
      label: diffMin <= 0 ? 'Retrait maintenant' : `URGENT ${diffMin}min`,
      badgeClass: 'bg-red-100 text-red-700 border-red-400 animate-pulse-soft',
      dotColor: 'bg-red-500',
      priority: 2,
      minutesUntilPickup: diffMin,
    }
  }

  // Bientôt (< 2h)
  if (diffMin < 120) {
    return {
      level: 'soon',
      label: `Bientôt ${formatHourLabel(diffMin)}`,
      badgeClass: 'bg-orange-100 text-orange-700 border-orange-400',
      dotColor: 'bg-orange-500',
      priority: 3,
      minutesUntilPickup: diffMin,
    }
  }

  // Aujourd'hui
  const isSameDay = pickup.toDateString() === now.toDateString()
  if (isSameDay) {
    return {
      level: 'today',
      label: `Aujourd'hui ${pickup.getHours()}h`,
      badgeClass: 'bg-blue-100 text-blue-700 border-blue-300',
      dotColor: 'bg-blue-500',
      priority: 4,
      minutesUntilPickup: diffMin,
    }
  }

  // Demain
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  if (pickup.toDateString() === tomorrow.toDateString()) {
    return {
      level: 'tomorrow',
      label: `Demain ${pickup.getHours()}h`,
      badgeClass: 'bg-purple-100 text-purple-700 border-purple-300',
      dotColor: 'bg-purple-500',
      priority: 5,
      minutesUntilPickup: diffMin,
    }
  }

  // Plus tard
  return {
    level: 'later',
    label: pickup.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ` ${pickup.getHours()}h`,
    badgeClass: 'bg-gray-100 text-gray-600 border-gray-300',
    dotColor: 'bg-gray-400',
    priority: 6,
    minutesUntilPickup: diffMin,
  }
}

function formatHourLabel(minutes: number): string {
  if (minutes < 60) return `${minutes}min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h${m.toString().padStart(2, '0')}` : `${h}h`
}

/**
 * Trie les commandes par priorité de retrait (les plus urgentes en premier)
 * Prend en compte : urgence du créneau + statut
 */
export function sortOrdersByPickupPriority<T extends { pickupSlotStart: string; status: string }>(orders: T[]): T[] {
  return [...orders].sort((a, b) => {
    const urgencyA = getPickupUrgency(a.pickupSlotStart, a.status)
    const urgencyB = getPickupUrgency(b.pickupSlotStart, b.status)

    // 1. D'abord par priorité d'urgence
    if (urgencyA.priority !== urgencyB.priority) {
      return urgencyA.priority - urgencyB.priority
    }

    // 2. À urgence égale, par heure de retrait croissante
    const timeA = new Date(a.pickupSlotStart).getTime()
    const timeB = new Date(b.pickupSlotStart).getTime()
    return timeA - timeB
  })
}

/**
 * Groupe les commandes par créneau horaire pour la file de préparation
 */
export function groupOrdersByPickupSlot<T extends { pickupSlotStart: string; status: string }>(
  orders: T[]
): { label: string; urgency: UrgencyInfo; orders: T[] }[] {
  // On ne garde que les commandes actives
  const activeOrders = orders.filter(o =>
    !['delivered', 'cancelled', 'no_show'].includes(o.status)
  )

  // Trier par priorité
  const sorted = sortOrdersByPickupPriority(activeOrders)

  // Grouper par tranche horaire
  const groups: Record<string, { label: string; urgency: UrgencyInfo; orders: T[] }> = {}

  for (const order of sorted) {
    const pickup = new Date(order.pickupSlotStart)
    const urgency = getPickupUrgency(order.pickupSlotStart, order.status)

    // Clé de groupement : YYYY-MM-DD-HH
    const key = pickup.toISOString().slice(0, 13)

    if (!groups[key]) {
      groups[key] = {
        label: formatPickupSlotLabel(pickup, urgency),
        urgency,
        orders: [],
      }
    }
    groups[key].orders.push(order)
  }

  return Object.values(groups).sort((a, b) => a.urgency.priority - b.urgency.priority)
}

function formatPickupSlotLabel(pickup: Date, urgency: UrgencyInfo): string {
  const now = new Date()
  const isToday = pickup.toDateString() === now.toDateString()
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  const isTomorrow = pickup.toDateString() === tomorrow.toDateString()

  const time = `${pickup.getHours().toString().padStart(2, '0')}h${pickup.getMinutes().toString().padStart(2, '0')}`

  if (isToday) return `Aujourd'hui à ${time}`
  if (isTomorrow) return `Demain à ${time}`
  return `${pickup.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à ${time}`
}

/**
 * Format l'heure d'un créneau pour affichage compact
 */
export function formatPickupTime(pickupSlotStart: string | Date): string {
  const pickup = typeof pickupSlotStart === 'string' ? new Date(pickupSlotStart) : pickupSlotStart
  return `${pickup.getHours().toString().padStart(2, '0')}h${pickup.getMinutes().toString().padStart(2, '0')}`
}
