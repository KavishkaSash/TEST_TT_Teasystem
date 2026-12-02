// Main BottleneckDialog.tsx
'use client';

import type React from 'react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { LoadingSpinner } from './LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import {
  Plus,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Package,
  Layers,
  Factory,
  Cog,
  Box,
} from 'lucide-react';

// Import sub-components
import { BottleneckForm } from '@/components/OrderBook/DialogComponents/BottleneckForm';
import { ActiveBottlenecksList } from '@/components/OrderBook/DialogComponents/ActiveBottlenecksList';
import { SolvedBottlenecksList } from '@/components/OrderBook/DialogComponents/SolvedBottlenecksList';

interface BottleneckDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  referenceType: 'pre_shipment' | 'pre_shipment_line' | 'mrp_production' | 'mrp_workorder' | 'stock_move';
  referenceId: number;
  referenceName: string;
  displayType?: string;
  additionalData?: {
    shipmentId?: number;
    shipmentName?: string;
    productId?: number;
    productName?: string;
    componentId?: number;
    componentName?: string;
  };
}

export interface Bottleneck {
  id: number;
  name: string;
  description: string;
  reference_type: string;
  reference_id: number;
  reference_name: string;
  pre_shipment_id?: number;
  pre_shipment_name?: string;
  pre_shipment_line_id?: number;
  pre_shipment_line_name?: string;
  mrp_production_id?: number;
  mrp_production_name?: string;
  mrp_workorder_id?: number;
  mrp_workorder_name?: string;
  stock_move_id?: number;
  stock_move_name?: string;
  component_product_id?: number;
  component_product_name?: string;
  component_quantity_needed?: number;
  component_quantity_available?: number;
  component_quantity_shortage?: number;
  component_uom_name?: string;
  product_id?: number;
  product_name?: string;
  partner_id?: number;
  partner_name?: string;
  priority: string;
  status: string;
  impact_level: string;
  estimated_delay_hours: number;
  responsible_user_id: number | null;
  responsible_user_name: string | null;
  date_due: string | null;
  create_date: string;
  category_id?: number;
  category_name?: string;
  notes?: string;
  artwork_id?: number;
  artwork_file_name?: string;
  artwork_file_size?: number;
  artwork_file_url?: string;
  artwork_upload_date?: string;
}

const getReferenceTypeInfo = (referenceType: string) => {
  switch (referenceType) {
    case 'pre_shipment':
      return { label: 'Shipments Level', icon: Package, color: 'bg-blue-100 text-blue-800' };
    case 'pre_shipment_line':
      return { label: 'Product Level', icon: Layers, color: 'bg-green-100 text-green-800' };
    case 'mrp_production':
      return { label: 'Manufacturing Order Level', icon: Factory, color: 'bg-orange-100 text-orange-800' };
    case 'mrp_workorder':
      return { label: 'Work Order Level', icon: Cog, color: 'bg-purple-100 text-purple-800' };
    case 'stock_move':
      return { label: 'Component Level', icon: Box, color: 'bg-red-100 text-red-800' };
    default:
      return { label: 'Unknown Level', icon: AlertTriangle, color: 'bg-gray-100 text-gray-800' };
  }
};

