import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

interface QuickStartGuideProps {
  className?: string
}

export function QuickStartGuide({ className }: QuickStartGuideProps) {
  const steps = [
    {
      number: 1,
      title: "Conecta tu cuenta de MercadoLibre",
      description: "Autoriza la aplicación para acceder a tu cuenta"
    },
    {
      number: 2,
      title: "Crea tu primer producto",
      description: "Completa la información del producto y súbelo a MercadoLibre"
    },
    {
      number: 3,
      title: "Gestiona tus ventas",
      description: "Monitorea el rendimiento y gestiona tu inventario"
    }
  ]

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Guía de Inicio Rápido</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {steps.map((step) => (
            <StepItem key={step.number} {...step} />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

interface StepItemProps {
  number: number
  title: string
  description: string
}

function StepItem({ number, title, description }: StepItemProps) {
  return (
    <div className="flex items-start">
      <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
        {number}
      </div>
      <div className="ml-4">
        <h4 className="font-semibold text-gray-900">{title}</h4>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  )
} 