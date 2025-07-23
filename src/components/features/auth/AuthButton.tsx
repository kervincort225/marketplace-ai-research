'use client'

import { Button } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'

interface AuthButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function AuthButton({ variant = 'primary', size = 'md', className }: AuthButtonProps) {
  const { isAuthenticated, isLoading, login, logout } = useAuth()

  if (isLoading) {
    return (
      <Button variant={variant} size={size} className={className} isLoading>
        Verificando...
      </Button>
    )
  }

  if (isAuthenticated) {
    return (
      <Button
        variant="outline"
        size={size}
        className={className}
        onClick={logout}
      >
        Cerrar Sesión
      </Button>
    )
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={login}
    >
      Conectar MercadoLibre
    </Button>
  )
} 