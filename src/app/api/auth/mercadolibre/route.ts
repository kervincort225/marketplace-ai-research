import { NextRequest } from 'next/server'
import { AuthController } from '@/app/adapter/in/api/AuthController'

export async function GET(request: NextRequest) {
  return AuthController.generateAuthUrl(request)
} 