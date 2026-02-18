'use client'

import { useState } from 'react'
import { useAuth, type AccountType } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { toast } from 'sonner'
import { Phone, Lock, Eye, EyeOff, Wallet, User, BarChart3, Building2 } from 'lucide-react'
import type { AppScreen } from './app-router'

interface RegisterScreenProps {
  onNavigate: (screen: AppScreen) => void
}

export function RegisterScreen({ onNavigate }: RegisterScreenProps) {
  const { register, isLoading } = useAuth()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [accountType, setAccountType] = useState<AccountType>('beneficiario')

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !phone || !password) {
      toast.error('Completa todos los campos')
      return
    }
    const success = await register(name, phone, password, accountType)
    if (success) {
      toast.success('Cuenta creada en Stellar Testnet')
      onNavigate('dashboard')
    } else {
      toast.error('Error al crear la cuenta en Stellar')
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div
        className="flex flex-1 flex-col items-center justify-center px-6 pb-8"
        style={{
          background: 'linear-gradient(180deg, #0f1d35 0%, #1a2e52 50%, #1e3a5f 100%)',
        }}
      >
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-avalo-green/20">
            <Wallet className="h-8 w-8 text-avalo-green" />
          </div>
          <h1 className="text-2xl font-bold text-white">Avalo</h1>
          <p className="text-sm text-avalo-green-light">Crea tu cuenta</p>
        </div>

        <div className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-xl">
          <form onSubmit={handleRegister} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name" className="text-sm font-medium text-card-foreground">
                Nombre completo
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Maria Lopez"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border-border bg-card pl-10 text-card-foreground"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-card-foreground">Tipo de cuenta</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAccountType('beneficiario')}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                    accountType === 'beneficiario'
                      ? 'bg-avalo-navy text-white'
                      : 'border border-border bg-card text-card-foreground'
                  }`}
                >
                  <User className="h-4 w-4" />
                  Beneficiario
                </button>
                <button
                  type="button"
                  onClick={() => setAccountType('ong')}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                    accountType === 'ong'
                      ? 'bg-avalo-navy text-white'
                      : 'border border-border bg-card text-card-foreground'
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  ONG
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="reg-phone" className="text-sm font-medium text-card-foreground">
                Telefono
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="reg-phone"
                  type="tel"
                  placeholder="+54 11 5555-1234"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl border-border bg-card pl-10 text-card-foreground"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="reg-password" className="text-sm font-medium text-card-foreground">
                Contrasena
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl border-border bg-card pl-10 pr-10 text-card-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-card-foreground"
                  aria-label={showPassword ? 'Ocultar contrasena' : 'Mostrar contrasena'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="h-12 rounded-xl bg-avalo-green text-white hover:bg-avalo-green/90"
            >
              {isLoading ? <Spinner className="text-white" /> : 'Crear cuenta'}
            </Button>

            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="text-center text-sm text-card-foreground"
            >
              {'Ya tienes cuenta? '}
              <span className="font-semibold text-avalo-green">Ingresa</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="flex items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm text-card-foreground transition-colors hover:bg-muted"
            >
              <BarChart3 className="h-4 w-4 text-avalo-green" />
              Ver auditoria publica
            </button>
          </form>
        </div>
      </div>

      <div
        className="h-2"
        style={{
          background: 'linear-gradient(90deg, #1a2e52, #2d9e6f, #1a2e52)',
        }}
      />
    </div>
  )
}
