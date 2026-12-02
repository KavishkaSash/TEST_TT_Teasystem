'use client'

import type React from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
} from '@/components/ui/card'
import { LoadingSpinner } from './LoadingSpinner'
import { useToast } from '@/hooks/use-toast'
import {
  Calendar,
  Trash2,
  Download,
  Eye,
  File,
  FileImage,
} from 'lucide-react'
import { formatDate } from './utils/orderBookHelpers'

interface ArtworkListSectionProps {
  referenceType: string
  referenceId: number
  refreshKey?: number // To trigger refresh from parent
}

interface Artwork {
  id: number
  name: string
  description: string
  file_name: string
  file_size: number
  file_url: string
  upload_date: string
}

export function ArtworkListSection({
  referenceType,
  referenceId,
  refreshKey,
}: ArtworkListSectionProps) {
  const { toast } = useToast()

  // Fetch artworks
  const {
    data: artworks = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['artworks', referenceType, referenceId, refreshKey],
    queryFn: async () => {
      const response = await fetch(`/api/artworks?reference_type=${referenceType}&reference_id=${referenceId}`)
      if (!response.ok) throw new Error('Failed to fetch artworks')
      const result = await response.json()
      return result.data || []
    },
  })

  // Delete artwork mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/artworks/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Failed to delete artwork')
      return response.json()
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'Artwork deleted successfully' })
      refetch()
    },
    onError: (error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    },
  })

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this artwork?')) {
      deleteMutation.mutate(id)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size="md" text="Loading files..." />
      </div>
    )
  }

  if (artworks.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <FileImage className="mx-auto h-12 w-12 text-gray-400 mb-2" />
          <p className="text-gray-500">No files uploaded yet.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center space-x-2">
        <FileImage className="h-5 w-5 text-blue-600" />
        <h4 className="text-md font-semibold">Uploaded Files</h4>
        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
          {artworks.length} files
        </Badge>
      </div>

      {/* Files List */}
      <div className="space-y-3">
        {artworks.map((artwork: Artwork) => (
          <Card key={artwork.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <File className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="font-medium">{artwork.name}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{artwork.file_name}</span>
                      <span>{formatFileSize(artwork.file_size)}</span>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(artwork.upload_date)}</span>
                      </div>
                    </div>
                    {artwork.description && (
                      <p className="text-sm text-gray-600 mt-1">{artwork.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(artwork.file_url, '_blank')}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const link = document.createElement('a')
                      link.href = artwork.file_url
                      link.download = artwork.file_name
                      link.click()
                    }}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(artwork.id)}
                    className="text-red-600 hover:text-red-700"
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}