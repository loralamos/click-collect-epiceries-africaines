/**
 * Helpers de formatage (prix, dates, etc.)
 */

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100)
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function timeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000)
  if (seconds < 60) return 'à l\'instant'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `il y a ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `il y a ${hours} h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `il y a ${days} j`
  return formatDate(d)
}

export function getOrderStatusLabel(status: string): { label: string; color: string } {
  const map: Record<string, { label: string; color: string }> = {
    pending: { label: 'En attente', color: 'bg-orange-100 text-orange-800 border-orange-300' },
    accepted: { label: 'Acceptée', color: 'bg-blue-100 text-blue-800 border-blue-300' },
    preparing: { label: 'En préparation', color: 'bg-purple-100 text-purple-800 border-purple-300' },
    ready: { label: 'Prête', color: 'bg-green-100 text-green-800 border-green-300' },
    delivered: { label: 'Récupérée', color: 'bg-gray-100 text-gray-800 border-gray-300' },
    cancelled: { label: 'Annulée', color: 'bg-red-100 text-red-800 border-red-300' },
    no_show: { label: 'Non récupérée', color: 'bg-red-100 text-red-800 border-red-300' },
  }
  return map[status] ?? { label: status, color: 'bg-gray-100 text-gray-800' }
}

export function getPaymentStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: 'En attente',
    requires_capture: 'À capturer',
    captured: 'Capturé',
    refunded: 'Remboursé',
    failed: 'Échec',
  }
  return map[status] ?? status
}

export function getPaymentMethodLabel(method: string): string {
  const map: Record<string, string> = {
    stripe: 'Carte bancaire',
    apple_pay: 'Apple Pay',
    google_pay: 'Google Pay',
    on_place: 'Sur place',
  }
  return map[method] ?? method
}
