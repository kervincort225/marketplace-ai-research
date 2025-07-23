'use client'

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import type { FrontendUser } from '@/types/frontend'

interface UserInfoProps {
  className?: string
}

export function UserInfo({ className }: UserInfoProps) {
  const { user } = useAuth()

  if (!user) return null

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Información del Usuario</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
          <UserField label="ID" value={user.id.toString()} />
          <UserField label="Nickname" value={user.nickname} />
          <UserField label="Email" value={user.email} />
          <UserField label="Nombre" value={`${user.first_name} ${user.last_name}`} />
          <UserField label="País" value={user.country_id} />
        </dl>
      </CardContent>
    </Card>
  )
}

interface UserFieldProps {
  label: string
  value: string
}

function UserField({ label, value }: UserFieldProps) {
  return (
    <div>
      <dt className="text-sm font-medium text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm text-gray-900">{value}</dd>
    </div>
  )
} 