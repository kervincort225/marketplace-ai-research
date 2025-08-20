"use client"

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AuthButton } from '@/components/features/auth/AuthButton'

function ThemeToggle() {
  const [mounted, setMounted] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('theme')
    const isDark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
    setDark(isDark)
    document.documentElement.classList.toggle('dark', isDark)
  }, [])

  const toggle = () => {
    const next = !dark
    setDark(next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', next)
  }

  if (!mounted) return null

  return (
    <button onClick={toggle} aria-label="Toggle theme" className="rounded-xl px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors">
      {dark ? '🌙' : '☀️'}
    </button>
  )
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-white/60 bg-white/80 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link href="/" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500" />
            <span className="font-semibold text-slate-900 dark:text-slate-100">Marketplace MVP</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-4 ml-6">
            <Link href="/products" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">Productos</Link>
            <Link href="/dashboard" className="text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">Dashboard</Link>
          </nav>
        </div>
        <div className="flex items-center space-x-3">
          <ThemeToggle />
          <AuthButton variant="outline" size="sm" />
        </div>
      </div>
    </header>
  )
}

export default Navbar
