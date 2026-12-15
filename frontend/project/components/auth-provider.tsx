'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  fetchCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  resendOtpUser,
  setStoredToken,
  verifyOtpUser,
  type RegisterResponse,
} from '@/lib/api'
import type { User, UserPreferences, UserRole } from '@/lib/types'

interface RegisterInput {
  name: string
  email: string
  password: string
  phone: string
  role: UserRole
  preferences?: UserPreferences
}

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (input: RegisterInput) => Promise<RegisterResponse>
  verifyOtp: (email: string, otp: string) => Promise<User>
  resendOtp: (email: string) => Promise<{ success: boolean; message: string }>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    const stored = getStoredToken()
    if (!stored) {
      setToken(null)
      setUser(null)
      setLoading(false)
      return
    }

    setToken(stored)
    try {
      const res = await fetchCurrentUser()
      setUser(res.user)
    } catch {
      setStoredToken(null)
      setToken(null)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const login = useCallback(async (email: string, password: string) => {
    const res = await loginUser({ email, password })
    setStoredToken(res.token)
    setToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    return registerUser(input)
  }, [])

  const verifyOtp = useCallback(async (email: string, otp: string) => {
    const res = await verifyOtpUser({ email, otp })
    setStoredToken(res.token)
    setToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const resendOtp = useCallback(async (email: string) => {
    return resendOtpUser({ email })
  }, [])

  const logout = useCallback(() => {
    setStoredToken(null)
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        verifyOtp,
        resendOtp,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
