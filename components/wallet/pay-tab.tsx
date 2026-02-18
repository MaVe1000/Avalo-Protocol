'use client'

import { useState } from 'react'
import { sendPayment } from '@/lib/stellar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { toast } from 'sonner'
import { Send } from 'lucide-react'
import type { UserAccount } from '@/lib/auth-context'

interface PayTabProps {
  user: UserAccount
  onSuccess: () => void
}

const CATEGORIES = ['Alimentos', 'Salud', 'Educacion']

export function PayTab({ user, onSuccess }: PayTabProps) {
  const [destination, setDestination] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [isSending, setIsSending] = useState(false)

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!destination || !amount) {
      toast.error('Completa todos los campos')
      return
    }

    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error('Ingresa un monto valido')
      return
    }

    if (!destination.startsWith('G') || destination.length !== 56) {
      toast.error('Direccion Stellar invalida')
      return
    }

    setIsSending(true)
    try {
      const result = await sendPayment(
        user.secretKey,
        destination,
        numAmount.toFixed(7),
        category.toLowerCase()
      )

      if (result.success) {
        toast.success(`Pago de ${numAmount.toFixed(2)} XLM enviado`)
        setDestination('')
        setAmount('')
        onSuccess()
      } else {
        toast.error(result.error || 'Error al enviar el pago')
      }
    } catch {
      toast.error('Error de conexion')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <form onSubmit={handleSend} className="flex flex-col gap-4">
      <div>
        <h3 className="text-base font-semibold text-card-foreground">Enviar pago</h3>
        <p className="text-sm text-muted-foreground">Realiza un pago a otro usuario</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="dest" className="text-sm font-medium text-card-foreground">
          Direccion del destinatario
        </Label>
        <Input
          id="dest"
          type="text"
          placeholder="GXXXXXXXXXXXXXXX..."
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="rounded-xl border-border bg-card text-card-foreground"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="amount" className="text-sm font-medium text-card-foreground">
          Monto
        </Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="rounded-xl border-border bg-card text-card-foreground"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="category" className="text-sm font-medium text-card-foreground">
          Categoria
        </Label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-card-foreground"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <Button
        type="submit"
        disabled={isSending}
        className="h-12 rounded-xl bg-avalo-green text-white hover:bg-avalo-green/90"
      >
        {isSending ? (
          <Spinner className="text-white" />
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Enviar pago
          </>
        )}
      </Button>
    </form>
  )
}
