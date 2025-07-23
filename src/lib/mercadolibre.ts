import axios from 'axios'

// Configuración de la API de MercadoLibre
export const ML_CONFIG = {
  CLIENT_ID: process.env.MERCADOLIBRE_CLIENT_ID || '',
  CLIENT_SECRET: process.env.MERCADOLIBRE_CLIENT_SECRET || '',
  REDIRECT_URI: process.env.MERCADOLIBRE_REDIRECT_URI || 'http://localhost:3000/api/auth/callback',
  API_BASE_URL: process.env.MERCADOLIBRE_API_BASE_URL || 'https://api.mercadolibre.com',
  AUTH_URL: 'https://auth.mercadolibre.cl/authorization',
  SCOPES: [
    'read',
    'write', 
    'offline_access',
    'urn:ml:mktp:comunication:/read-write',
    'urn:ml:mktp:publish-sync:/read-write',
    'urn:ml:mktp:ads:/read-write',
    'urn:ml:mktp:invoices:/read-write',
    'urn:ml:mktp:offers:/read-write',
    'urn:ml:mktp:orders-shipments:/read-write'
  ]
}

// Tipos para MercadoLibre
export interface MLUser {
  id: number
  nickname: string
  email: string
  first_name: string
  last_name: string
  user_type: string
  country_id: string
  address: {
    city: string
    state: string
    zip_code: string
  }
}

export interface MLTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
  scope: string
  user_id: number
  refresh_token: string
}

export interface MLItem {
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
    value_name: string
  }>
  shipping?: {
    mode: string
    local_pick_up: boolean
    free_shipping: boolean
  }
}

export interface MLCategory {
  id: string
  name: string
  picture: string
  permalink: string
  total_items_in_this_category: number
  path_from_root: Array<{
    id: string
    name: string
  }>
  children_categories: Array<{
    id: string
    name: string
    total_items_in_this_category: number
  }>
}

// Cliente de axios para MercadoLibre
export const mlApi = axios.create({
  baseURL: ML_CONFIG.API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Funciones para OAuth
export const generateAuthUrl = (state?: string): string => {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: ML_CONFIG.CLIENT_ID,
    redirect_uri: ML_CONFIG.REDIRECT_URI,
    scope: ML_CONFIG.SCOPES.join(','),
  })
  
  return `${ML_CONFIG.AUTH_URL}?${params.toString()}`
}

export const exchangeCodeForToken = async (code: string): Promise<MLTokenResponse> => {
  const response = await mlApi.post('/oauth/token', {
    grant_type: 'authorization_code',
    client_id: ML_CONFIG.CLIENT_ID,
    client_secret: ML_CONFIG.CLIENT_SECRET,
    code,
    redirect_uri: ML_CONFIG.REDIRECT_URI,
  })
  
  return response.data
}

export const refreshToken = async (refreshToken: string): Promise<MLTokenResponse> => {
  const response = await mlApi.post('/oauth/token', {
    grant_type: 'refresh_token',
    client_id: ML_CONFIG.CLIENT_ID,
    client_secret: ML_CONFIG.CLIENT_SECRET,
    refresh_token: refreshToken,
  })
  
  return response.data
}

// Funciones de la API
export const getUserInfo = async (accessToken: string): Promise<MLUser> => {
  const response = await mlApi.get('/users/me', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  })
  
  return response.data
}

export const getCategories = async (siteId: string = 'MLC'): Promise<MLCategory[]> => {
  const response = await mlApi.get(`/sites/${siteId}/categories`)
  return response.data
}

export const getCategoryDetails = async (categoryId: string): Promise<MLCategory> => {
  const response = await mlApi.get(`/categories/${categoryId}`)
  return response.data
}

export const getCategoryAttributes = async (categoryId: string): Promise<any[]> => {
  const response = await mlApi.get(`/categories/${categoryId}/attributes`)
  return response.data
}

export const createItem = async (item: MLItem, accessToken: string): Promise<any> => {
  const response = await mlApi.post('/items', item, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  })
  
  return response.data
}

export const updateItem = async (itemId: string, item: Partial<MLItem>, accessToken: string): Promise<any> => {
  const response = await mlApi.put(`/items/${itemId}`, item, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  })
  
  return response.data
}

export const getUserItems = async (userId: number, accessToken: string): Promise<any> => {
  const response = await mlApi.get(`/users/${userId}/items/search`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  })
  
  return response.data
}

export const getItem = async (itemId: string): Promise<any> => {
  const response = await mlApi.get(`/items/${itemId}`)
  return response.data
}

export const uploadPicture = async (file: File, accessToken: string): Promise<any> => {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await mlApi.post('/pictures/items/upload', formData, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'multipart/form-data',
    },
  })
  
  return response.data
}

// Utilidades
export const getSiteFromCountry = (countryId: string): string => {
  const siteMap: { [key: string]: string } = {
    'AR': 'MLA',
    'MX': 'MLM',
    'CO': 'MCO',
    'CL': 'MLC',
    'UY': 'MLU',
    'PE': 'MPE',
    'VE': 'MLV',
    'CR': 'MCR',
    'EC': 'MEC',
    'PA': 'MPA',
    'BO': 'MBO',
    'PY': 'MPY',
    'BR': 'MLB',
  }
  
  return siteMap[countryId] || 'MLC'
}

export const formatPrice = (price: number, currencyId: string): string => {
  const currencyMap: { [key: string]: string } = {
    'ARS': '$',
    'USD': 'US$',
    'MXN': '$',
    'COP': '$',
    'CLP': '$',
    'UYU': '$',
    'PEN': 'S/',
    'VEF': 'Bs.',
    'CRC': '₡',
    'BOB': 'Bs.',
    'PYG': '₲',
    'BRL': 'R$',
  }
  
  const symbol = currencyMap[currencyId] || '$'
  return `${symbol}${price.toLocaleString()}`
} 