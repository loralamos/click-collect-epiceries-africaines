'use client'

import { Order } from '@/lib/types'
import { formatPrice, formatDateTime, formatTime, getPaymentMethodLabel } from '@/lib/format'
import { jsPDF } from 'jspdf'

interface GeneratePDFOptions {
  order: Order
  storeName?: string
  storeAddress?: string
  storePhone?: string
}

/**
 * Génère un PDF de bon de préparation pour une commande
 */
export function generatePreparationPDF(options: GeneratePDFOptions): void {
  const { order, storeName, storeAddress, storePhone } = options
  const doc = new jsPDF({ unit: 'mm', format: 'a5' })
  const pageWidth = doc.internal.pageSize.getWidth() // 148mm
  const margin = 10
  let y = 10

  // ===== EN-TÊTE =====
  doc.setFillColor(198, 93, 63) // terracotta
  doc.rect(0, 0, pageWidth, 22, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('BON DE PRÉPARATION', pageWidth / 2, 10, { align: 'center' })
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Click & Collect - Épiceries Africaines Lyon', pageWidth / 2, 16, { align: 'center' })
  doc.text(order.orderNumber, pageWidth / 2, 20, { align: 'center' })

  y = 28
  doc.setTextColor(0, 0, 0)

  // ===== INFOS MAGASIN =====
  if (storeName) {
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text(storeName, margin, y)
    y += 5
  }
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  if (storeAddress) {
    doc.text(storeAddress, margin, y)
    y += 4
  }
  if (storePhone) {
    doc.text(`Tél: ${storePhone}`, margin, y)
    y += 4
  }
  y += 2

  // Ligne de séparation
  doc.setDrawColor(210, 200, 168)
  doc.setLineWidth(0.3)
  doc.line(margin, y, pageWidth - margin, y)
  y += 5

  // ===== INFOS COMMANDE =====
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('INFORMATIONS', margin, y)
  y += 5

  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text(`Client: ${order.user?.fullName ?? 'N/A'}`, margin, y)
  y += 4
  doc.text(`Date commande: ${formatDateTime(order.createdAt)}`, margin, y)
  y += 4
  doc.text(`Créneau retrait: ${formatTime(order.pickupSlotStart)} - ${formatTime(order.pickupSlotEnd)}`, margin, y)
  y += 4
  doc.text(`Paiement: ${getPaymentMethodLabel(order.paymentMethod)}`, margin, y)
  y += 4
  doc.text(`Statut: ${order.status.toUpperCase()}`, margin, y)
  y += 6

  // Ligne de séparation
  doc.line(margin, y, pageWidth - margin, y)
  y += 5

  // ===== ARTICLES =====
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('ARTICLES À PRÉPARER', margin, y)
  y += 5

  // En-tête tableau
  doc.setFontSize(7)
  doc.setFont('helvetica', 'bold')
  doc.setFillColor(247, 246, 242)
  doc.rect(margin, y - 3, pageWidth - 2 * margin, 5, 'F')
  doc.text('QTE', margin + 1, y)
  doc.text('PRODUIT', margin + 12, y)
  doc.text('PRIX', pageWidth - margin - 25, y)
  doc.text('TOTAL', pageWidth - margin - 5, y, { align: 'right' })
  y += 5

  // Articles
  doc.setFont('helvetica', 'normal')
  let totalItems = 0
  if (order.items) {
    for (const item of order.items) {
      // Case à cocher
      doc.setDrawColor(0)
      doc.setLineWidth(0.3)
      doc.rect(margin + 1, y - 3, 4, 4)
      doc.text(`${item.quantity}`, margin + 3, y, { align: 'center' })

      const name = item.product?.name ?? 'Produit supprimé'
      const lines = doc.splitTextToSize(name, pageWidth - margin - 12 - 35)
      doc.text(lines, margin + 12, y)

      doc.text(formatPrice(item.unitPriceCents), pageWidth - margin - 25, y)
      doc.text(formatPrice(item.totalCents), pageWidth - margin - 5, y, { align: 'right' })

      y += Math.max(5, lines.length * 4)
      totalItems += item.quantity

      // Séparateur léger
      doc.setDrawColor(240, 240, 240)
      doc.setLineWidth(0.1)
      doc.line(margin, y - 1, pageWidth - margin, y - 1)
    }
  }

  y += 4
  doc.setDrawColor(210, 200, 168)
  doc.setLineWidth(0.3)
  doc.line(margin, y, pageWidth - margin, y)
  y += 5

  // Total
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('TOTAL', margin, y)
  doc.text(`${totalItems} article(s)`, margin + 25, y)
  doc.text(formatPrice(order.totalCents), pageWidth - margin - 5, y, { align: 'right' })
  y += 8

  // ===== NOTES =====
  if (order.notesClient) {
    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    doc.text('Note du client:', margin, y)
    y += 4
    doc.setFont('helvetica', 'normal')
    const noteLines = doc.splitTextToSize(order.notesClient, pageWidth - 2 * margin)
    doc.text(noteLines, margin, y)
    y += noteLines.length * 4 + 4
  }

  // ===== QR CODE / CODE DE RETRAIT =====
  y = Math.max(y, 110)
  doc.setDrawColor(0)
  doc.setLineWidth(0.3)
  doc.rect(margin, y, pageWidth - 2 * margin, 20)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text('CODE DE RETRAIT À PRÉSENTER AU MAGASIN:', margin + 2, y + 5)
  doc.setFontSize(14)
  doc.text(order.qrCodeSecret.toUpperCase(), margin + 2, y + 14)
  doc.setFontSize(7)
  doc.setFont('helvetica', 'normal')
  doc.text('Client présente ce code', margin + 2, y + 18)

  // Faux QR visuel
  const qrX = pageWidth - margin - 18
  const qrY = y + 2
  const cellSize = 1.5
  doc.setFillColor(0)
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 10; j++) {
      // Pseudo-random basé sur le qrCodeSecret
      const hash = (order.qrCodeSecret.charCodeAt((i * 10 + j) % order.qrCodeSecret.length) + i + j) % 2
      if (hash === 0) {
        doc.rect(qrX + j * cellSize, qrY + i * cellSize, cellSize, cellSize, 'F')
      }
    }
  }

  // ===== PIED DE PAGE =====
  y = doc.internal.pageSize.getHeight() - 10
  doc.setFontSize(6)
  doc.setTextColor(150, 150, 150)
  doc.text(`Généré le ${formatDateTime(new Date())} - Click & Collect Lyon`, pageWidth / 2, y, { align: 'center' })

  // Sauvegarder
  doc.save(`bon-preparation-${order.orderNumber}.pdf`)
}
