'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { ClientApp } from '@/components/client/client-app'
import { MerchantApp } from '@/components/merchant/merchant-app'
import { AdminApp } from '@/components/admin/admin-app'
import { ToastContainer } from '@/components/shared/toast-container'

export default function Home() {
  const role = useAppStore((s) => s.role)
  const merchantStoreId = useAppStore((s) => s.merchantStoreId)
  const setMerchantStore = useAppStore((s) => s.setMerchantStore)

  // Auto-sélection du premier magasin si on est commerçant sans store
  useEffect(() => {
    if (role === 'merchant' && !merchantStoreId) {
      fetch('/api/stores')
        .then(r => r.json())
        .then(data => {
          if (data.stores?.length) {
            setMerchantStore(data.stores[0].id)
          }
        })
        .catch(() => {})
    }
  }, [role, merchantStoreId, setMerchantStore])

  return (
    <>
      {role === 'client' && <ClientApp />}
      {role === 'merchant' && <MerchantApp />}
      {role === 'admin' && <AdminApp />}
      <ToastContainer />
    </>
  )
}
