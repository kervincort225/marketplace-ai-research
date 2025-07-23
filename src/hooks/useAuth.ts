'use client'

import { useState, useEffect } from 'react'
import { authService } from '@/services/authService'
import type { AuthStatus, FrontendUser } from '@/types/frontend'

export function useAuth(): AuthStatus & {
  login: () => void
  logout: () => Promise<void>
  refetch: () => Promise<void>
} {
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    isAuthenticated: false,
    user: null,
    isLoading: true
  })

  const checkAuthStatus = async () => {
    setAuthStatus(prev => ({ ...prev, isLoading: true }))
    
    try {
      const result = await authService.getAuthStatus()
      setAuthStatus({
        isAuthenticated: result.isAuthenticated,
        user: result.user || null,
        isLoading: false
      })
    } catch (error) {
      console.error('Error checking auth status:', error)
      setAuthStatus({
        isAuthenticated: false,
        user: null,
        isLoading: false
      })
    }
  }

  const login = () => {
    authService.redirectToMercadoLibreAuth()
  }

  const logout = async () => {
    try {
      await authService.logout()
      // Actualizar estado local inmediatamente
      setAuthStatus({
        isAuthenticated: false,
        user: null,
        isLoading: false
      })
    } catch (error) {
      console.error('Error during logout:', error)
      // Aún así, limpiar el estado local en caso de error
      setAuthStatus({
        isAuthenticated: false,
        user: null,
        isLoading: false
      })
    }
  }

  const refetch = async () => {
    await checkAuthStatus()
  }

  useEffect(() => {
    checkAuthStatus()
  }, [])

  return {
    ...authStatus,
    login,
    logout,
    refetch
  }
} 