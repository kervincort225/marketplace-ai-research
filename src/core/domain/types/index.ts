// Authentication Types
export interface AuthToken {
  access_token: string
  token_type: string
  expires_in: number
  scope: string
  user_id?: number
  refresh_token: string
}

// User Types
export interface User {
  id: number
  nickname: string
  email: string
  first_name: string
  last_name: string
  user_type: string
  country_id: string
  address?: {
    city: string
    state: string
    zip_code: string
  }
}

// Product Types
export interface Product {
  id?: string
  title: string
  category_id: string
  price: number
  currency_id: string
  available_quantity: number
  condition: 'new' | 'used' | 'not_specified'
  listing_type_id: string
  description?: string
  pictures?: Array<{
    source: string
  }>
  attributes?: Array<{
    id: string
    value_name?: string
    value_id?: string
  }>
  shipping?: {
    mode: string
    local_pick_up: boolean
    free_shipping: boolean
  }
  status?: string
  sku?: string
  brand?: string
  marketplace?: 'mercadolibre' | 'shopify'
  permalink?: string
  thumbnail?: string
}

// Category Types
export interface Category {
  id: string
  name: string
  picture?: string
  permalink?: string
  total_items_in_this_category?: number
  path_from_root?: Array<{
    id: string
    name: string
  }>
  children_categories?: Array<{
    id: string
    name: string
    total_items_in_this_category: number
  }>
}

// Order Types
export interface Order {
  id: string
  status: string
  buyer: {
    id: number
    nickname: string
  }
  items: Array<{
    id: string
    title: string
    quantity: number
    price: number
  }>
  total_amount: number
  currency_id: string
  date_created: string
  date_closed?: string
}

// DTO Types for API
export interface CreateProductDTO {
  title: string
  category_id: string
  price: number
  currency_id: string
  available_quantity: number
  condition: 'new' | 'used' | 'not_specified'
  listing_type_id: string
  description?: string
  pictures?: string[]
  brand?: string
  model?: string
  width?: number // cm
  height?: number // cm
  depth?: number // cm
}

export interface UpdateProductDTO {
  title?: string
  price?: number
  available_quantity?: number
  description?: string
}

// Configuration Types
export interface MarketplaceConfig {
  client_id: string
  client_secret: string
  redirect_uri: string
  api_base_url: string
  auth_url: string
  scopes: string[]
} 