export function BottleneckDialog({
  open,
  onOpenChange,
  referenceType,
  referenceId,
  referenceName,
  displayType,
  additionalData,
}: BottleneckDialogProps) {
  const [editingBottleneck, setEditingBottleneck] = useState<Bottleneck | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const { toast } = useToast();
  const referenceInfo = getReferenceTypeInfo(referenceType);
  const IconComponent = referenceInfo.icon;

  const getQueryFilter = () => {
    const params = new URLSearchParams();
    params.append('reference_type', referenceType);
    params.append('reference_id', referenceId.toString());
    return params.toString();
  };

  const {
    data: bottlenecksResponse,
    isLoading: bottlenecksLoading,
    refetch: refetchBottlenecks,
    error: bottlenecksError,
  } = useQuery({
    queryKey: ['bottlenecks', referenceType, referenceId],
    queryFn: async () => {
      const response = await fetch(`/api/bottlenecks?${getQueryFilter()}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    enabled: open,
    retry: 2,
    staleTime: 30000,
  });

  const {
    data: optionsResponse,
    isLoading: optionsLoading,
    error: optionsError,
  } = useQuery({
    queryKey: ['bottlenecks', 'options'],
    queryFn: async () => {
      const response = await fetch('/api/bottlenecks/options');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    enabled: open,
    retry: 2,
    staleTime: 5 * 60 * 1000,
  });

  const bottlenecks = bottlenecksResponse?.success ? bottlenecksResponse.data : [];
  const options = optionsResponse?.success && optionsResponse?.data ? optionsResponse.data : null;

  const unsolvedBottlenecks = bottlenecks
    ? bottlenecks.filter((b: Bottleneck) => b.status !== 'resolved' && b.status !== 'closed')
    : [];
  const solvedBottlenecks = bottlenecks
    ? bottlenecks.filter((b: Bottleneck) => b.status === 'resolved' || b.status === 'closed')
    : [];

  const handleFormSuccess = () => {
    refetchBottlenecks();
    setIsAddingNew(false);
    setEditingBottleneck(null);
  };

  const handleEdit = (bottleneck: Bottleneck) => {
    setEditingBottleneck(bottleneck);
    setIsAddingNew(true);
  };

  const handleCancelForm = () => {
    setIsAddingNew(false);
    setEditingBottleneck(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-[#875A7B] bg-transparent text-[#875A7B] hover:bg-[#875A7B] hover:text-white"
        >
          <AlertTriangle className="mr-1 h-4 w-4" />
          Bottleneck
          {unsolvedBottlenecks.length > 0 && (
            <Badge
              variant="destructive"
              className="ml-2 h-6 w-6 items-center justify-center p-0 text-xs"
            >
              {unsolvedBottlenecks.length}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[80vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3">
            <IconComponent className="h-6 w-6 text-[#875A7B]" />
            <span>Bottleneck Management</span>
            <div className="flex w-full items-center justify-between pe-3">
              <div className="space-x-2">
                <Badge variant="outline" className="font-mono">
                  {referenceName}
                </Badge>
                <Badge variant="secondary" className={referenceInfo.color}>
                  {displayType || referenceInfo.label}
                </Badge>
              </div>
              <div>
                {!isAddingNew && (
                  <Button
                    onClick={() => setIsAddingNew(true)}
                    className="bg-[#875A7B] text-white hover:bg-[#6d4862]"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add New
                  </Button>
                )}
              </div>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Form Component */}
          {(isAddingNew || editingBottleneck) && (
            <BottleneckForm
              referenceType={referenceType}
              referenceId={referenceId}
              additionalData={additionalData}
              editingBottleneck={editingBottleneck}
              options={options}
              onSuccess={handleFormSuccess}
              onCancel={handleCancelForm}
            />
          )}

          <Separator />

          {/* Active Bottlenecks Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <h3 className="text-lg font-semibold">Active Bottlenecks</h3>
              <Badge variant="destructive">
                {unsolvedBottlenecks.length} active
              </Badge>
            </div>

            <ActiveBottlenecksList
              bottlenecks={unsolvedBottlenecks}
              loading={bottlenecksLoading}
              error={bottlenecksError}
              onEdit={handleEdit}
              onRefetch={refetchBottlenecks}
              referenceInfo={referenceInfo}
            />
          </div>

          {/* Solved Bottlenecks Section */}
          {solvedBottlenecks.length > 0 && (
            <>
              <Separator />
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <h3 className="text-lg font-semibold">Solved Bottlenecks</h3>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {solvedBottlenecks.length} resolved
                  </Badge>
                </div>

                <SolvedBottlenecksList
                  bottlenecks={solvedBottlenecks}
                  referenceInfo={referenceInfo}
                />
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

