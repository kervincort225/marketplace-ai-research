// Auth types for frontend
export interface FrontendUser {
  id: number
  nickname: string
  email: string
  first_name: string
  last_name: string
  country_id: string
}

export interface AuthStatus {
  isAuthenticated: boolean
  user: FrontendUser | null
  isLoading: boolean
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}

export interface AuthStatusResponse {
  isAuthenticated: boolean
  user?: FrontendUser
}

// Stats types
export interface DashboardStats {
  productsPublished: number
  totalSales: number
  connectedMarketplaces: {
    mercadolibre: boolean
    falabella: boolean
    ripley: boolean
    shopify: boolean
    woocommerce: boolean
  }
}

// Navigation types
export interface NavItem {
  label: string
  href: string
  icon?: any
  isActive?: boolean
}

// Error types
export interface AppError {
  code: string
  message: string
  details?: string
} 