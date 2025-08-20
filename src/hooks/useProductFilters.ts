'use client'

import { useState, useMemo } from 'react'
import type { Product } from '@/core/domain/types'
import type { UniversalFilter } from '@/components/features/products/ProductFilters'

// 🌟 HOOK UNIVERSAL - Funciona para cualquier marketplace
export function useProductFilters(products: Product[]) {
  
  // Estado inicial de filtros - valores universales
  const [filters, setFilters] = useState<UniversalFilter>({
    searchText: '',
    status: 'all',
    sortBy: 'date',
    sortOrder: 'desc'
  })

  // 🔍 LÓGICA DE FILTRADO UNIVERSAL
  const filteredProducts = useMemo(() => {
    let result = [...products]

    // 1. Filtrar por texto de búsqueda (UNIVERSAL - todos tienen título)
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase()
      result = result.filter(product => 
        product.title?.toLowerCase().includes(searchLower)
      )
    }

    // 2. Filtrar por estado (UNIVERSAL - todos tienen status)
    if (filters.status !== 'all') {
      result = result.filter(product => {
        const status = product.status?.toLowerCase()
        
        switch (filters.status) {
          case 'active':
            return status === 'active'
          case 'paused':
            return status === 'paused'
          case 'closed':
            return status === 'closed' || status === 'ended'
          default:
            return true
        }
      })
    }

    // 3. Ordenamiento (UNIVERSAL - campos básicos que todos tienen)
    result.sort((a, b) => {
      let comparison = 0

      switch (filters.sortBy) {
        case 'name':
          // Ordenar por título
          comparison = (a.title || '').localeCompare(b.title || '')
          break
          
        case 'price':
          // Ordenar por precio
          comparison = (a.price || 0) - (b.price || 0)
          break
          
        case 'stock':
          // Ordenar por cantidad disponible
          comparison = (a.available_quantity || 0) - (b.available_quantity || 0)
          break
          
        case 'date':
        default:
          // Ordenar por fecha (usar date_created si existe, sino por ID)
          const dateA = a.date_created ? new Date(a.date_created).getTime() : 0
          const dateB = b.date_created ? new Date(b.date_created).getTime() : 0
          comparison = dateA - dateB
          
          // Fallback: ordenar por ID si no hay fechas
          if (comparison === 0) {
            comparison = (a.id || '').localeCompare(b.id || '')
          }
          break
      }

      // Aplicar dirección de ordenamiento
      return filters.sortOrder === 'asc' ? comparison : -comparison
    })

    return result
  }, [products, filters])

  // 📊 MÉTRICAS UNIVERSALES
  const metrics = useMemo(() => {
    const totalProducts = products.length
    const filteredCount = filteredProducts.length
    
    // Contar por estados
    const activeCount = products.filter(p => p.status?.toLowerCase() === 'active').length
    const pausedCount = products.filter(p => p.status?.toLowerCase() === 'paused').length
    const closedCount = products.filter(p => 
      p.status?.toLowerCase() === 'closed' || p.status?.toLowerCase() === 'ended'
    ).length

    // Calcular valor total del inventario
    const totalValue = products.reduce((sum, product) => {
      const price = product.price || 0
      const quantity = product.available_quantity || 0
      return sum + (price * quantity)
    }, 0)

    // Calcular precio promedio
    const averagePrice = totalProducts > 0 
      ? products.reduce((sum, p) => sum + (p.price || 0), 0) / totalProducts 
      : 0

    // Productos con stock bajo (< 5 unidades)
    const lowStockCount = products.filter(p => (p.available_quantity || 0) < 5).length

    return {
      totalProducts,
      filteredCount,
      activeCount,
      pausedCount,
      closedCount,
      totalValue,
      averagePrice,
      lowStockCount
    }
  }, [products, filteredProducts])

  // 🎯 FUNCIONES DE CONTROL
  const updateFilters = (newFilters: UniversalFilter) => {
    setFilters(newFilters)
  }

  const resetFilters = () => {
    setFilters({
      searchText: '',
      status: 'all',
      sortBy: 'date',
      sortOrder: 'desc'
    })
  }

  const hasActiveFilters = () => {
    return filters.searchText !== '' || 
           filters.status !== 'all' || 
           filters.sortBy !== 'date' || 
           filters.sortOrder !== 'desc'
  }

  return {
    // Estado
    filters,
    filteredProducts,
    metrics,
    
    // Acciones
    updateFilters,
    resetFilters,
    hasActiveFilters: hasActiveFilters()
  }
}