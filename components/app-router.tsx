'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { LoginScreen } from '@/components/login-screen'
import { RegisterScreen } from '@/components/register-screen'
import { WalletDashboard } from '@/components/wallet-dashboard'
import { PublicAudit } from '@/components/public-audit'
import { OngDashboard } from '@/components/ong-dashboard'
import { Spinner } from '@/components/ui/spinner'

export type AppScreen = 'login' | 'register' | 'dashboard' | 'audit' | 'ong'

export function AppRouter() {
  const { user, isLoading } = useAuth()
  const [screen, setScreen] = useState<AppScreen>('login')

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="text-avalo-green" />
      </div>
    )
  }

  // If logged in and on login/register, route to appropriate dashboard
  if (user && (screen === 'login' || screen === 'register')) {
    if (user.accountType === 'ong') {
      return <OngDashboard onNavigate={setScreen} />
    }
    return <WalletDashboard onNavigate={setScreen} />
  }

  switch (screen) {
    case 'login':
      return <LoginScreen onNavigate={setScreen} />
    case 'register':
      return <RegisterScreen onNavigate={setScreen} />
    case 'dashboard':
      return user ? <WalletDashboard onNavigate={setScreen} /> : <LoginScreen onNavigate={setScreen} />
    case 'ong':
      return user ? <OngDashboard onNavigate={setScreen} /> : <LoginScreen onNavigate={setScreen} />
    case 'audit':
      return <PublicAudit onNavigate={setScreen} />
    default:
      return <LoginScreen onNavigate={setScreen} />
  }
}
