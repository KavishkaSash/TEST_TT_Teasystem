'use client'

import { useState } from 'react'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'

interface BlendDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    selectedData: any | null
    qzReady: boolean
    onPrint: (selectedData: any, sampleType: string, moistureType: string, weight: string, noOfPrint: string) => void
    isPrinting?: boolean
}

export default function BlendDialog({
    open,
    onOpenChange,
    selectedData,
    qzReady,
    onPrint,
    isPrinting = false
}: BlendDialogProps) {
    const [sampleType, setSampleType] = useState('prop')
    const [moistureType, setMoistureType] = useState('')
    const [weight, setWeight] = useState('')
    const [noOfPrint, setNoOfPrint] = useState('1')

    // Reset form when dialog closes
    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            // Reset form values when closing
            setSampleType('prop')
            setMoistureType('')
            setWeight('')
            setNoOfPrint('1')
        }
        onOpenChange(newOpen)
    }

    const handlePrintClick = () => {
        onPrint(selectedData, sampleType, moistureType, weight, noOfPrint)
    }

    const isFormValid = () => {
        return qzReady && weight && parseFloat(weight) > 0 && !isPrinting
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="w-full max-w-lg rounded-none">
                <DialogHeader>
                    <DialogTitle className="text-[#875A7B]">Blend Details</DialogTitle>
                </DialogHeader>
                {selectedData && (
                    <div className="space-y-3">
                        <div className="grid grid-cols-2">
                            <div className="">
                                <Label>Sample Type:</Label>
                                <RadioGroup
                                    value={sampleType}
                                    onValueChange={setSampleType}
                                    className="mt-2"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="prop" id="prop" />
                                        <Label htmlFor="prop">Prop sample</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="final" id="final" />
                                        <Label htmlFor="final">Prop/Final sample</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="moisture" id="moisture" />
                                        <Label htmlFor="moisture">Moisture sample</Label>
                                    </div>
                                </RadioGroup>

                                {sampleType === 'moisture' && (
                                    <div className="mt-2 space-y-1">
                                        <p className="text-sm font-medium">
                                            Select Moisture Type:
                                        </p>
                                        <RadioGroup
                                            value={moistureType}
                                            onValueChange={setMoistureType}
                                            className="space-y-1"
                                        >
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem value="normal" id="moisture-normal" />
                                                <Label htmlFor="moisture-normal">Prop</Label>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <RadioGroupItem
                                                    value="prop-final"
                                                    id="moisture-final"
                                                />
                                                <Label htmlFor="moisture-final">Prop/Final</Label>
                                            </div>
                                        </RadioGroup>
                                    </div>
                                )}
                            </div>
                            {/* how many prints */}
                            <div>
                                <Label>No of Prints:</Label>
                                <Input
                                    value={noOfPrint}
                                    onChange={(e) => {
                                        const v = e.target.value
                                        setNoOfPrint(v)
                                    }}
                                    className="mt-1 rounded-none"
                                    type="number"
                                    min="1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label>Customer:</Label>
                                <Input
                                    value={selectedData.customer || 'N/A'}
                                    readOnly
                                    className="mt-1 rounded-none"
                                />
                            </div>
                            <div>
                                <Label>Blend No:</Label>
                                <Input
                                    value={selectedData.blendNo || selectedData.description || 'N/A'}
                                    readOnly
                                    className="mt-1 rounded-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label>R/No:</Label>
                                <Input
                                    value={selectedData.salesQuotationNo || selectedData.request_name || 'N/A'}
                                    readOnly
                                    className="mt-1 rounded-none"
                                />
                            </div>
                            <div>
                                <Label>Standard:</Label>
                                <Input
                                    value={selectedData.standard || 'N/A'}
                                    readOnly
                                    className="mt-1 rounded-none"
                                />
                            </div>
                        </div>
                        {/* storeLocation */}
                        <div>
                            <Label>Store Location:</Label>
                            <Input
                                value={selectedData.storeLocation || 'N/A'}
                                readOnly
                                className="rounded-none"
                            />
                        </div>

                        <div>
                            <Label>Weight (g):</Label>
                            <Input
                                value={weight}
                                onChange={(e) => {
                                    const v = e.target.value
                                    setWeight(v)
                                }}
                                className="mt-1 rounded-none"
                                type="number"
                                min="0"
                                step="0.1"
                                placeholder="Enter weight in grams"
                            />
                        </div>

                        <div className="flex justify-end pt-3">
                            <Button
                                onClick={handlePrintClick}
                                disabled={!isFormValid()}
                                className="rounded-none bg-[#875A7B] hover:bg-[#6d4862] disabled:opacity-50"
                            >
                                {isPrinting ? (
                                    <>
                                        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        Printing...
                                    </>
                                ) : (
                                    <>
                                        <Printer className="mr-2 h-4 w-4" />
                                        Print Sticker
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}