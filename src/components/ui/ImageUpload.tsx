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
}

export function ImageUpload({ 
  images, 
  onImagesChange, 
  maxImages = 10,
  className = '' 
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [imageValidations, setImageValidations] = useState<ImageValidation[]>([])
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
    if (dimensions.width < 500 || dimensions.height < 500) {
      errors.push('Resolución muy baja (mínimo 500x500px)')
    }

    if (dimensions.width < 1200 || dimensions.height < 1200) {
      warnings.push('Recomendado: 1200x1200px para mejor calidad')
    }

    // Validar proporción cuadrada
    const aspectRatio = dimensions.width / dimensions.height
    if (aspectRatio < 0.8 || aspectRatio > 1.25) {
      warnings.push('Recomendado: imagen cuadrada para mejor visualización')
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    }
  }

  // Obtener dimensiones de imagen
  const getImageDimensions = (file: File): Promise<{width: number, height: number}> => {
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
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        
        // Validar calidad de imagen
        console.log('📸 Validando imagen:', file.name)
        const validation = await validateImage(file)
        
        if (!validation.isValid) {
          alert(`❌ ${file.name}:\n${validation.errors.join('\n')}`)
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
          throw new Error(`Error procesando imagen ${file.name}: ${error}`)
        }
      }

      // Agregar nuevas imágenes sin exceder el límite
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
        alert(`Solo se pueden subir máximo ${maxImages} imágenes`)
      }

    } catch (error: any) {
      console.error('❌ Error completo al procesar imágenes:', error)
      console.error('❌ Stack trace:', error.stack)
      alert(`Error al procesar las imágenes: ${error.message || error}`)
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

      {/* Grid de imágenes subidas */}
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
              
              {/* Indicador de orden y calidad combinado */}
              <div className="absolute top-2 left-2">
                {imageValidations[index] ? (
                  imageValidations[index].isValid ? (
                    <div className="bg-green-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold border-2 border-white">
                      {index + 1}
                    </div>
                  ) : (
                    <div className="bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold border-2 border-white">
                      !
                    </div>
                  )
                ) : (
                  <div className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                    {index + 1}
                  </div>
                )}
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