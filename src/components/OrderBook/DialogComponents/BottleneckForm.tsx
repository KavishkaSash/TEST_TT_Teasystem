'use client';

import type React from 'react';
import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  Save,
  X,
  FileImage,
  Upload,
  File,
} from 'lucide-react';
import type { Bottleneck } from '../BottleneckDialog';

interface BottleneckFormProps {
  referenceType: string;
  referenceId: number;
  additionalData?: any;
  editingBottleneck: Bottleneck | null;
  options: any;
  onSuccess: () => void;
  onCancel: () => void;
}

interface BottleneckForm {
  name: string;
  description: string;
  reference_type: string;
  reference_id: number;
  priority: string;
  status: string;
  impact_level: string;
  estimated_delay_hours: number;
  responsible_user_id: number | null;
  category_id?: number | null;
  notes?: string;
  component_quantity_shortage?: number;
  artwork_file?: File;
  artwork_id?: number;
}

export function BottleneckForm({
  referenceType,
  referenceId,
  additionalData,
  editingBottleneck,
  options,
  onSuccess,
  onCancel,
}: BottleneckFormProps) {
  const [selectedArtworkFile, setSelectedArtworkFile] = useState<File | null>(null);
  const [formData, setFormData] = useState<BottleneckForm>({
    name: editingBottleneck?.name || '',
    description: editingBottleneck?.description || '',
    reference_type: referenceType,
    reference_id: referenceId,
    priority: editingBottleneck?.priority || '1',
    status: editingBottleneck?.status || 'open',
    impact_level: editingBottleneck?.impact_level || 'medium',
    estimated_delay_hours: editingBottleneck?.estimated_delay_hours || 0,
    responsible_user_id: editingBottleneck?.responsible_user_id || null,
    category_id: editingBottleneck?.category_id || null,
    notes: editingBottleneck?.notes || '',
    component_quantity_shortage: editingBottleneck?.component_quantity_shortage || 0,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

const shouldShowArtwork = () => {
  return typeof formData.category_id === 'number' && [2, 3, 4].includes(formData.category_id);
};
  const getStockMoveId = () => {
    if (referenceType === 'stock_move') {
      return referenceId;
    }
    return additionalData?.componentId || null;
  };

  const createMutation = useMutation({
    mutationFn: async (data: BottleneckForm) => {
      let artworkData = null;

      // If artwork file exists and should be shown, upload artwork first
      if (data.artwork_file && shouldShowArtwork()) {
        const stockMoveId = getStockMoveId();
        if (!stockMoveId) {
          throw new Error('No valid stock move ID available for artwork upload');
        }

        const artworkFormData = new FormData();
        artworkFormData.append('file', data.artwork_file);
        artworkFormData.append(
          'data',
          JSON.stringify({
            stockMoveId: stockMoveId,
            preShipmentLineId: additionalData?.shipmentId || null,
            name: `Artwork for ${data.name}`,
            description: 'Test description',
            sequence: 10,
            approvalStatus: 'draft',
          }),
        );

        const artworkResponse = await fetch(`/api/uploads/artworks`, {
          method: 'POST',
          body: artworkFormData,
        });

        if (!artworkResponse.ok) {
          const errorData = await artworkResponse.json().catch(() => ({}));
          throw new Error(
            errorData.error || `Artwork upload failed: HTTP ${artworkResponse.status} ${artworkResponse.statusText}`,
          );
        }

        artworkData = await artworkResponse.json();
        if (!artworkData.id) {
          throw new Error('Artwork upload succeeded but no ID was returned');
        }
      }

      // Create bottleneck only if artwork upload succeeded (or no artwork)
      const bottleneckData = { ...data };
      delete bottleneckData.artwork_file; // Remove file from bottleneck data

      if (artworkData) {
        bottleneckData.artwork_id = artworkData.id; // Add artwork ID to bottleneck payload
      }

      const response = await fetch('/api/bottlenecks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bottleneckData),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Bottleneck created successfully',
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<BottleneckForm> }) => {
      const response = await fetch(`/api/bottlenecks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Bottleneck updated successfully',
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleFileSelect = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.size > 10 * 1024 * 1024) {
        toast({ title: 'Error', description: 'File too large (max 10MB)', variant: 'destructive' });
        return;
      }
      setSelectedArtworkFile(file);
      setFormData((prev) => ({ ...prev, artwork_file: file }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a bottleneck name',
        variant: 'destructive',
      });
      return;
    }
    if (!formData.description.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a description',
        variant: 'destructive',
      });
      return;
    }
    if (editingBottleneck) {
      updateMutation.mutate({ id: editingBottleneck.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{editingBottleneck ? 'Edit Bottleneck' : 'Create New Bottleneck'}</CardTitle>
        <CardDescription>
          {editingBottleneck ? 'Update the bottleneck details' : 'Add a new bottleneck issue'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="name">Issue*</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="Enter issue name"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, priority: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options?.priorities?.map((priority: any) => (
                    <SelectItem key={priority.value} value={priority.value}>
                      {priority.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options?.statuses?.map((status: any) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="impact_level">Impact Level</Label>
              <Select
                value={formData.impact_level}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, impact_level: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options?.impact_levels?.map((level: any) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimated_delay_hours">Estimated Delay (hours)</Label>
              <Input
                id="estimated_delay_hours"
                type="number"
                min="0"
                value={formData.estimated_delay_hours}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    estimated_delay_hours: parseInt(e.target.value) || 0,
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="responsible_user_id">Responsible User</Label>
              <Select
                value={formData.responsible_user_id?.toString() || '0'}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    responsible_user_id: value === '0' ? null : parseInt(value),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select user (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">No assignment</SelectItem>
                  {options?.users?.map((user: any) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category_id">Category</Label>
              <Select
                value={formData.category_id?.toString() || '0'}
                onValueChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    category_id: value === '0' ? null : parseInt(value),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">No category</SelectItem>
                  {options?.categories?.map((category: any) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {referenceType === 'stock_move' && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="has_shortage"
                    checked={(formData.component_quantity_shortage ?? 0) > 0}
                    onChange={(e) => {
                      if (!e.target.checked) {
                        setFormData((prev) => ({
                          ...prev,
                          component_quantity_shortage: 0,
                        }));
                      }
                    }}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="has_shortage" className="text-sm">
                    This is a shortage issue
                  </Label>
                </div>
                {(formData.component_quantity_shortage ?? 0) > 0 && (
                  <Input
                    type="number"
                    min="0"
                    placeholder="Shortage quantity"
                    value={formData.component_quantity_shortage || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        component_quantity_shortage: parseInt(e.target.value) || 0,
                      }))
                    }
                  />
                )}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe the bottleneck issue..."
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value.slice(0, 500),
                }))
              }
              rows={3}
              className="resize-none"
              required
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Maximum 500 characters</span>
              <span>{formData.description.length}/500</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes..."
              value={formData.notes || ''}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  notes: e.target.value,
                }))
              }
              rows={2}
              className="resize-none"
            />
          </div>

          {shouldShowArtwork() && (referenceType === 'stock_move' || referenceType === 'pre_shipment_line') && (
            <>
              <Separator className="my-4" />
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <FileImage className="h-5 w-5 text-blue-600" />
                  <h4 className="text-md font-semibold">Attach Artwork</h4>
                  <Badge variant="secondary" className="text-xs">
                    {referenceType === 'pre_shipment_line' ? 'Product Level' : 'Component Level'}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label>Artwork File</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-gray-400">
                    {selectedArtworkFile ? (
                      <div className="space-y-2">
                        <File className="mx-auto h-6 w-6 text-gray-400" />
                        <p className="text-sm font-medium">{selectedArtworkFile.name}</p>
                        <p className="text-xs text-gray-500">{formatFileSize(selectedArtworkFile.size)}</p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedArtworkFile(null);
                            setFormData((prev) => ({ ...prev, artwork_file: undefined }));
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                        >
                          <X className="mr-1 h-4 w-4" />
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="mx-auto h-6 w-6 text-gray-400" />
                        <div>
                          <button
                            type="button"
                            className="text-[#875A7B] hover:underline text-sm"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            Choose artwork file
                          </button>
                          <p className="text-xs text-gray-500 mt-1">Max 10MB • Images, PDF</p>
                        </div>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept="image/*,.pdf"
                      onChange={(e) => handleFileSelect(e.target.files)}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end space-x-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                (editingBottleneck ? updateMutation.isPending : createMutation.isPending) ||
                !formData.name.trim() ||
                !formData.description.trim()
              }
              className="bg-[#875A7B] text-white hover:bg-[#6d4862]"
            >
              <Save className="mr-2 h-4 w-4" />
              {editingBottleneck ? 'Update' : 'Create'} Bottleneck
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
