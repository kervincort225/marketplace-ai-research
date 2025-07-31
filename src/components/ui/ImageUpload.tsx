'use client'

import { useState, useRef } from 'react'
import { Button } from './Button'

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
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files) return

    setUploading(true)
    const newImages: string[] = []

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        
        // Validar tipo de archivo
        if (!file.type.startsWith('image/')) {
          alert(`El archivo ${file.name} no es una imagen válida`)
          continue
        }

        // Validar tamaño (máximo 5MB)
        if (file.size > 5 * 1024 * 1024) {
          alert(`El archivo ${file.name} es muy grande (máximo 5MB)`)
          continue
        }

        // Subir imagen a MercadoLibre
        const imageUrl = await uploadImageToML(file)
        newImages.push(imageUrl)
      }

      // Agregar nuevas imágenes sin exceder el límite
      const totalImages = [...images, ...newImages]
      const limitedImages = totalImages.slice(0, maxImages)
      
      onImagesChange(limitedImages)
      
      if (totalImages.length > maxImages) {
        alert(`Solo se pueden subir máximo ${maxImages} imágenes`)
      }

    } catch (error) {
      console.error('Error al procesar imágenes:', error)
      alert('Error al procesar las imágenes')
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
      {/* Botón para seleccionar archivos */}
      <div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || images.length >= maxImages}
          className="w-full"
        >
          {uploading ? (
            '⏳ Subiendo imágenes...'
          ) : images.length >= maxImages ? (
            `Máximo ${maxImages} imágenes`
          ) : (
            `📸 Seleccionar imágenes (${images.length}/${maxImages})`
          )}
        </Button>
        
        <p className="text-sm text-gray-500 mt-1">
          Formatos: JPG, PNG. Máximo 5MB por imagen.
        </p>
      </div>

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
              
              {/* Indicador de orden */}
              <div className="absolute top-2 left-2 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                {index + 1}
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