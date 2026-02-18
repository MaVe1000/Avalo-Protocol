'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/lib/auth-context'
import { getAccountBalance, getPaymentOperations } from '@/lib/stellar'
import { Badge } from '@/components/ui/badge'
import { Wallet, LogOut, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { PayTab } from '@/components/wallet/pay-tab'
import { QrTab } from '@/components/wallet/qr-tab'
import { HistoryTab } from '@/components/wallet/history-tab'
import type { AppScreen } from './app-router'

interface WalletDashboardProps {
  onNavigate: (screen: AppScreen) => void
}

type WalletTab = 'pagar' | 'qr' | 'historial'

interface PaymentRecord {
  id: string
  type: string
  from: string
  to: string
  amount: string
  asset: string
  createdAt: string
  transactionHash: string
}

export function WalletDashboard({ onNavigate }: WalletDashboardProps) {
  const { user, logout } = useAuth()
  const [showPubKey, setShowPubKey] = useState(false)
  const [activeTab, setActiveTab] = useState<WalletTab>('pagar')
  const [balance, setBalance] = useState<{ xlm: string; usd: string } | null>(null)
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [isLoadingBalance, setIsLoadingBalance] = useState(true)

  const fetchData = useCallback(async () => {
    if (!user) return
    setIsLoadingBalance(true)
    try {
      const [bal, pay] = await Promise.all([
        getAccountBalance(user.publicKey),
        getPaymentOperations(user.publicKey, 20),
      ])
      if (bal) setBalance(bal)
      setPayments(pay)
    } catch (error) {
      console.error('[Wallet] Fetch error:', error)
    } finally {
      setIsLoadingBalance(false)
    }
  }, [user])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (!user) return null

  const handleLogout = () => {
    logout()
    onNavigate('login')
  }

  const expiryDate = new Date(user.creditExpiry).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  })

  const tabs: { key: WalletTab; label: string }[] = [
    { key: 'pagar', label: 'Pagar' },
    { key: 'qr', label: 'QR' },
    { key: 'historial', label: 'Historial' },
  ]

  const handlePaymentSuccess = () => {
    toast.success('Pago enviado correctamente')
    fetchData()
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <div
        className="relative px-5 pb-6 pt-4"
        style={{
          background: 'linear-gradient(135deg, #0f1d35 0%, #1a2e52 50%, #1e3a5f 100%)',
        }}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-white/70">Bienvenido</h2>
            <p className="mt-1 text-lg font-semibold text-white">{user.name}</p>
            <div className="mt-0.5 text-xs text-white/70">
              <div className="flex items-center gap-2">
                <span>Clave pública:</span>
                {!showPubKey && <span className="font-mono">••••••••••••••••••••••••</span>}
                <button
                  onClick={() => setShowPubKey((v) => !v)}
                  className="rounded p-1 text-white/70 hover:bg-white/10"
                  aria-label={showPubKey ? 'Ocultar clave pública' : 'Mostrar clave pública'}
                >
                  {showPubKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {showPubKey && (
                <div className="mt-2 break-words text-xs font-mono bg-white/5 rounded px-2 py-1">
                  {user.publicKey}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Cerrar sesion"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>

        {/* Balance Card */}
        <div className="rounded-2xl bg-avalo-green p-5 text-white shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-white/80">Balance disponible</p>
              <p className="mt-1 text-4xl font-bold">
                {isLoadingBalance ? '...' : `$${balance?.usd || '0.00'}`}
              </p>
              {balance && (
                <p className="mt-0.5 text-xs text-white/70">{parseFloat(balance.xlm).toFixed(2)} XLM</p>
              )}
            </div>
            <div className="rounded-xl bg-white/20 p-2">
              <Wallet className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-4 flex gap-6">
            <div>
              <p className="text-xs text-white/70">Creditos asignados</p>
              <p className="text-sm font-semibold">${user.creditAmount.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-white/70">Vence el</p>
              <p className="text-sm font-semibold">{expiryDate}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="px-5 py-5">
        <div className="rounded-2xl bg-card p-5 shadow-sm">
          <h3 className="mb-3 text-base font-semibold text-card-foreground">Categorias permitidas</h3>
          <div className="flex flex-wrap gap-2">
            {user.categories.map((cat) => (
              <Badge
                key={cat}
                variant="outline"
                className="rounded-full border-avalo-green/30 bg-avalo-green/10 px-3 py-1 text-sm text-avalo-green"
              >
                {cat}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-5">
        <div className="flex rounded-xl bg-muted p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-card text-card-foreground shadow-sm'
                  : 'text-muted-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 px-5 py-4">
        <div className="rounded-2xl bg-card p-5 shadow-sm">
          {activeTab === 'pagar' && (
            <PayTab user={user} onSuccess={handlePaymentSuccess} />
          )}
          {activeTab === 'qr' && <QrTab user={user} />}
          {activeTab === 'historial' && (
            <HistoryTab
              payments={payments}
              userPublicKey={user.publicKey}
              isLoading={isLoadingBalance}
            />
          )}
        </div>
      </div>
    </div>
  )
}
