'use client'

import React, { useState, useRef } from 'react'
import { Button } from './Button'
import { Alert, AlertDescription } from './Alert'

interface ImageValidation {
  isValid: boolean
  errors: string[]
  warnings: string[]
}

interface ImageUploadProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  maxImages?: number
  className?: string
  showMLRequirements?: boolean
}

export function ImageUpload({
  images,
  onImagesChange,
  maxImages = 10,
  className = '',
  showMLRequirements = true
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [imageValidations, setImageValidations] = useState<ImageValidation[]>([])
  const [globalError, setGlobalError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Validar calidad de imagen según requisitos de MercadoLibre
  const validateImage = async (file: File): Promise<ImageValidation> => {
    const errors: string[] = []
    const warnings: string[] = []

    // Validar tamaño de archivo
    if (file.size > 5 * 1024 * 1024) {
      errors.push('Archivo muy grande (máximo 5MB)')
    }

    // Validar tipo
    if (!file.type.startsWith('image/')) {
      errors.push('Debe ser una imagen')
    }

    // Validar dimensiones
    const dimensions = await getImageDimensions(file)
    // 🔴 REGLA 1: Estándar TÉCNICO Universal (Bloqueante para TODOS)
    // Resolución mínima absoluta: 500x500px (Exigencia de ML, recomendación de web moderna)
    if (dimensions.width < 500 || dimensions.height < 500) {
      errors.push('🔴 Calidad insuficiente. Mínimo requerido: 500x500px (Estándar universal)')
    }

    // 🟡 REGLA 2: Estándar DE CALIDAD ML (Advertencia)
    // Recomendación para evitar pausados: 1200px
    if (dimensions.width < 1200 || dimensions.height < 1200) {
      warnings.push('🟡 Calidad media. Para MercadoLibre se recomienda 1200x1200px')
    }

    // 🟡 REGLA 3: Proporción ML (Advertencia)
    // MercadoLibre exige formato cuadrado o casi cuadrado para no cortar la foto
    const aspectRatio = dimensions.width / dimensions.height
    if (aspectRatio < 0.9 || aspectRatio > 1.1) {
      warnings.push('🟡 Formato no cuadrado. Podría cortarse en MercadoLibre')
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    }
  }

  // Obtener dimensiones de imagen
  const getImageDimensions = (file: File): Promise<{ width: number, height: number }> => {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        resolve({ width: img.width, height: img.height })
      }
      img.src = URL.createObjectURL(file)
    })
  }

  // Reset uploading state on mount
  React.useEffect(() => {
    setUploading(false)
  }, [])

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files) return

    setUploading(true)
    const newImages: string[] = []
    const newValidations: ImageValidation[] = []

    try {
      // Limpiar errores previos
      setGlobalError(null)

      for (let i = 0; i < files.length; i++) {
        const file = files[i]

        // Validar calidad de imagen
        console.log('📸 Validando imagen:', file.name)
        const validation = await validateImage(file)

        if (!validation.isValid) {
          // Guardar error para mostrar en la UI en lugar de alert
          setGlobalError(`❌ ${file.name}: ${validation.errors[0]}`)
          console.warn(`Imagen inválida: ${file.name}`, validation.errors)
          continue
        }

        // Mostrar advertencias si las hay
        if (validation.warnings.length > 0) {
          console.warn(`⚠️ ${file.name}:`, validation.warnings.join(', '))
        }

        // Convertir a base64 para preview local
        console.log('📸 Agregando imagen para preview:', file.name)
        try {
          const base64 = await fileToBase64(file)
          newImages.push(base64)
          newValidations.push(validation)
          console.log('✅ Imagen convertida a base64 exitosamente')
        } catch (error) {
          console.error('❌ Error convirtiendo imagen a base64:', error)
          setGlobalError(`Error al procesar: ${file.name}`)
        }
      }

      // Agregar nuevas imágenes sin exceder el límite
      if (newImages.length > 0) {
        const totalImages = [...images, ...newImages]
        const limitedImages = totalImages.slice(0, maxImages)

        // Actualizar validaciones
        const totalValidations = [...imageValidations, ...newValidations]
        const limitedValidations = totalValidations.slice(0, maxImages)
        setImageValidations(limitedValidations)

        console.log('📸 Imágenes actualizadas:', limitedImages.length, 'imágenes')
        console.log('📸 Primera imagen (preview):', limitedImages[0]?.substring(0, 50) + '...')

        onImagesChange(limitedImages)

        if (totalImages.length > maxImages) {
          setGlobalError(`⚠️ Solo se pueden subir máximo ${maxImages} imágenes. Algunas se ignoraron.`)
        }
      }

    } catch (error: any) {
      console.error('❌ Error completo al procesar imágenes:', error)
      setGlobalError(`Error al procesar las imágenes: ${error.message || error}`)
    } finally {
      setUploading(false)
      // Limpiar input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    onImagesChange(newImages)
  }

  const moveImage = (fromIndex: number, toIndex: number) => {
    const newImages = [...images]
    const [removed] = newImages.splice(fromIndex, 1)
    newImages.splice(toIndex, 0, removed)
    onImagesChange(newImages)
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Input de archivos visible estilizado como botón */}
      <div className="relative">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          onClick={() => console.log('🖱️ Click detectado en input!')}
          disabled={uploading || images.length >= maxImages}
          className="w-full h-12 opacity-0 absolute inset-0 cursor-pointer z-10"
        />

        <div
          className={`
            w-full h-12 border-2 border-dashed rounded-lg
            flex items-center justify-center text-sm font-medium
            transition-colors duration-200
            ${uploading || images.length >= maxImages
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'
              : 'bg-white text-gray-600 hover:border-blue-400 hover:text-blue-600 cursor-pointer border-gray-300'
            }
          `}
          onClick={() => console.log('🎯 Click detectado en DIV!')}
        >
          {uploading ? (
            '⏳ Subiendo imágenes...'
          ) : images.length >= maxImages ? (
            `Máximo ${maxImages} imágenes`
          ) : (
            `📸 Seleccionar imágenes (${images.length}/${maxImages})`
          )}
        </div>

        <p className="text-sm text-gray-500 mt-2">
          Formatos: JPG, PNG. Máximo 5MB por imagen.
        </p>
      </div>

      {/* Notas informativas de MercadoLibre */}
      {showMLRequirements && (
        <Alert className="bg-blue-50 border-blue-200">
          <AlertDescription className="text-sm text-blue-800">
            <div className="space-y-2">
              <div className="font-semibold">📋 Requisitos de MercadoLibre para evitar productos pausados:</div>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>✅ <strong>Resolución:</strong> Mínimo 500x500px, recomendado 1200x1200px</li>
                <li>✅ <strong>Fondo:</strong> Preferiblemente blanco o neutro</li>
                <li>✅ <strong>Producto:</strong> Debe ocupar ~95% de la imagen</li>
                <li>✅ <strong>Calidad:</strong> Sin logos, marcas de agua o texto superpuesto</li>
                <li>✅ <strong>Formato:</strong> Imagen cuadrada o rectangular (1:1 ideal)</li>
              </ul>
              <div className="text-xs mt-2 font-medium text-blue-900">
                💡 Tip: Imágenes con fondo blanco y producto centrado tienen mejor aceptación en ML
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Grid de imágenes subidas */}
      {globalError && (
        <Alert className="bg-red-50 border-red-200 animate-in fade-in slide-in-from-top-2">
          <AlertDescription className="text-sm text-red-800 flex items-center gap-2">
            <svg className="w-4 h-4 text-red-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              {globalError.includes('Mínimo requerido') ? (
                <>
                  <span className="font-semibold block mb-1">Imagen demasiado pequeña</span>
                  Usa una imagen de al menos 500x500px para asegurar la calidad en todos los marketplaces.
                </>
              ) : (
                globalError
              )}
            </div>
            <button
              type="button"
              onClick={() => setGlobalError(null)}
              className="ml-auto text-red-400 hover:text-red-900"
            >
              ×
            </button>
          </AlertDescription>
        </Alert>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((image, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={image}
                  alt={`Imagen ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Semáforo de Calidad Visual */}
              <div className="absolute top-2 left-2 z-10">
                {imageValidations[index] ? (
                  !imageValidations[index].isValid ? (
                    // 🔴 ESTADO INVÁLIDO (Nunca debería verse porque bloqueamos, pero por seguridad)
                    <div className="bg-red-500 text-white rounded-full p-1 shadow-md border-2 border-white" title={imageValidations[index].errors.join('\n')}>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </div>
                  ) : imageValidations[index].warnings.length > 0 ? (
                    // 🟡 ESTADO ADVERTENCIA (Shopify OK, MeLi Riesgo)
                    <div className="group/tooltip relative">
                      <div className="bg-yellow-400 text-yellow-900 rounded-full p-1 shadow-md border-2 border-white cursor-help">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                      </div>
                      {/* Tooltip personalizado */}
                      <div className="absolute left-0 top-8 w-48 bg-gray-900 text-white text-xs rounded p-2 opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-50">
                        {imageValidations[index].warnings.map((w, i) => <div key={i} className="mb-1">{w}</div>)}
                      </div>
                    </div>
                  ) : (
                    // 🟢 ESTADO PERFECTO (Compatible con todo)
                    <div className="group/tooltip relative">
                      <div className="bg-green-500 text-white rounded-full p-1 shadow-md border-2 border-white">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      </div>
                      <div className="absolute left-0 top-8 w-40 bg-gray-900 text-white text-xs rounded p-2 opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-50">
                        🟢 Compatible con todos los marketplaces
                      </div>
                    </div>
                  )
                ) : null}
              </div>

              {/* Controles de imagen */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                >
                  ×
                </button>
              </div>

              {/* Botones de reordenar */}
              <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => moveImage(index, index - 1)}
                    className="bg-gray-700 text-white rounded px-2 py-1 text-xs hover:bg-gray-800"
                  >
                    ←
                  </button>
                )}
                {index < images.length - 1 && (
                  <button
                    type="button"
                    onClick={() => moveImage(index, index + 1)}
                    className="bg-gray-700 text-white rounded px-2 py-1 text-xs hover:bg-gray-800"
                  >
                    →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mostrar advertencias de calidad */}
      {imageValidations.some(validation => validation.warnings.length > 0) && (
        <Alert className="bg-yellow-50 border-yellow-200">
          <AlertDescription className="text-sm text-yellow-800">
            <div className="font-semibold mb-2">⚠️ Advertencias de calidad de imágenes:</div>
            <ul className="space-y-1">
              {imageValidations.map((validation, index) =>
                validation.warnings.length > 0 && (
                  <li key={index} className="text-xs">
                    <strong>Imagen {index + 1}:</strong> {validation.warnings.join(', ')}
                  </li>
                )
              )}
            </ul>
            <div className="text-xs mt-2 font-medium">
              💡 Estas imágenes funcionarán, pero podrían tener mejor calidad para MercadoLibre
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

// Función para subir imagen a MercadoLibre
async function uploadImageToML(file: File): Promise<string> {
  // Obtener token de sesión
  const sessionData = JSON.parse(sessionStorage.getItem('ml_session') || '{}')
  if (!sessionData.access_token) {
    throw new Error('No hay sesión activa')
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('accessToken', sessionData.access_token)

  const response = await fetch('/api/images/upload', {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Error al subir imagen')
  }

  const result = await response.json()
  return result.imageUrl
}

// Función helper para convertir archivo a base64
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = error => reject(error)
  })
}