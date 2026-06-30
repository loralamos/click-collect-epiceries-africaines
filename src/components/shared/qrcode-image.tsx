'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

interface QRCodeImageProps {
  value: string
  size?: number
  className?: string
}

/**
 * Génère une image QR code à partir d'une valeur string
 */
export function QRCodeImage({ value, size = 200, className }: QRCodeImageProps) {
  const [dataUrl, setDataUrl] = useState<string>('')

  useEffect(() => {
    QRCode.toDataURL(value, {
      width: size,
      margin: 1,
      color: {
        dark: '#1F1C17',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then(setDataUrl)
      .catch(console.error)
  }, [value, size])

  if (!dataUrl) {
    return (
      <div
        className={`bg-muted animate-pulse rounded-lg ${className ?? ''}`}
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <img
      src={dataUrl}
      alt="QR code"
      width={size}
      height={size}
      className={`rounded-lg ${className ?? ''}`}
    />
  )
}
