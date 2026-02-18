'use client'

import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { QrCode } from 'lucide-react'
import type { UserAccount } from '@/lib/auth-context'

interface QrTabProps {
  user: UserAccount
}

const CATEGORIES = ['Alimentos', 'Salud', 'Educacion']

export function QrTab({ user }: QrTabProps) {
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [showQr, setShowQr] = useState(false)

  const qrData = JSON.stringify({
    type: 'avalo_payment',
    to: user.publicKey,
    amount: amount || '0',
    category: category.toLowerCase(),
  })

  const handleGenerate = () => {
    setShowQr(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-base font-semibold text-card-foreground">Generar codigo QR</h3>
        <p className="text-sm text-muted-foreground">Genera un QR para recibir pagos</p>
      </div>

      {showQr ? (
        <div className="flex flex-col items-center gap-4">
          <div className="rounded-2xl border border-border bg-white p-6">
            <QRCodeSVG
              value={qrData}
              size={200}
              bgColor="#FFFFFF"
              fgColor="#1a2e52"
              level="H"
            />
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {amount ? `Monto: $${parseFloat(amount).toFixed(2)}` : 'Sin monto especificado'}
            {' - '}
            {category}
          </p>
          <Button
            onClick={() => setShowQr(false)}
            variant="outline"
            className="rounded-xl"
          >
            Generar otro
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <Label htmlFor="qr-amount" className="text-sm font-medium text-card-foreground">
              Monto (opcional)
            </Label>
            <Input
              id="qr-amount"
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
            <Label htmlFor="qr-category" className="text-sm font-medium text-card-foreground">
              Categoria
            </Label>
            <select
              id="qr-category"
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
            onClick={handleGenerate}
            className="h-12 rounded-xl bg-avalo-green text-white hover:bg-avalo-green/90"
          >
            <QrCode className="mr-2 h-4 w-4" />
            Generar QR
          </Button>
        </>
      )}
    </div>
  )
}
