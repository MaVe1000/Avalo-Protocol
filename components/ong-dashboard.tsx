'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/lib/auth-context'
import { getAccountBalance, getPaymentOperations, truncateAddress } from '@/lib/stellar'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  LogOut,
  DollarSign,
  Users,
  TrendingUp,
  BarChart3,
  Clock,
  CheckCircle2,
} from 'lucide-react'
import type { AppScreen } from './app-router'

interface OngDashboardProps {
  onNavigate: (screen: AppScreen) => void
}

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

export function OngDashboard({ onNavigate }: OngDashboardProps) {
  const { user, logout } = useAuth()
  const [balance, setBalance] = useState<{ xlm: string; usd: string } | null>(null)
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = useCallback(async () => {
    if (!user) return
    setIsLoading(true)
    try {
      const [bal, pay] = await Promise.all([
        getAccountBalance(user.publicKey),
        getPaymentOperations(user.publicKey, 20),
      ])
      if (bal) setBalance(bal)
      setPayments(pay)
    } catch (error) {
      console.error('[ONG] Fetch error:', error)
    } finally {
      setIsLoading(false)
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

  const totalDistributed = payments
    .filter((p) => p.from === user.publicKey)
    .reduce((sum, p) => sum + parseFloat(p.amount), 0)

  const uniqueRecipients = new Set(
    payments.filter((p) => p.from === user.publicKey).map((p) => p.to)
  ).size

  const efficiency = payments.length > 0 ? ((payments.filter(p => p.type === 'payment').length / payments.length) * 100) : 0

  const stats = [
    {
      label: 'Fondos disponibles',
      value: isLoading ? '...' : `$${balance?.usd || '0.00'}`,
      sublabel: balance ? `${parseFloat(balance.xlm).toFixed(2)} XLM` : '',
      icon: DollarSign,
      color: 'bg-avalo-green/10 text-avalo-green',
    },
    {
      label: 'Total distribuido',
      value: `$${(totalDistributed * 0.10).toFixed(2)}`,
      sublabel: `${totalDistributed.toFixed(2)} XLM`,
      icon: TrendingUp,
      color: 'bg-avalo-navy/10 text-avalo-navy',
    },
    {
      label: 'Beneficiarios',
      value: uniqueRecipients.toString(),
      sublabel: 'destinatarios unicos',
      icon: Users,
      color: 'bg-avalo-green/10 text-avalo-green',
    },
    {
      label: 'Eficiencia',
      value: `${efficiency.toFixed(0)}%`,
      sublabel: 'operaciones exitosas',
      icon: BarChart3,
      color: 'bg-avalo-navy/10 text-avalo-navy',
    },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <div
        className="px-5 pb-5 pt-4"
        style={{
          background: 'linear-gradient(135deg, #0f1d35 0%, #1a2e52 50%, #1e3a5f 100%)',
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-white/60">Panel ONG</p>
            <h1 className="text-lg font-bold text-white">{user.name}</h1>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Cerrar sesion"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-5 py-4">
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-card p-4 shadow-sm"
            >
              <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              {isLoading ? (
                <Skeleton className="mt-1 h-7 w-20" />
              ) : (
                <>
                  <p className="text-lg font-bold text-card-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.sublabel}</p>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="flex-1 px-5 pb-4">
        <div className="rounded-2xl bg-card p-5 shadow-sm">
          <h2 className="mb-1 text-base font-semibold text-card-foreground">
            Actividad reciente
          </h2>
          <p className="mb-4 text-xs text-muted-foreground">
            {payments.length} operaciones en blockchain
          </p>

          {isLoading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8">
              <Clock className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Sin actividad aun</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {payments.slice(0, 8).map((payment) => {
                const isSent = payment.from === user.publicKey
                const formattedDate = new Date(payment.createdAt).toLocaleDateString('es-AR', {
                  day: 'numeric',
                  month: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })

                return (
                  <div
                    key={payment.id}
                    className="flex items-center gap-3 rounded-xl border border-border p-3"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-avalo-green/10">
                      <CheckCircle2 className="h-4 w-4 text-avalo-green" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-card-foreground">
                        {isSent ? 'Enviado' : 'Recibido'}{' '}
                        <span className="font-bold">{parseFloat(payment.amount).toFixed(2)} XLM</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {isSent ? 'A' : 'De'}: {truncateAddress(isSent ? payment.to : payment.from)}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant="outline"
                        className="mb-1 rounded-full border-avalo-green/30 bg-avalo-green/10 text-xs text-avalo-green"
                      >
                        ok
                      </Badge>
                      <p className="text-xs text-muted-foreground">{formattedDate}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* View audit link */}
      <div className="px-5 pb-4">
        <button
          onClick={() => onNavigate('audit')}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card py-3 text-sm font-medium text-card-foreground shadow-sm transition-colors hover:bg-muted"
        >
          <BarChart3 className="h-4 w-4 text-avalo-green" />
          Ver auditoria publica
        </button>
      </div>
    </div>
  )
}
