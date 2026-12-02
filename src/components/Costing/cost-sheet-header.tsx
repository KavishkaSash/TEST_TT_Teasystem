'use client'

import type React from 'react'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ClientSelect, clients } from '@/components/Costing/client-select'
import { TraderSelect, traders } from '@/components/Costing/trader-select'
import { Textarea } from '../ui/textarea'
import { PaymentTermSelect } from './payment-term-select'
import { StdSelect } from './std-select'
import { IncoTermSelect } from './inco-terms-select'

interface CostSheetHeaderProps {
  initialData?: any
  onChange?: (data: any) => void
}
export default function CostSheetHeader({
  initialData,
  onChange,
}: CostSheetHeaderProps) {
  const initialDataProcessed = useRef(false)
  const [headerData, setHeaderData] = useState({
    client: '',
    clientId: '',
    description: '',
    port: '',
    type: '',
    std: '',
    date: new Date().toISOString().split('T')[0],
    exchRateBuying: '',
    exchRateFreight: '',
    paymentTerms: '',
    trader: '',
    traderId: '',
    amount: '',
    creditPeriod: '',
    casesPerFCL: '',
    quantityPerCase: '',
    totalQuantityPerFCL: '',
    palletPerFCL: '',
    currency: 'LKR',
    salesContrackNumber: ' ',
    remark: '',
    qtyPerPallert: '',
    productName: '',
    qtyPerFclUnpalletised: 0,
  })

  const [selectedTerm, setSelectedTerm] = useState('')
  const [selectedStd, setSelectedStd] = useState('')
  const [selectedIncoterm, setSelectedIncoterm] = useState('')
  useEffect(() => {
    if (headerData.qtyPerPallert && headerData.palletPerFCL) {
      setHeaderData((prev) => ({
        ...prev,
        qtyPerFclUnpalletised:
          Number(prev.qtyPerPallert) * Number(prev.palletPerFCL),
      }))
    }
  }, [headerData.qtyPerPallert, headerData.palletPerFCL])

  useEffect(() => {
    if (onChange) {
      onChange(headerData)
    }
  }, [headerData, onChange])

  useEffect(() => {
    // Only process initialData once to prevent infinite loops
    if (initialData && !initialDataProcessed.current) {
      console.log(initialData)
      if (initialData.headerData) {
        setHeaderData(initialData?.headerData)
      } else setHeaderData(initialData)

      initialDataProcessed.current = true
    }
  }, [initialData])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target
    setHeaderData((prev) => ({ ...prev, [name]: value }))
  }

  const handleClientChange = (value: string) => {
    interface Client {
      value: string;
      label: string;
    }

    // The actual line with type annotation
    const selectedClient: Client | undefined = clients.find((client: Client) => client.value === value)
    setHeaderData((prev) => ({
      ...prev,
      clientId: value,
      client: selectedClient?.label || '',
    }))
  }

  const handleTraderChange = (value: string) => {
    interface Trader {
      value: string;
      label: string;
    }
    const selectedTrader: Trader | undefined = traders.find((trader: Trader) => trader.value === value)
    setHeaderData((prev) => ({
      ...prev,
      traderId: value,
      trader: selectedTrader?.label || '',
    }))
  }


  useEffect(() => {
    setHeaderData(prev => ({
      ...prev,
      paymentTerms: selectedTerm,
      std: selectedStd
    }))
  }, [selectedTerm, selectedStd])

  return (
    <Card className="mb-6 ">
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-0">
            <Label htmlFor="client">Client</Label>
            <ClientSelect
              value={headerData?.clientId}
              onChange={handleClientChange}
            />
          </div>

          <div className="space-y-0">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              name="description"
              value={headerData?.description}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              name="date"
              type="date"
              value={headerData?.date}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-0">
            <Label htmlFor="trader">Trader</Label>
            <TraderSelect
              value={headerData?.traderId}
              onChange={handleTraderChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="port">Port</Label>
            <Input
              id="port"
              name="port"
              value={headerData?.port}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="std">STD</Label>
            <StdSelect
              value={selectedStd}
              onChange={setSelectedStd}
              placeholder="Select Tea Standard" // optional
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="amount">Amount of Tea for the order (kg)</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              value={headerData?.amount}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="exchRateBuying">Exchange Rate (Buying)</Label>
            <Input
              id="exchRateBuying"
              name="exchRateBuying"
              type="number"
              value={headerData?.exchRateBuying}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="exchRateFreight">Exchange Rate (Freight)</Label>
            <Input
              id="exchRateFreight"
              name="exchRateFreight"
              type="number"
              value={headerData?.exchRateFreight}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">

            <Label htmlFor="trader">Payment Terms</Label>
            <PaymentTermSelect
              value={selectedTerm}
              onChange={(value) => setSelectedTerm(value)}
            />

          </div>
          <div className="space-y-0">
            <Label htmlFor="currency">Currency</Label>
            <Input
              id="currency"
              name="currency"
              value={headerData?.currency}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="creditPeriod">Credit Period</Label>
            <Input
              id="creditPeriod"
              name="creditPeriod"
              value={headerData?.creditPeriod}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="casesPerFCL">Cases / Paper Sacks per FCL</Label>
            <Input
              id="casesPerFCL"
              name="casesPerFCL"
              type="number"
              value={headerData?.casesPerFCL}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="quantityPerCase">
              Quantity per Case / Paper Sack
            </Label>
            <Input
              id="quantityPerCase"
              name="quantityPerCase"
              type="number"
              value={headerData?.quantityPerCase}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="totalQuantityPerFCL">Total Quantity per FCL</Label>
            <Input
              id="totalQuantityPerFCL"
              name="totalQuantityPerFCL"
              type="number"
              value={headerData?.totalQuantityPerFCL}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="palletPerFCL">Pallet per FCL</Label>
            <Input
              id="palletPerFCL"
              name="palletPerFCL"
              type="number"
              value={headerData?.palletPerFCL}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="qtyPerPallert">Qty Per Pallert</Label>
            <Input
              id="qtyPerPallert"
              name="qtyPerPallert"
              type="number"
              value={headerData?.qtyPerPallert}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="qtyPerFclUnpalletised">
              QTY PER FCL-UNPALLETISED
            </Label>
            <Input
              id="qtyPerFclUnpalletised"
              name="qtyPerFclUnpalletised"
              type="number"
              value={headerData?.qtyPerFclUnpalletised}
              onChange={handleChange}
            />
          </div>
          <div className="space-y-0">
            <Label htmlFor="productName">Product</Label>
            <Input
              id="productName"
              name="productName"
              type="text"
              value={headerData?.productName}
              onChange={handleChange}
            />
          </div>
          <div className=" space-y-0 ">
            <Label htmlFor="remark">Incoterms</Label>
            <IncoTermSelect
              value={selectedIncoterm}
              onChange={setSelectedIncoterm}
              placeholder="Select Incoterm" // optional
            />
          </div>
          <div className=" space-y-0 ">
            <Label htmlFor="remark">Remark</Label>
            <Input
              className="border-purple-900"
              id="remark"
              name="remark"
              type="text"
              value={headerData?.remark}
              onChange={handleChange}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
