import 'reflect-metadata'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { registerDependencies } from '@/core/shared/infrastructure/container/registry'

// Initialize DI container
registerDependencies()

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Marketplace MVP - MercadoLibre Integration',
  description: 'MVP para publicar productos en múltiples marketplaces',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          {children}
        </div>
      </body>
    </html>
  )
} 