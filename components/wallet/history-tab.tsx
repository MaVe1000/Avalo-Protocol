'use client'

import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { truncateAddress } from '@/lib/stellar'
import { ArrowDownLeft, ArrowUpRight, Clock } from 'lucide-react'

interface Payment {
  id: string
  type: string
  from: string
  to: string
  amount: string
  asset: string
  createdAt: string
  transactionHash: string
}

interface HistoryTabProps {
  payments: Payment[]
  userPublicKey: string
  isLoading: boolean
}

export function HistoryTab({ payments, userPublicKey, isLoading }: HistoryTabProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    )
  }

  if (payments.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-8">
        <Clock className="h-10 w-10 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Sin transacciones aun</p>
        <p className="text-xs text-muted-foreground">
          Las transacciones en Stellar Testnet apareceran aqui
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 className="text-base font-semibold text-card-foreground">Historial</h3>
        <p className="text-sm text-muted-foreground">
          {payments.length} transaccion{payments.length !== 1 ? 'es' : ''} en blockchain
        </p>
      </div>

      {payments.map((payment) => {
        const isReceived = payment.to === userPublicKey || payment.type === 'create_account'
        const formattedDate = new Date(payment.createdAt).toLocaleDateString('es-AR', {
          day: 'numeric',
          month: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })

        return (
          <div
            key={payment.id}
            className="rounded-xl border border-border p-4"
          >
            <div className="mb-2 flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full ${
                  isReceived ? 'bg-avalo-green/10' : 'bg-destructive/10'
                }`}
              >
                {isReceived ? (
                  <ArrowDownLeft className="h-3.5 w-3.5 text-avalo-green" />
                ) : (
                  <ArrowUpRight className="h-3.5 w-3.5 text-destructive" />
                )}
              </div>
              <Badge
                variant="outline"
                className="rounded-full border-avalo-green/30 bg-avalo-green/10 text-xs text-avalo-green"
              >
                {isReceived ? 'recibido' : 'enviado'}
              </Badge>
              <span className="ml-auto text-sm font-semibold text-card-foreground">
                {isReceived ? '+' : '-'}{parseFloat(payment.amount).toFixed(2)} {payment.asset}
              </span>
            </div>
            <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
              <p>TX: {truncateAddress(payment.transactionHash, 12, 6)}</p>
              <p>
                {isReceived ? 'De' : 'A'}: {truncateAddress(isReceived ? payment.from : payment.to, 8, 6)}
              </p>
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{formattedDate}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
