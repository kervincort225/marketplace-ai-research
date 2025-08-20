'use client'

import { useState } from 'react'

// 🌟 INTERFAZ UNIVERSAL - Funciona para cualquier marketplace
export interface UniversalFilter {
  searchText: string
  status: 'all' | 'active' | 'paused' | 'closed'
  sortBy: 'name' | 'price' | 'date' | 'stock'
  sortOrder: 'asc' | 'desc'
}

interface ProductFiltersProps {
  filters: UniversalFilter
  onFiltersChange: (filters: UniversalFilter) => void
  totalProducts: number
  filteredCount: number
  compact?: boolean
}

export function ProductFilters({ 
  filters, 
  onFiltersChange, 
  totalProducts, 
  filteredCount,
  compact = false
}: ProductFiltersProps) {
  
  const handleSearchChange = (searchText: string) => {
    onFiltersChange({ ...filters, searchText })
  }

  const handleStatusChange = (status: UniversalFilter['status']) => {
    onFiltersChange({ ...filters, status })
  }

  const handleSortChange = (sortBy: UniversalFilter['sortBy']) => {
    onFiltersChange({ ...filters, sortBy })
  }

  const handleSortOrderChange = () => {
    const newOrder = filters.sortOrder === 'asc' ? 'desc' : 'asc'
    onFiltersChange({ ...filters, sortOrder: newOrder })
  }

  const resetFilters = () => {
    onFiltersChange({
      searchText: '',
      status: 'all',
      sortBy: 'date',
      sortOrder: 'desc'
    })
  }

  const hasActiveFilters = filters.searchText || filters.status !== 'all' || 
                          filters.sortBy !== 'date' || filters.sortOrder !== 'desc'

  if (compact) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Búsqueda compacta */}
          <div className="flex-1 min-w-64">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar productos..."
                value={filters.searchText}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white/90"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Filtros en línea */}
          <select
            value={filters.status}
            onChange={(e) => handleStatusChange(e.target.value as UniversalFilter['status'])}
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white/90"
          >
            <option value="all">Todos</option>
            <option value="active">Activos</option>
            <option value="paused">Pausados</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) => handleSortChange(e.target.value as UniversalFilter['sortBy'])}
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white/90"
          >
            <option value="date">Fecha</option>
            <option value="name">Nombre</option>
            <option value="price">Precio</option>
            <option value="stock">Stock</option>
          </select>

          <button
            onClick={handleSortOrderChange}
            className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500 bg-white/90"
          >
            {filters.sortOrder === 'asc' ? '↑' : '↓'}
          </button>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      {/* Header con contador */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <h3 className="text-lg font-semibold text-gray-900">
            🔍 Filtros
          </h3>
          <span className="text-sm text-gray-500">
            {filteredCount} de {totalProducts} productos
          </span>
        </div>
        
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            🔄 Limpiar filtros
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 🔍 Búsqueda por texto - UNIVERSAL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Buscar producto
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar por nombre..."
              value={filters.searchText}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* 📊 Estado del producto - UNIVERSAL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estado
          </label>
          <select
            value={filters.status}
            onChange={(e) => handleStatusChange(e.target.value as UniversalFilter['status'])}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">🌟 Todos los estados</option>
            <option value="active">✅ Activos</option>
            <option value="paused">⏸️ Pausados</option>
            <option value="closed">🔒 Cerrados</option>
          </select>
        </div>

        {/* 📈 Ordenar por - UNIVERSAL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Ordenar por
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) => handleSortChange(e.target.value as UniversalFilter['sortBy'])}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="date">📅 Fecha creación</option>
            <option value="name">🔤 Nombre</option>
            <option value="price">💰 Precio</option>
            <option value="stock">📦 Stock</option>
          </select>
        </div>

        {/* 🔄 Dirección ordenamiento - UNIVERSAL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dirección
          </label>
          <button
            onClick={handleSortOrderChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center justify-center space-x-2"
          >
            {filters.sortOrder === 'asc' ? (
              <>
                <span>📈 Ascendente</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              </>
            ) : (
              <>
                <span>📉 Descendente</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Indicadores de filtros activos */}
      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            {filters.searchText && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                🔍 "{filters.searchText}"
                <button
                  onClick={() => handleSearchChange('')}
                  className="ml-1 text-blue-600 hover:text-blue-700"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters.status !== 'all' && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-green-100 text-green-800">
                📊 {filters.status === 'active' ? 'Activos' : filters.status === 'paused' ? 'Pausados' : 'Cerrados'}
                <button
                  onClick={() => handleStatusChange('all')}
                  className="ml-1 text-green-600 hover:text-green-700"
                >
                  ×
                </button>
              </span>
            )}
            
            {(filters.sortBy !== 'date' || filters.sortOrder !== 'desc') && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                📈 {filters.sortBy} {filters.sortOrder === 'asc' ? '↑' : '↓'}
                <button
                  onClick={() => onFiltersChange({ ...filters, sortBy: 'date', sortOrder: 'desc' })}
                  className="ml-1 text-purple-600 hover:text-purple-700"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}