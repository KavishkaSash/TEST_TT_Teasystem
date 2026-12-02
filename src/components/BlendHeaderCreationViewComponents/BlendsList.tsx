import { useCallback, useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { ScrollArea } from '@/components/ui/scroll-area'
import BlendCard from '../BlendHeaderCreationViewComponents/BlendCard'
import NewBlendDialog, {
  CustomerFullBlends,
} from '../BlendHeaderCreationViewComponents/NewBlendDialog'
import EditBlendDialog from '../BlendHeaderCreationViewComponents/EditBlendDialog'
import { useApiMethods } from '@/hooks/useApiMethods'
import { Customer, TeaBlend } from '../types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import BlendDialog from './BlendDialog'
import { Input } from '../ui/input'

export type Blend = {
  id: number
  name: string
  blendName: string
  quantity: number
  status: 'draft' | 'confirmed'
  allocations: BlendAllocation[]
}

type BlendAllocation = {
  id: number
  sale_order_id: number
  sale_order_name: string
  sale_order_line_id: number
  product_id: number
  product_name: string
  quantity: number
}

type BlendsComponentProps = {
  customerId: number
  blends: TeaBlend[]
  fetchBlends: () => Promise<void>
  onNewBlendDataAdd: (customerBlends: CustomerFullBlends) => void
  onEditPress: (blend: TeaBlend) => void
  loading: boolean
}

export default function BlendsComponent({
  customerId,
  blends,
  fetchBlends,
  onNewBlendDataAdd,
  onEditPress,
  loading,
}: BlendsComponentProps) {
  const [newBlendName, setNewBlendName] = useState('')
  const [editingBlend, setEditingBlend] = useState<TeaBlend | null>(null)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isNewOpen, setIsNewOpen] = useState(false)
  const { toast } = useToast()
  const { createBlend, updateBlend, deleteBlend, getCustomers } =
    useApiMethods()

  const [searchTerm, setSearchTerm] = useState('')

  const handleCreateNewBlend = async (customerOrders: CustomerFullBlends) => {
    onNewBlendDataAdd(customerOrders)
  }
  const hasSelectedCustomer = customerId > 0

  const filteredBlends = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()

    if (!normalizedSearch) {
      return blends
    }

    return blends.filter((blend) =>
      [
        blend.name,
        blend.product_name,
        blend.customer_name,
        blend.status,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedSearch)),
    )
  }, [blends, searchTerm])


  const fetchCustomers = useCallback(async () => {
    try {
      const customers = await getCustomers()
      setCustomers(customers)
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message,
        variant: 'destructive',
      })
    }
  }, [])

  const handleEditBlend = (blend: TeaBlend) => {
    onEditPress(blend)
  }

  const handleUpdateBlend = async () => {
    if (!editingBlend) return

    try {
      await updateBlend(editingBlend.id, editingBlend)

      await fetchBlends()
      setEditingBlend(null)
      toast({
        title: 'Blend Updated',
        description: `Updated blend: ${editingBlend.name}`,
      })
    } catch (error) {
      console.error('Error updating blend:', error)
      toast({
        title: 'Error',
        description: 'Failed to update blend. Please try again.',
        variant: 'destructive',
      })
    }
  }

  const handleDeleteBlend = async (blendId: number) => {
    try {
      await deleteBlend(blendId)
      await fetchBlends()
      toast({
        title: 'Blend Deleted',
        description: `Deleted blend with ID: ${blendId}`,
      })
    } catch (error) {
      console.error('Error deleting blend:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete blend. Please try again.',
        variant: 'destructive',
      })
    }
  }

  const addNewBlend = () => {
    if (customerId) {
      setIsNewOpen(true)
    } else {
      toast({
        title: 'Error',
        description: 'Please select a customer',
        variant: 'destructive',
      })
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Blends
          <Button
            variant="outline"
            size="sm"
            onClick={() => addNewBlend()}
            disabled={!customerId}
          >
            New Blend
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="flex h-[calc(100vh-200px)] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )}

        {loading && (
          <div className="flex h-[calc(100vh-250px)] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )}

        {!loading && (
          <div className="space-y-4">
            <div className="relative">
              <Input
                placeholder={
                  hasSelectedCustomer
                    ? 'Search loaded blends...'
                    : 'Select a customer to search blends'
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
                disabled={!hasSelectedCustomer}
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>

            <ScrollArea className="h-[calc(100vh-300px)]">
              {filteredBlends.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12">
                  <p className="text-muted-foreground">
                    {hasSelectedCustomer
                      ? searchTerm
                        ? 'No blends match your search'
                        : 'No blends found for the selected customer'
                      : 'Select a customer to view blends'}
                  </p>
                  {hasSelectedCustomer && searchTerm && (
                    <Button
                      variant="ghost"
                      className="mt-2"
                      onClick={() => setSearchTerm('')}
                    >
                      Clear search
                    </Button>
                  )}
                </div>
              ) : (
                filteredBlends.map((blend) => (
                  <BlendCard
                    key={blend.id}
                    data={blend}
                    onEdit={handleEditBlend}
                    onDelete={handleDeleteBlend}
                  />
                ))
              )}
            </ScrollArea>
            {hasSelectedCustomer && blends.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Search is limited to blends already loaded for the selected customer.
              </p>
            )}
          </div>
        )}


      </CardContent>
      {/* {editingBlend && (
        <EditBlendDialog
          editingBlend={editingBlend}
          setEditingBlend={setEditingBlend}
          handleUpdateBlend={handleUpdateBlend}
        />
      )} */}
      <Dialog open={isNewOpen} onOpenChange={setIsNewOpen}>
        <BlendDialog
          isEdit={false}
          isOpen={isNewOpen}
          setIsOpen={setIsNewOpen}
          onCreateBlend={handleCreateNewBlend}
          customerId={customerId} productName={''} />
      </Dialog>
    </Card>
  )
}
