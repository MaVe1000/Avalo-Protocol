'use client'

import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { truncateAddress } from '@/lib/stellar'
import { ArrowLeft, CheckCircle2, Clock, Globe } from 'lucide-react'
import type { AppScreen } from './app-router'

interface AuditTransaction {
  hash: string
  source_account: string
  fee_charged: string
  created_at: string
  successful: boolean
  memo_type: string
  memo?: string
  operation_count: number
}

interface PublicAuditProps {
  onNavigate: (screen: AppScreen) => void
}

export function PublicAudit({ onNavigate }: PublicAuditProps) {
  const [transactions, setTransactions] = useState<AuditTransaction[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchRecentTransactions() {
      try {
        // Fetch recent testnet transactions to show public ledger activity
        const response = await fetch(
          'https://horizon-testnet.stellar.org/transactions?order=desc&limit=15'
        )
        if (!response.ok) throw new Error('Failed to fetch')
        const data = await response.json()
        setTransactions(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          data._embedded.records.map((tx: any) => ({
            hash: tx.hash,
            source_account: tx.source_account,
            fee_charged: tx.fee_charged,
            created_at: tx.created_at,
            successful: tx.successful,
            memo_type: tx.memo_type,
            memo: tx.memo,
            operation_count: tx.operation_count,
          }))
        )
      } catch (error) {
        console.error('[Audit] Fetch error:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecentTransactions()
  }, [])

  const getCategoryFromMemo = (memo?: string): string => {
    if (!memo) return 'general'
    const lower = memo.toLowerCase()
    if (lower.includes('alimento') || lower.includes('food')) return 'alimentos'
    if (lower.includes('salud') || lower.includes('health')) return 'salud'
    if (lower.includes('educa')) return 'educacion'
    return 'general'
  }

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
            <h1 className="text-lg font-bold text-white">Auditoria Publica</h1>
            <p className="text-xs text-white/60">Transparencia total de transacciones</p>
          </div>
          <button
            onClick={() => onNavigate('login')}
            className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-white/80 transition-colors hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-5 py-4">
        <div className="rounded-2xl bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-5 w-5 text-avalo-green" />
            <div>
              <h2 className="text-base font-semibold text-card-foreground">
                Todas las transacciones
              </h2>
              <p className="text-xs text-muted-foreground">
                {isLoading
                  ? 'Cargando...'
                  : `${transactions.length} transacciones registradas en blockchain`}
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {transactions.map((tx) => {
                const category = getCategoryFromMemo(tx.memo)
                const formattedDate = new Date(tx.created_at).toLocaleDateString('es-AR', {
                  day: 'numeric',
                  month: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })

                return (
                  <div
                    key={tx.hash}
                    className="rounded-xl border border-border p-4"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-avalo-green/10">
                        <CheckCircle2 className="h-3.5 w-3.5 text-avalo-green" />
                      </div>
                      <Badge
                        variant="outline"
                        className={`rounded-full text-xs ${
                          tx.successful
                            ? 'border-avalo-green/30 bg-avalo-green text-white'
                            : 'border-destructive/30 bg-destructive/10 text-destructive'
                        }`}
                      >
                        {tx.successful ? 'completed' : 'failed'}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="rounded-full border-border bg-muted text-xs text-card-foreground"
                      >
                        {category}
                      </Badge>
                      <span className="ml-auto text-sm font-bold text-card-foreground">
                        ${((parseInt(tx.fee_charged) / 10000000) * 1000).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                      <p>TX: {truncateAddress(tx.hash, 16, 6)}</p>
                      <p>De: {truncateAddress(tx.source_account, 10, 6)}</p>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{formattedDate}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom gradient */}
      <div
        className="h-2"
        style={{
          background: 'linear-gradient(90deg, #1a2e52, #2d9e6f, #1a2e52)',
        }}
      />
    </div>
  )
}
