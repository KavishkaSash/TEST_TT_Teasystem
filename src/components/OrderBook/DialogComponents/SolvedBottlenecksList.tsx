'use client';

import type React from 'react';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Calendar,
  Building,
  FileImage,
  Download,
  Clock,
} from 'lucide-react';
import { formatDate } from '../utils/orderBookHelpers';
import type { Bottleneck } from '../BottleneckDialog';

interface SolvedBottlenecksListProps {
  bottlenecks: Bottleneck[];
  referenceInfo: any;
}

export function SolvedBottlenecksList({
  bottlenecks,
  referenceInfo,
}: SolvedBottlenecksListProps) {
  const [downloadingArtwork, setDownloadingArtwork] = useState<number | null>(null);
  const { toast } = useToast();

  const handleArtworkDownload = async (artworkId: number, fileName?: string) => {
    try {
      setDownloadingArtwork(artworkId);
      
      const response = await fetch(`/api/download/artworks/${artworkId}`, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error(`Download failed: HTTP ${response.status} ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const contentDisposition = response.headers.get('content-disposition');
      let downloadFileName = fileName || `artwork_${artworkId}`;
      
      if (contentDisposition) {
        const fileNameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (fileNameMatch) {
          downloadFileName = fileNameMatch[1].replace(/['"]/g, '');
        }
      }
      
      link.download = downloadFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: 'Success',
        description: 'Artwork downloaded successfully',
      });
    } catch (error) {
      toast({
        title: 'Download Error',
        description: error instanceof Error ? error.message : 'Failed to download artwork',
        variant: 'destructive',
      });
    } finally {
      setDownloadingArtwork(null);
    }
  };

  const getDepartmentIcon = (department: string) => {
    switch (department) {
      case 'Finance Department':
        return '💰';
      case 'IT Department':
        return '💻';
      case 'Tea Room':
        return '🍃';
      case 'Stores':
        return '📦';
      case 'Director Board':
        return '👔';
      default:
        return '🏢';
    }
  };

  return (
    <div className="space-y-3">
      {bottlenecks.map((bottleneck: Bottleneck) => (
        <Card key={bottleneck.id} className="border-l-4 border-l-green-500 opacity-75">
          <CardContent className="p-4">
            <div className="mb-3 flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <Building className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium text-green-700 line-through">
                    {getDepartmentIcon(bottleneck.name)} {bottleneck.name}
                  </span>
                </div>
                <Badge variant="outline" className="border-green-200 bg-green-50 text-xs text-green-700">
                  {referenceInfo.label}
                </Badge>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDate(bottleneck.create_date)}</span>
                </div>
             {bottleneck.category_id !== undefined && [2, 3, 4].includes(bottleneck.category_id) && bottleneck.artwork_id && (
  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
    <FileImage className="mr-1 h-3 w-3" />
    {bottleneck.category_id === 2 && "Artwork"}
    {bottleneck.category_id === 3 && "Packing instructions"}
    {bottleneck.category_id === 4 && "Flavoring instructions"}
  </Badge>
)}
              </div>
              <div className="flex items-center space-x-2">
                {bottleneck.artwork_id && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleArtworkDownload(bottleneck.artwork_id!, bottleneck.artwork_file_name)}
                    disabled={downloadingArtwork === bottleneck.artwork_id}
                    title="Download artwork"
                    className="text-green-600 hover:text-green-700 border-green-200 hover:bg-green-50"
                  >
                    {downloadingArtwork === bottleneck.artwork_id ? (
                      <Clock className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                  </Button>
                )}
                {bottleneck.artwork_file_url && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(bottleneck.artwork_file_url, '_blank')}
                    title="View artwork"
                    className="text-green-600 hover:text-green-700"
                  >
                    <FileImage className="h-4 w-4" />
                  </Button>
                )}
                <Badge className="bg-green-100 text-xs text-green-800">
                  Solved
                </Badge>
                <Badge variant="outline" className="text-xs">
                  #{bottleneck.id}
                </Badge>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-600 line-through">
              {bottleneck.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
