'use client'

import type React from 'react'
import { useState, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import {
  Upload,
  File,
  X,
} from 'lucide-react'

interface ArtworkUploadSectionProps {
  referenceType: string
  referenceId: number
  onUploadSuccess?: () => void
}

interface ArtworkForm {
  name: string
  description: string
}

export function ArtworkUploadSection({
  referenceType,
  referenceId,
  onUploadSuccess,
}: ArtworkUploadSectionProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [formData, setFormData] = useState<ArtworkForm>({
    name: '',
    description: '',
  })

  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  // Upload artwork mutation
  const uploadMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch('/api/artworks', {
        method: 'POST',
        body: data,
      })
      if (!response.ok) throw new Error('Failed to upload artwork')
      return response.json()
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'Artwork uploaded successfully' })
      resetForm()
      onUploadSuccess?.()
    },
    onError: (error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    },
  })

  const resetForm = () => {
    setFormData({ name: '', description: '' })
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleFileSelect = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0]
      
      if (file.size > 10 * 1024 * 1024) {
        toast({ title: 'Error', description: 'File too large (max 10MB)', variant: 'destructive' })
        return
      }

      setSelectedFile(file)
      if (!formData.name) {
        setFormData(prev => ({ ...prev, name: file.name.split('.')[0] }))
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim() || !selectedFile) {
      toast({ title: 'Error', description: 'Please fill all required fields', variant: 'destructive' })
      return
    }

    const submitData = new FormData()
    submitData.append('name', formData.name)
    submitData.append('description', formData.description)
    submitData.append('reference_type', referenceType)
    submitData.append('reference_id', referenceId.toString())
    submitData.append('file', selectedFile)

    uploadMutation.mutate(submitData)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* File Upload */}
        <div className="space-y-2">
          <Label>File *</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-gray-400">
            {selectedFile ? (
              <div className="space-y-2">
                <File className="mx-auto h-8 w-8 text-gray-400" />
                <p className="font-medium">{selectedFile.name}</p>
                <p className="text-sm text-gray-500">{formatFileSize(selectedFile.size)}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedFile(null)}
                >
                  <X className="mr-1 h-4 w-4" />
                  Remove
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Upload className="mx-auto h-8 w-8 text-gray-400" />
                <div>
                  <button
                    type="button"
                    className="text-[#875A7B] hover:underline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose file
                  </button>
                  <p className="text-xs text-gray-500 mt-1">Max 10MB</p>
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files)}
            />
          </div>
        </div>

        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="artwork-name">Name *</Label>
          <Input
            id="artwork-name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Enter artwork name"
            required
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="artwork-description">Description</Label>
          <Textarea
            id="artwork-description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Optional description..."
            rows={3}
          />
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={uploadMutation.isPending || !formData.name.trim() || !selectedFile}
          className="bg-[#875A7B] text-white hover:bg-[#6d4862] w-full"
        >
          <Upload className="mr-2 h-4 w-4" />
          {uploadMutation.isPending ? 'Uploading...' : 'Upload Artwork'}
        </Button>
      </form>
    </div>
  )
}