import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Badge, badgeVariants } from '@/components/ui/badge'
import { BlendInfo, NewCustomerOrdersTableData, StockLot } from './types'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from './ui/dropdown-menu'
import { DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'
import { useApiMethods } from '@/hooks/useApiMethods'
import { useToast } from './ui/use-toast'
import ContractDialog from './ContractDialog'
import SampleBlend from './SampleTracking/SampleBlend'

interface BlendInformationSectionProps {
  blendInfo: BlendInfo
  onBlendInfoChange: (info: Partial<BlendInfo>) => void
  onGenerateBlendSheet: () => void
  onResetBlendSheet: () => void
  onSaveTableData: () => void
  lotDetails: StockLot | undefined
}

const LabelField: React.FC<{ label: string; value: string | number }> = ({
  label,
  value,
}) => {
  const isStatus = label.toLowerCase() === 'status'

  return (
    <div className="rounded bg-slate-50/50 p-2.5 transition-all hover:bg-slate-50">
      <div className="mb-1.5 text-xs font-medium uppercase text-slate-600">
        {label}
      </div>
      {isStatus ? (
        <div>
          <Badge
            variant={
              value.toString().toLowerCase() === 'draft'
                ? 'secondary'
                : value.toString().toLowerCase() === 'in_progress'
                  ? 'secondary'
                  : value.toString().toLowerCase() === 'confirmed'
                    ? 'default'
                    : value.toString().toLowerCase() === 'completed'
                      ? 'outline'
                      : 'destructive'
            }
            className={`
          ${value.toString().toLowerCase() === 'draft' ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : ''}
          ${value.toString().toLowerCase() === 'in_progress' ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : ''}
          ${value.toString().toLowerCase() === 'confirmed' ? 'bg-green-100 text-green-700 hover:bg-green-200' : ''}
          ${value.toString().toLowerCase() === 'completed' ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' : ''}
          ${value.toString().toLowerCase() === 'cancelled' ? 'bg-red-100 text-red-700 hover:bg-red-200' : ''}
        `}
          >
            {value.toString().charAt(0).toUpperCase() +
              value.toString().slice(1).toLowerCase()}
          </Badge>
        </div>
      ) : (
        <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {value || '—'}
        </div>
      )}
    </div>
  )
}

export const FormField: React.FC<{
  label: string
  value: string | number
  onChange?: (value: string) => void
  type?: string
  readOnly?: boolean
}> = ({ label, value, onChange, type = 'text', readOnly = false }) => (
  <div className="space-y-2">
    <Label htmlFor={label}>{label}</Label>
    <Input
      id={label}
      type={type}
      value={value}
      onChange={(e) => onChange && onChange(e.target.value)}
      readOnly={readOnly}
      className={readOnly ? 'bg-gray-100 dark:bg-background' : ''}
    />
  </div>
)

export const BlendInformationSection: React.FC<BlendInformationSectionProps> = ({
  blendInfo,
  onBlendInfoChange,
  onGenerateBlendSheet,
  onResetBlendSheet,
  onSaveTableData,
  lotDetails,
}) => {
  const [UpdateBlendConfirmOpen, setIsUpdateBlendConfirmOpen] = useState(false)

  // Fixed localStorage usage with proper client-side check
  const [activeTab, setActiveTab] = useState('details')
  const [isClient, setIsClient] = useState(false)

  // Handle client-side hydration and localStorage
  useEffect(() => {
    setIsClient(true)
    // Only access localStorage after component mounts on client
    if (typeof window !== 'undefined') {
      const savedTab = localStorage.getItem('activeTab')
      if (savedTab) {
        setActiveTab(savedTab)
      }
    }
  }, [])

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    // Only save to localStorage if we're on the client
    if (isClient && typeof window !== 'undefined') {
      localStorage.setItem('activeTab', tab)
    }
  }

  const { updatePacking } = useApiMethods()
  const { toast } = useToast()

  const cn = (...classes: string[]) => {
    return classes.filter(Boolean).join(' ')
  }

  const handleUpdateBlendDetails = async () => {
    try {
      const packingData = {
        blend_id: blendInfo.id,
        packing_type: blendInfo.packing_type,
        prop_sample: blendInfo.prop_sample_grams,
        remark: blendInfo.remark,
      }

      await updatePacking(packingData)
      setIsUpdateBlendConfirmOpen(false)

      toast({
        title: 'Success',
        description: 'Packing data updated successfully',
        variant: 'default',
      })
    } catch (error) {
      console.error('Error updating blend details:', error)
      toast({
        title: 'Error',
        description: 'Packing data update unsuccessful',
        variant: 'destructive',
      })
    }
  }

  console.log('avgcost', blendInfo.avg_tea_cost)
  console.log(blendInfo.packing_type, blendInfo.prop_sample_grams)

  return (
    <div className="container mx-auto p-4">
      <h1 className="mb-6 text-2xl font-bold">Blend Management</h1>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="details">Blend Details</TabsTrigger>
          <TabsTrigger value="sample">Sample Tab</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-4">
          {/* Keeping the original BlendDetails section exactly as it was */}
          <div className="mb-4 grid grid-cols-9 gap-4 rounded-lg bg-muted/50 p-4">
            {/* Blend Details Card */}
            <Card className="col-span-3 border border-border bg-background shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-foreground">
                  Blend Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <LabelField label="Date" value={blendInfo.blend_date} />
                  <LabelField
                    label="Blend Standard"
                    value={blendInfo.blendStandard}
                  />

                  <div className="rounded border border-border  p-2">
                    <div className="mb-1 text-xs uppercase text-muted-foreground">
                      Prop Sample(gms)
                    </div>
                    <Input
                      value={blendInfo.prop_sample_grams}
                      onChange={(e) =>
                        onBlendInfoChange({
                          prop_sample_grams: parseFloat(e.target.value) || 0,
                        })
                      }
                      disabled={blendInfo.status.toLowerCase() !== 'draft'}
                      className="bg-background text-foreground"
                    />
                  </div>

                  <div className="rounded border border-border  p-2">
                    <div className="mb-1 text-xs uppercase text-muted-foreground">
                      Packaging Type
                    </div>
                    <Select
                      value={blendInfo.packing_type}
                      onValueChange={(value) =>
                        onBlendInfoChange({ packing_type: value })
                      }
                      disabled={blendInfo.status.toLowerCase() !== 'draft'}
                    >
                      <SelectTrigger className="bg-background text-foreground">
                        <SelectValue placeholder="Select packaging type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bulk">Bulk</SelectItem>
                        <SelectItem value="packet">Packet</SelectItem>
                        <SelectItem value="tea_bag">Tea Bag</SelectItem>
                        <SelectItem value="strightline">Straight Line</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <LabelField label="Status" value={blendInfo.status} />
                  <div className="rounded border border-border  p-2">
                    <div className="mb-1 text-xs uppercase text-muted-foreground">
                      Note
                    </div>
                    <Input
                      value={blendInfo.remark}
                      onChange={(e) =>
                        onBlendInfoChange({
                          remark: e.target.value || '',
                        })
                      }
                      disabled={blendInfo.status.toLowerCase() !== 'draft'}
                      className="bg-background text-foreground"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cost Analysis Card */}
            <Card className="col-span-3 border border-border bg-background shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-foreground">
                  Cost Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <LabelField
                    label="Total Allocated"
                    value={blendInfo.totalAllocated}
                  />
                  <LabelField label="Average Price" value={blendInfo.averagePrice} />
                  <LabelField
                    label="Avg Cost to Allocate"
                    value={blendInfo.avg_to_allocate_tea_cost}
                  />
                  <LabelField
                    label="Balance to Allocate"
                    value={blendInfo.balanceToAllocate}
                  />
                  <LabelField label="Tea Cost" value={blendInfo.avg_tea_cost} />
                  {blendInfo.export_quantity !== undefined && (
                    <LabelField
                      label="Export Quantity"
                      value={blendInfo.export_quantity?.toString()}
                    />
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions Card */}
            <Card className="col-span-3 border border-border bg-background shadow-sm">
              <ContractDialog blendInfo={blendInfo} />
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-foreground">
                  Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  {blendInfo.status === 'draft' && (
                    <>
                      <Button
                        variant="outline"
                        onClick={onGenerateBlendSheet}
                        className={cn(
                          'group relative flex w-full items-center justify-between',
                          'border-green-200 dark:border-green-800',
                          'bg-green-50 dark:bg-green-900/20',
                          'text-green-700 dark:text-green-400',
                          'hover:bg-green-100 dark:hover:bg-green-900/30',
                          'transition-all hover:shadow-sm',
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <span className="hidden md:block">
                            Generate Blend Sheet
                          </span>
                          <span className="md:hidden">Generate</span>
                        </span>
                        <svg
                          className="h-4 w-4 transform transition-transform group-hover:translate-x-1"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setIsUpdateBlendConfirmOpen(true)}
                        className={cn(
                          'group relative flex w-full items-center justify-between',
                          'border-blue-200 dark:border-blue-800',
                          'bg-blue-50 dark:bg-blue-900/20',
                          'text-blue-700 dark:text-blue-400',
                          'hover:bg-blue-100 dark:hover:bg-blue-900/30',
                          'transition-all hover:shadow-sm',
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                          <span className="hidden md:block">
                            Update Blend Details
                          </span>
                          <span className="md:hidden">Update</span>
                        </span>
                        <svg
                          className="h-4 w-4 transform transition-transform group-hover:translate-x-1"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </Button>
                    </>
                  )}
                  {(blendInfo.status === 'confirmed') && (
                    <Button
                      variant="outline"
                      onClick={onResetBlendSheet}
                      className={cn(
                        'group relative flex w-full items-center justify-between',
                        'border-orange-200 dark:border-orange-800',
                        'bg-orange-50 dark:bg-orange-900/20',
                        'text-orange-700 dark:text-orange-400',
                        'hover:bg-orange-100 dark:hover:bg-orange-900/30',
                        'transition-all hover:shadow-sm',
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                        Reset
                      </span>
                      <svg
                        className="h-4 w-4 transform transition-transform group-hover:-rotate-90"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sample" className="mt-4">
          <SampleBlend blendDetails={blendInfo} />
        </TabsContent>
      </Tabs>

      {/* Update Blend Confirmation Dialog */}
      <Dialog open={UpdateBlendConfirmOpen} onOpenChange={setIsUpdateBlendConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Update</DialogTitle>
          </DialogHeader>
          <p>Are you sure you want to update the blend?</p>
          <DialogFooter>
            <Button onClick={() => setIsUpdateBlendConfirmOpen(false)} variant="outline">
              Cancel
            </Button>
            <Button onClick={handleUpdateBlendDetails} variant="default">
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}