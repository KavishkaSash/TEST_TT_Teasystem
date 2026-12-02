'use client';

import type React from 'react';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '../LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import {
  Edit,
  Trash2,
  Calendar,
  User,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  Package,
  Building,
  Factory,
  Box,
  FileImage,
  Download,
  Eye,
} from 'lucide-react';
import { formatDate } from '../utils/orderBookHelpers';
import type { Bottleneck } from '../BottleneckDialog';

interface ActiveBottlenecksListProps {
  bottlenecks: Bottleneck[];
  loading: boolean;
  error: any;
  onEdit: (bottleneck: Bottleneck) => void;
  onRefetch: () => void;
  referenceInfo: any;
}

export function ActiveBottlenecksList({
  bottlenecks,
  loading,
  error,
  onEdit,
  onRefetch,
  referenceInfo,
}: ActiveBottlenecksListProps) {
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

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/bottlenecks/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Bottleneck deleted successfully',
      });
      onRefetch();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const resolveMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/bottlenecks/${id}/resolve`, {
        method: 'POST',
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Bottleneck resolved successfully',
      });
      onRefetch();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this bottleneck?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleResolve = (id: number) => {
    resolveMutation.mutate(id);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'closed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-red-100 text-red-800 border-red-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle className="h-4 w-4" />;
      case 'in_progress':
        return <Clock className="h-4 w-4" />;
      default:
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case '3':
        return 'bg-red-100 text-red-800 border-red-200';
      case '2':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case '1':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case '3':
        return 'Critical';
      case '2':
        return 'High';
      case '1':
        return 'Normal';
      default:
        return 'Low';
    }
  };

  const renderBottleneckDetails = (bottleneck: Bottleneck) => {
    const details = [];
    if (bottleneck.pre_shipment_name) {
      details.push(
        <div key="shipment" className="flex items-center space-x-1">
          <Package className="h-3 w-3" />
          <span>Shipment: {bottleneck.pre_shipment_name}</span>
        </div>,
      );
    }
    if (bottleneck.mrp_production_name) {
      details.push(
        <div key="mo" className="flex items-center space-x-1">
          <Factory className="h-3 w-3" />
          <span>MO: {bottleneck.mrp_production_name}</span>
        </div>,
      );
    }
    if (bottleneck.component_product_name) {
      details.push(
        <div key="component" className="flex items-center space-x-1">
          <Box className="h-3 w-3" />
          <span>Component: {bottleneck.component_product_name}</span>
        </div>,
      );
    }
    // if (bottleneck.component_quantity_shortage && bottleneck.component_quantity_shortage > 0) {
    //   details.push(
    //     <div key="shortage" className="flex items-center space-x-1 text-red-600">
    //       <AlertTriangle className="h-3 w-3" />
    //       <span>Shortage: {bottleneck.component_quantity_shortage} {bottleneck.component_uom_name}</span>
    //     </div>,
    //   );
    // }
    if (bottleneck.responsible_user_name) {
      details.push(
        <div key="user" className="flex items-center space-x-1">
          <User className="h-3 w-3" />
          <span>{bottleneck.responsible_user_name}</span>
        </div>,
      );
    }
    if (bottleneck.estimated_delay_hours > 0) {
      details.push(
        <div key="delay" className="flex items-center space-x-1">
          <Target className="h-3 w-3" />
          <span>Est. Delay: {bottleneck.estimated_delay_hours}h</span>
        </div>,
      );
    }
    // if (bottleneck.artwork_id) {
    //   details.push(
    //     <div key="artwork" className="flex items-center space-x-1 text-blue-600">
    //       <FileImage className="h-3 w-3" />
    //       <span>Artwork ID: {bottleneck.artwork_id}</span>
    //       {bottleneck.artwork_file_name && (
    //         <span className="text-xs text-gray-500">({bottleneck.artwork_file_name})</span>
    //       )}
    //     </div>,
    //   );
    // }
    return details;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size="md" text="Loading bottlenecks..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 text-center">
        <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-red-500" />
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          Failed to load bottlenecks
        </h3>
        <p className="mb-4 text-gray-600">{error.message}</p>
        <Button onClick={onRefetch}>Try Again</Button>
      </div>
    );
  }

  if (bottlenecks.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="mb-2 text-gray-400">
            <CheckCircle className="mx-auto h-12 w-12" />
          </div>
          <p className="text-gray-500">No active bottlenecks found.</p>
          <p className="mt-1 text-sm text-gray-400">
            All issues have been resolved!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {bottlenecks.map((bottleneck: Bottleneck) => (
        <Card key={bottleneck.id} className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="mb-3 flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <Building className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium">
                    {getDepartmentIcon(bottleneck.name)} {bottleneck.name}
                  </span>
                </div>
                <Badge className={getStatusColor(bottleneck.status)}>
                  {getStatusIcon(bottleneck.status)}
                  <span className="ml-1 capitalize">
                    {bottleneck.status.replace('_', ' ')}
                  </span>
                </Badge>
                <Badge className={getPriorityColor(bottleneck.priority)}>
                  {getPriorityLabel(bottleneck.priority)}
                </Badge>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDate(bottleneck.create_date)}</span>
                </div>
              {typeof bottleneck.category_id === 'number' && [2, 3, 4].includes(bottleneck.category_id) && bottleneck.artwork_id && (
  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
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
                    className="text-blue-600 hover:text-blue-700 border-blue-200 hover:bg-blue-50"
                  >
                    {downloadingArtwork === bottleneck.artwork_id ? (
                      <Clock className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                  </Button>
                )}
                {bottleneck.artwork_file_url && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(bottleneck.artwork_file_url, '_blank')}
                      title="View artwork"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = bottleneck.artwork_file_url!;
                        link.download = bottleneck.artwork_file_name || 'artwork';
                        link.click();
                      }}
                      title="Download artwork"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </>
                )}
                <Button
                  onClick={() => handleResolve(bottleneck.id)}
                  size="sm"
                  className="bg-green-600 text-white hover:bg-green-700"
                >
                  <CheckCircle className="mr-1 h-4 w-4" />
                  Solve
                </Button>
                <Button variant="outline" size="sm" onClick={() => onEdit(bottleneck)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(bottleneck.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <Badge variant="outline" className="text-xs">
                  #{bottleneck.id}
                </Badge>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-700 mb-2">
              {bottleneck.description}
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-gray-500">
              {renderBottleneckDetails(bottleneck)}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
