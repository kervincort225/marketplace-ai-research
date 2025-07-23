import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('🔔 Webhook recibido de Mercado Libre:', {
      topic: body.topic,
      resource: body.resource,
      user_id: body.user_id,
      application_id: body.application_id,
      attempts: body.attempts,
      sent: body.sent,
      received: body.received
    })
    
    // Procesar según el tipo de notificación
    switch (body.topic) {
      case 'orders':
        console.log('📦 Nueva orden recibida:', body.resource)
        // TODO: Procesar orden
        break
        
      case 'items':
        console.log('🛍️ Cambio en producto:', body.resource)
        // TODO: Procesar cambio en producto
        break
        
      case 'messages':
        console.log('💬 Nuevo mensaje:', body.resource)
        // TODO: Procesar mensaje
        break
        
      case 'questions':
        console.log('❓ Nueva pregunta:', body.resource)
        // TODO: Procesar pregunta
        break
        
      default:
        console.log('❓ Notificación desconocida:', body.topic)
    }
    
    // Responder con 200 para confirmar recepción
    return NextResponse.json({ 
      status: 'received',
      timestamp: new Date().toISOString(),
      topic: body.topic 
    })
    
  } catch (error) {
    console.error('❌ Error procesando webhook:', error)
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({ 
    status: 'notifications endpoint ready',
    timestamp: new Date().toISOString()
  })
} 