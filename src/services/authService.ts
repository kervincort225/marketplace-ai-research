import { apiClient } from './api'
import type { AuthStatusResponse, FrontendUser } from '@/types/frontend'

export const authService = {
  /**
   * Verifica el estado de autenticación del usuario
   */
  async getAuthStatus(): Promise<AuthStatusResponse> {
    try {
      // Verificar sessionStorage primero
      const sessionData = sessionStorage.getItem('ml_session')
      if (sessionData) {
        const session = JSON.parse(sessionData)
        
        // Verificar si la sesión no ha expirado
        if (session.expires_at && Date.now() < session.expires_at) {
          return {
            isAuthenticated: true,
            user: session.user
          }
        } else {
          // Sesión expirada, limpiarla
          sessionStorage.removeItem('ml_session')
        }
      }
      
      return { isAuthenticated: false }
    } catch (error) {
      console.error('Error verificando auth status:', error)
      return { isAuthenticated: false }
    }
  },

  /**
   * Redirige a la página de autenticación de MercadoLibre
   */
  redirectToMercadoLibreAuth(): void {
    window.location.href = '/api/auth/mercadolibre'
  },

  /**
   * Cierra la sesión del usuario
   */
  async logout(): Promise<{ success: boolean }> {
    try {
      // Limpiar sessionStorage
      sessionStorage.removeItem('ml_session')
      
      // También llamar al endpoint del servidor para limpiar cookies (por si acaso)
      await apiClient.post('/api/auth/logout')
      
      return { success: true }
    } catch (error) {
      console.error('Error during logout:', error)
      // Aún así, limpiar sessionStorage
      sessionStorage.removeItem('ml_session')
      return { success: true }
    }
  },

  /**
   * Obtiene información del usuario actual
   */
  async getCurrentUser(): Promise<FrontendUser | null> {
    const status = await this.getAuthStatus()
    return status.user || null
  }
} 