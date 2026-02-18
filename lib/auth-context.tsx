'use client'

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { generateKeypair, fundAccountWithFriendbot } from './stellar'

export type AccountType = 'beneficiario' | 'ong'

export interface UserAccount {
  name: string
  phone: string
  accountType: AccountType
  publicKey: string
  secretKey: string
  createdAt: string
  categories: string[]
  creditAmount: number
  creditExpiry: string
}

interface AuthContextType {
  user: UserAccount | null
  isLoading: boolean
  login: (phone: string, password: string) => Promise<boolean>
  register: (name: string, phone: string, password: string, accountType: AccountType) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Restore session from sessionStorage on mount
    try {
      const stored = sessionStorage.getItem('avalo_session')
      if (stored) {
        setUser(JSON.parse(stored))
      }
    } catch {
      // ignore
    }
    setIsLoading(false)
  }, [])

  const persistUser = (u: UserAccount) => {
    sessionStorage.setItem('avalo_session', JSON.stringify(u))
    setUser(u)
  }

  const register = useCallback(async (name: string, phone: string, _password: string, accountType: AccountType): Promise<boolean> => {
    setIsLoading(true)
    try {
      // Generate Stellar keypair
      const { publicKey, secretKey } = await generateKeypair()

      // Fund on testnet
      const funded = await fundAccountWithFriendbot(publicKey)
      if (!funded) {
        setIsLoading(false)
        return false
      }

      const expiryDate = new Date()
      expiryDate.setMonth(expiryDate.getMonth() + 3)

      const newUser: UserAccount = {
        name,
        phone,
        accountType,
        publicKey,
        secretKey,
        createdAt: new Date().toISOString(),
        categories: ['alimentos', 'salud', 'educacion'],
        creditAmount: 100.00,
        creditExpiry: expiryDate.toISOString(),
      }

      persistUser(newUser)
      return true
    } catch (error) {
      console.error('[Auth] Register error:', error)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (phone: string, _password: string): Promise<boolean> => {
    setIsLoading(true)
    try {
      // Check if there's a stored account matching the phone
      const stored = sessionStorage.getItem('avalo_session')
      if (stored) {
        const parsed = JSON.parse(stored) as UserAccount
        if (parsed.phone === phone) {
          setUser(parsed)
          setIsLoading(false)
          return true
        }
      }

      // For demo: create a new testnet account on login if none exists
      const { publicKey, secretKey } = await generateKeypair()
      const funded = await fundAccountWithFriendbot(publicKey)
      if (!funded) {
        setIsLoading(false)
        return false
      }

      const expiryDate = new Date()
      expiryDate.setMonth(expiryDate.getMonth() + 3)

      const demoUser: UserAccount = {
        name: 'Usuario Demo',
        phone,
        accountType: 'beneficiario',
        publicKey,
        secretKey,
        createdAt: new Date().toISOString(),
        categories: ['alimentos', 'salud', 'educacion'],
        creditAmount: 100.00,
        creditExpiry: expiryDate.toISOString(),
      }
      persistUser(demoUser)
      return true
    } catch (error) {
      console.error('[Auth] Login error:', error)
      return false
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem('avalo_session')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
