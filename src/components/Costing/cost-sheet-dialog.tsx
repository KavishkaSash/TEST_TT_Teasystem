'use client'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import CostSheetHeader from '@/components/Costing/cost-sheet-header'
import TeaDepartmentTab from '@/components/Costing/tabs/tea-department-tab'
import FactoryTab from '@/components/Costing/tabs/factory-tab'
import PMTab from '@/components/Costing/tabs/pm-tab'
import ShippingTab from '@/components/Costing/tabs/shipping-tab'
import FinanceTab from '@/components/Costing/tabs/finance-tab'
import { useRouter } from 'next/navigation'

interface CostSheetDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  costSheet?: any
}

export function CostSheetDialog({
  open,
  onOpenChange,
  costSheet,
}: CostSheetDialogProps) {
  const router = useRouter()

  const handleSaveAsTemplate = () => {
    onOpenChange(false)
    router.push('/templates')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-[90vw] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl text-[#875A7B]">
            COST SHEET - {costSheet?.type || 'HIGH TECH'}
          </DialogTitle>
          <DialogDescription>
            View and edit cost sheet details
          </DialogDescription>
        </DialogHeader>

        <CostSheetHeader initialData={costSheet} />

        <Tabs defaultValue="tea" className="w-full">
          <TabsList className="mb-4 grid grid-cols-5">
            <TabsTrigger value="tea">Tea Department</TabsTrigger>
            <TabsTrigger value="factory">Factory</TabsTrigger>
            <TabsTrigger value="pm">PM</TabsTrigger>
            <TabsTrigger value="shipping">Shipping</TabsTrigger>
            <TabsTrigger value="finance">Finance</TabsTrigger>
          </TabsList>
          <TabsContent value="tea">
            <TeaDepartmentTab />
          </TabsContent>
          <TabsContent value="factory">
            <FactoryTab />
          </TabsContent>
          <TabsContent value="pm">
            <PMTab />
          </TabsContent>
          <TabsContent value="shipping">
            <ShippingTab />
          </TabsContent>
          <TabsContent value="finance">
            <FinanceTab />
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-4 gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleSaveAsTemplate}>
            Save as Template
          </Button>
          <Button
            className="bg-[#875A7B] hover:bg-[#764d69]"
            onClick={() => onOpenChange(false)}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
