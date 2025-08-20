import 'reflect-metadata'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { registerDependencies } from '@/core/shared/infrastructure/container/registry'
import Navbar from '@/components/layout/Navbar'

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
      <body className={`${inter.className} antialiased bg-white dark:bg-slate-950`}>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
          <Navbar />
          <main className="pt-6">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}