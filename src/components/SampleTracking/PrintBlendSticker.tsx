'use client'

import { useState, useEffect } from 'react'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { usePrintStickersApiMethods } from '@/hooks/usePrintStickerApiMethods'

// QZ Tray types
declare global {
  interface Window {
    qz: any
  }
}

interface BlendStraightLineDialogProps {
  setIsGroup: any
  type:
    | 'blend'
    | 'straightLine'
    | 'blendStraightLine'
    | 'blendBalance'
    | 'BlendStraightLine'
    | 'standard'
  setType: any
  setData: any
  refNo: any
  setRefNo: any
  blendStraightLineId?: any
  open: boolean
  data: any
  qty: any
  setQty: any
  onOpenChange: (open: boolean) => void
  blendNo?: string | null
  qzReadyy: boolean
  noOfPrint: number
  user: any
}

export default function BlendStraightLineDialog({
  setIsGroup,
  setRefNo,
  refNo,
  qty,
  setQty,
  blendStraightLineId,
  setData,
  type,
  setType,
  data,
  open,
  onOpenChange,
  blendNo,
  qzReadyy,
  noOfPrint,
  user,
}: BlendStraightLineDialogProps) {
  const { getBlendById, saveStraightLine } = usePrintStickersApiMethods()
  const [blendStraightline, setBlendStraightline] = useState<any>([])
  const [isLoadingBlend, setIsLoadingBlend] = useState<boolean>(false)
  const [isPrinting, setIsPrinting] = useState(false)
  const [sampleType, setSampleType] = useState('prop')
  const [moistureType, setMoistureType] = useState('normal')
  const [weight, setWeight] = useState<any>('')
  const SPECIFIC_PRINTER_NAME = 'ZDesigner ZD230-203dpi ZPL'
  const [qzReady, setQzReady] = useState(false)
  const [qzStatus, setQzStatus] = useState('Checking QZ Tray...')
  const [weightData, setWeightData] = useState([])

  // Add to your state variables
  const [trader, setTrader] = useState('')
  const [traders, setTraders] = useState([])

  // Debug logging
  useEffect(() => {
    console.log('Dialog Debug Info:', {
      open,
      type,
      data: data,
      dataLength: Array.isArray(data) ? data.length : 'not array',
      refNo,
    })
  }, [open, type, data, refNo])

  // Add this function
  const saveStraitLine = async (selectedData: any) => {
    console.log(selectedData)
    const payload = {
      identifier: selectedData?.boxNo,
      identifier_type: 'box_number',
      weight: weight,
    }
    const response = await saveStraightLine(payload)
    return response.data.serial_number
  }

  const saveStandard = async (selectedData: any) => {
    console.log(selectedData)
    const payload = {
      identifier: selectedData?.default_code,
      identifier_type: 'box_number',
      weight: weight,
    }
    const response = await saveStraightLine(payload)
    return response.data.serial_number
  }

  useEffect(() => {
    const initQZ = async () => {
      try {
        const script = document.createElement('script')
        script.src = 'https://cdn.jsdelivr.net/npm/qz-tray@2.2.4/qz-tray.min.js'
        script.onload = async () => {
          try {
            if (window.qz) {
              await window.qz.websocket.connect()
              setQzReady(true)
              setQzStatus('QZ Tray Connected')
            }
          } catch (error) {
            console.error('QZ Tray connection failed:', error)
            setQzStatus('QZ Tray connection failed. Please install QZ Tray.')
          }
        }
        script.onerror = () => {
          setQzStatus('Failed to load QZ Tray script')
        }
        document.head.appendChild(script)
      } catch (error) {
        console.error('QZ Tray initialization error:', error)
        setQzStatus('QZ Tray initialization failed')
      }
    }

    initQZ()

    return () => {
      if (window.qz && window.qz.websocket.isActive()) {
        window.qz.websocket.disconnect()
      }
    }
  }, [])

  // Initialize data based on type
  useEffect(() => {
    setTrader(user)
    setWeight(qty)
  }, [open, blendNo, data, type, user, qty])

  useEffect(() => {
    if (Array.isArray(data)) {
      for (let i = 0; i < data.length; i++) {
        if (data[i]?.boxNo === blendStraightLineId) {
          setData(data[i])
          console.log(data[i])

          if (data[i]?.boxNo?.startsWith('B')) {
            setType('blend')
          } else {
            setType('straightLine')
          }
        }
      }
    }
  }, [open, blendNo, data, type, blendStraightLineId, setData, setType])

  const getBlendStraightline = async (selectedBlendNo: string) => {
    setIsLoadingBlend(true)
    try {
      const demoBlendStraightLine = await getBlendById(selectedBlendNo)
      setBlendStraightline(demoBlendStraightLine)
      console.log(demoBlendStraightLine)
    } catch (error) {
      console.error('Error fetching blend:', error)
    } finally {
      setIsLoadingBlend(false)
    }
  }

  const createSampleRequestPayload = (inputObject: any) => {
    return {
      identifier: inputObject.blendNo ? inputObject.blendNo : inputObject.boxNo,
      identifier_type: 'blend_no',
      weight: inputObject.weight,
    }
  }

  const saveBlendStraightline = async (selectedData: any) => {
    const payload = createSampleRequestPayload(selectedData)
    console.log(payload)
    const response = await saveStraightLine(payload)
    const newSerial = response.data.serial_number
    return newSerial
  }

  const createSampleRequestPayload1 = (inputObject: any) => {
    console.log(inputObject)
    return {
      identifier: inputObject.blendNo,
      identifier_type: 'blend_no',
      weight: weight,
    }
  }

  const saveblend = async (selectedData: any) => {
    console.log(selectedData)
    const data = createSampleRequestPayload1(selectedData)
    const response = await saveStraightLine(data)

    const newSerial = response.data.serial_number
    console.log(newSerial)
    console.log(weight)
    setWeight(0)
    return newSerial
  }

  const createSampleRequestPayload2 = (inputObject: any) => {
    console.log(inputObject)
    return {
      identifier: inputObject.lot_name,
      identifier_type: 'blend_no',
      weight: weight,
    }
  }

  const saveBlendBalance = async (selectedData: any) => {
    const data = createSampleRequestPayload2(selectedData)
    const response = await saveStraightLine(data)

    const newSerial = response.data.serial_number
    console.log(newSerial)
    console.log(weight)
    setWeight(0)
    return newSerial
  }

  const handlePrint = async (serialNumber: string) => {
    if (!qzReady) {
      alert('QZ Tray is not connected. Please install and start QZ Tray.')
      return
    }

    try {
      const currentDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
      })

      let printData: string[] = []
      let rawTextData: string[] = []

      // Generate print data based on type
      if (type === 'blend') {
        printData = [
          '^XA',
          '^FWN',
          '^PW591',
          '^LL394',
          '^CF0,28',
          '^FO10,20^GB570,360,2^FS',
          '^FO20,40^A0N,32,32^FDBlend^FS',
          `^FO448,40^A0N,18,18^CI28^FD${serialNumber}^FS`,
          '^FO10,80^GB570,2,2^FS',
          `^FO20,100^A0N,26,26^FDDate: ${currentDate}^FS`,
          `^FO20,125^A0N,26,26^FDCustomer: ${data?.customer || ''}^FS`,
          `^FO20,150^A0N,26,26^FDBlend No: ${data?.blendNo || ''}^FS`,
          `^FO20,175^A0N,26,26^FDStandard: ${data?.standard || ''}^FS`,
          `^FO20,200^A0N,26,26^FDLocation: ${data?.storeLocation || ''}^FS`,
          `^FO20,225^A0N,26,26^FDWeight: ${weight}g^FS`,
          `^FO20,250^A0N,26,26^FDRef No: ${refNo}^FS`,
          '^FO10,280^GB570,2,2^FS',
          '^FO20,285^A0N,24,24^FDDensity: _______________^FS',
          '^FO20,315^A0N,24,24^FDLast Blend No: _______________^FS',
          '^FO20,340^A0N,24,24^FDApproval No: _______________^FS',
          '^XZ',
        ]
        rawTextData = [
          `Ref ID: ${serialNumber}`,
          'Prop',
          '------------------------------------------',
          `Date: ${currentDate}`,
          `Customer: ${data?.customer || ''}`,
          `Blend No: ${data?.blendNo || ''}`,
          `C/No: ${data?.boxNo || ''}`,
          `Standard: ${data?.standard || ''}`,
          `Location: ${data?.storeLocation || ''}`,
          `Weight: ${weight}g`,
          `Ref No: ${refNo}`,
          '==========================================',
          'Density: _______________',
          'Last Blend No: _______________',
          'Approval No: _______________',
        ]
      } else if (type === 'blendBalance') {
        printData = [
          '^XA',
          '^FWN',
          '^PW591',
          '^LL394',
          '^CF0,28',
          '^FO10,20^GB570,360,2^FS',
          '^FO20,40^A0N,32,32^FDBlend Balance^FS',
          `^FO448,40^A0N,18,18^CI28^FD${serialNumber}^FS`,
          '^FO10,80^GB570,2,2^FS',
          `^FO20,100^A0N,26,26^FDDate: ${currentDate}^FS`,
          `^FO20,130^A0N,26,26^FDBlend No: ${data?.lot_name || ''}^FS`,
          `^FO20,160^A0N,26,26^FDStandard: ${data?.standard || ''}^FS`,
          `^FO20,190^A0N,26,26^FDWeight: ${weight}g^FS`,
          `^FO20,220^A0N,26,26^FDRef No: ${refNo}^FS`,
          '^XZ',
        ]
        rawTextData = [
          `Ref ID: ${serialNumber}`,
          'Blend Balance',
          '------------------------------------------',
          `Date: ${currentDate}`,
          `Blend No: ${data?.lot_name || ''}`,
          `Standard: ${data?.standard || ''}`,
          `Weight: ${weight}g`,
          `Ref No: ${refNo}`,
        ]
      } else if (type === 'straightLine') {
        printData = [
          '^XA',
          '^FWN',
          '^PW591',
          '^LL394',
          '^CF0,30',
          '^FO10,20^GB570,360,2^FS',
          '^FO20,50^A0N,32,32^FDHACCP - REC TT/HACCP/60:01^FS',
          `^FO448,50^A0N,18,18^CI28^FD${serialNumber}^FS`,
          '^FO10,90^GB570,2,2^FS',
          `^FO20,110^A0N,26,26^FDDate: ${currentDate}^FS`,
          `^FO20,140^A0N,26,26^FDInvoice: ${data?.invoiceNo || ''}^FS`,
          `^FO20,170^A0N,26,26^FDGarden: ${data?.gardenMark || ''}^FS`,
          `^FO20,200^A0N,26,26^FDGrade: ${data?.grade || ''}^FS`,
          `^FO20,230^A0N,26,26^FDBox: ${data?.boxNo || ''}^FS`,
          `^FO20,260^A0N,26,26^FDLocation: ${data?.storeLocation || ''}^FS`,
          `^FO20,290^A0N,26,26^FDTrader: ${trader}^FS`,
          `^FO20,320^A0N,26,26^FDWeight: ${weight}g^FS`,
          `^FO20,350^A0N,26,26^FDRef No: ${refNo}^FS`,
          '^XZ',
        ]
        rawTextData = [
          `HACCP - REC TT/HACCP/60:01                    ${serialNumber}`,
          '-----------------------------------------',
          `Date: ${currentDate}`,
          `Invoice: ${data?.data?.invoiceNo || ''}`,
          `Garden: ${data?.data?.gardenMark || ''}`,
          `Grade: ${data?.data?.grade || ''}`,
          `Box: ${data?.data?.boxNo || ''}`,
          `Location: ${data?.data?.storeLocation || ''}`,
          `Trader: ${trader}`,
          `Weight: ${weight}g`,
          `Ref No: ${refNo}`,
        ]
      } else if (type === 'standard') {
        printData = [
          '^XA',
          '^FWN',
          '^PW591',
          '^LL394',
          '^CF0,30',
          '^FO10,20^GB570,360,2^FS',
          '^FO20,50^A0N,32,32^FDHACCP - REC TT/HACCP/60:01^FS',
          `^FO448,50^A0N,18,18^CI28^FD${serialNumber}^FS`,
          '^FO10,90^GB570,2,2^FS',
          `^FO20,110^A0N,26,26^FDDate: ${currentDate}^FS`,
          `^FO20,140^A0N,26,26^FDCode: ${data?.default_code || ''}^FS`,
          `^FO20,170^A0N,26,26^FDName: ${data?.name || ''}^FS`,
          `^FO20,200^A0N,26,26^FDCateg Name: ${data?.categ_name || ''}^FS`,
          `^FO20,230^A0N,26,26^FDWeight: ${weight}g^FS`,
          `^FO20,260^A0N,26,26^FDRef No: ${refNo}^FS`,
          '^XZ',
        ]
        rawTextData = [
          `HACCP - REC TT/HACCP/60:01                    ${serialNumber}`,
          '-----------------------------------------',
          `Date: ${currentDate}`,
          `Code: ${data?.default_code || ''}`,
          `Name: ${data?.name || ''}`,
          `Categ Name: ${data?.categ_name || ''}`,
          `Weight: ${weight}g`,
          `Ref No: ${refNo}`,
        ]
      } else {
        // Default case - fallback to original simple format
        printData = [
          '^XA',
          '^FWN',
          '^PW591',
          '^LL394',
          '^CF0,30',
          '^FO10,20^GB570,360,2^FS',
          '^FO20,50^A0N,32,32^FDHACCP - REC TT/HACCP/60:01^FS',
          `^FO448,50^A0N,18,18^CI28^FD${serialNumber}^FS`,
          '^FO10,90^GB570,2,2^FS',
          `^FO20,110^A0N,26,26^FDDate: ${currentDate}^FS`,
          `^FO20,140^A0N,26,26^FDType: ${type}^FS`,
          `^FO20,170^A0N,26,26^FDWeight: ${weight}g^FS`,
          `^FO20,200^A0N,26,26^FDRef No: ${refNo}g^FS`,
          '^XZ',
        ]
        rawTextData = [
          `HACCP - REC TT/HACCP/60:01                    ${serialNumber}`,
          '-----------------------------------------',
          `Date: ${currentDate}`,
          `Type: ${type}`,
          `Weight: ${weight}g`,
          `Ref No: ${refNo}`,
        ]
      }

      const config = window.qz.configs.create(SPECIFIC_PRINTER_NAME)

      // Print multiple copies
      let successCount = 0
      let errorCount = 0

      for (let i = 0; i < noOfPrint; i++) {
        try {
          await window.qz.print(config, printData)
          successCount++

          if (i < noOfPrint - 1) {
            await new Promise((resolve) => setTimeout(resolve, 100))
          }
        } catch (zplError) {
          console.warn(
            `ZPL printing failed for copy ${i + 1}, trying raw text fallback:`,
            zplError,
          )
          try {
            await window.qz.print(config, [
              {
                type: 'raw',
                format: 'plain',
                data: rawTextData.join('\n'),
              },
            ])
            successCount++

            if (i < noOfPrint - 1) {
              await new Promise((resolve) => setTimeout(resolve, 100))
            }
          } catch (rawError) {
            console.error(
              `Raw text printing also failed for copy ${i + 1}:`,
              rawError,
            )
            errorCount++
          }
        }
      }

      if (successCount === noOfPrint) {
        alert(`All ${noOfPrint} sticker(s) printed successfully!`)
      } else if (successCount > 0) {
        alert(
          `${successCount} out of ${noOfPrint} stickers printed successfully. ${errorCount} failed.`,
        )
      } else {
        alert('All prints failed!')
      }

      setWeight('')
      setTrader('')
      setData('')
      onOpenChange(false)
    } catch (error: any) {
      console.error('Print error:', error)
      alert('Print failed: ' + error.message)
    }
  }

  const handlePrintMultiple = async (blendStraightlineItems: any[]) => {
    console.log(blendStraightlineItems.length)
    if (!qzReady) {
      alert('QZ Tray is not connected. Please install and start QZ Tray.')
      return
    }

    try {
      const currentDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: '2-digit',
      })

      const config = window.qz.configs.create(SPECIFIC_PRINTER_NAME)

      let totalSuccessCount = 0
      let totalErrorCount = 0

      for (
        let itemIndex = 0;
        itemIndex < blendStraightlineItems.length;
        itemIndex++
      ) {
        const item = blendStraightlineItems[itemIndex]
        const serialNumber = await saveBlendStraightline(item)

        let printData: string[] = []
        let rawTextData: string[] = []

        printData = [
          '^XA',
          '^FWN',
          '^PW591',
          '^LL394',
          '^CF0,30',
          '^FO10,20^GB570,360,2^FS',
          '^FO20,50^A0N,32,32^FDHACCP - REC TT/HACCP/60:01^FS',
          `^FO448,50^A0N,18,18^CI28^FD${serialNumber}^FS`,
          '^FO10,90^GB570,2,2^FS',
          `^FO20,110^A0N,26,26^FDDate: ${currentDate}^FS`,
          `^FO20,140^A0N,26,26^FDInvoice: ${item.invoiceNo}^FS`,
          `^FO20,170^A0N,26,26^FDGarden: ${item.gardenMark}^FS`,
          `^FO20,200^A0N,26,26^FDGrade: ${item.grade}^FS`,
          `^FO20,230^A0N,26,26^FDBox: ${item.boxNo}^FS`,
          `^FO20,260^A0N,26,26^FDLocation: ${item.storeLocation}^FS`,
          `^FO20,290^A0N,26,26^FDBlend Number: ${item.blendNo}^FS`,
          `^FO20,320^A0N,26,26^FDWeight: ${item.weight}g^FS`,
          '^XZ',
        ]

        rawTextData = [
          `HACCP - REC TT/HACCP/60:01                    ${serialNumber}`,
          '-----------------------------------------',
          `Date: ${currentDate}`,
          `Invoice: ${item.invoiceNo}`,
          `Garden: ${item.gardenMark}`,
          `Grade: ${item.grade}`,
          `Box: ${item.boxNo}`,
          `Blend Number: ${item.blendNo}`,
          `Weight: ${item.weight}g`,
        ]

        for (let copyIndex = 0; copyIndex < noOfPrint; copyIndex++) {
          try {
            await window.qz.print(config, printData)
            totalSuccessCount++

            if (
              copyIndex < noOfPrint - 1 ||
              itemIndex < blendStraightlineItems.length - 1
            ) {
              await new Promise((resolve) => setTimeout(resolve, 100))
            }
          } catch (zplError) {
            console.warn(
              `ZPL printing failed for item ${itemIndex + 1}, copy ${copyIndex + 1}, trying raw text fallback:`,
              zplError,
            )
            try {
              await window.qz.print(config, [
                {
                  type: 'raw',
                  format: 'plain',
                  data: rawTextData.join('\n'),
                },
              ])
              totalSuccessCount++

              if (
                copyIndex < noOfPrint - 1 ||
                itemIndex < blendStraightlineItems.length - 1
              ) {
                await new Promise((resolve) => setTimeout(resolve, 100))
              }
            } catch (rawError) {
              console.error(
                `Raw text printing also failed for item ${itemIndex + 1}, copy ${copyIndex + 1}:`,
                rawError,
              )
              totalErrorCount++
            }
          }
        }
      }

      const totalExpected = blendStraightlineItems.length * noOfPrint
      console.log(totalExpected)
      console.log(noOfPrint)
      if (totalSuccessCount === totalExpected) {
        alert(`All ${totalExpected} stickers printed successfully!`)
      } else if (totalSuccessCount > 0) {
        alert(
          `${totalSuccessCount} out of ${totalExpected} stickers printed successfully. ${totalErrorCount} failed.`,
        )
      } else {
        alert('All prints failed!')
      }

      setTrader('')
      setData('')
      setRefNo('')
      setIsGroup(false)
      onOpenChange(false)
      setBlendStraightline([])
    } catch (error: any) {
      console.error('Print error:', error)
      alert('Print failed: ' + error.message)
    }
  }

  const handleWeightChange = (index: number, newWeight: string) => {
    const newData = [...blendStraightline]
    newData[index].weight = newWeight
    setBlendStraightline(newData)
  }

  const isFormValid = () => {
    // Simplified validation - just check if QZ is ready and not printing
    if (type === 'BlendStraightLine' || type === 'blendStraightLine') {
      return qzReady && !isPrinting
    } else {
      return qzReady && !isPrinting && weight && parseFloat(weight) > 0
    }
  }

  // Render dialog content based on type using if-else
  let dialogContent: any = null
  let dialogTitle: any = 'Dialog'
  let dialogMaxWidth: any = 'max-w-lg'

  // Handle BlendStraightLine type (both cases)
  if (type === 'BlendStraightLine' || type === 'blendStraightLine') {
    // console.log('Rendering BlendStraightLine dialog content')
    dialogTitle = `Blend Details: ${refNo}`
    dialogMaxWidth = 'max-w-4xl'

    // Always set content, even if data is empty
    if (data && Array.isArray(data) && data.length > 0) {
      // console.log('Data available, rendering table with', data.length, 'items')
      dialogContent = (
        <div className="space-y-4 pb-4">
          <div className="rounded-none border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-left">Box No</TableHead>
                  <TableHead className="text-left">Garden Mark</TableHead>
                  <TableHead className="text-left">Grade</TableHead>
                  <TableHead className="text-left">Lot No</TableHead>
                  <TableHead className="text-left">Invoice No</TableHead>
                  <TableHead className="text-left">Location</TableHead>
                  <TableHead className="w-28 text-left">Weight (g)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item: any, index: any) => (
                  <TableRow
                    key={`blend-${index}-${item.boxNo || index}`}
                    className={
                      item.boxNo?.startsWith('B')
                        ? 'bg-green-100 hover:bg-green-200'
                        : ''
                    }
                  >
                    <TableCell className="font-medium">
                      {item.boxNo || '-'}
                    </TableCell>
                    <TableCell className="font-medium">
                      {item.gardenMark || '-'}
                    </TableCell>
                    <TableCell className="font-medium">
                      {item.grade || '-'}
                    </TableCell>
                    <TableCell className="font-medium">
                      {item.lotNo || '-'}
                    </TableCell>
                    <TableCell className="font-medium">
                      {item.invoiceNo || '-'}
                    </TableCell>
                    <TableCell>{item.storeLocation || '_'}</TableCell>
                    <TableCell>{item.weight || '_'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button
              onClick={async () => {
                console.log('Print button clicked')
                console.log('Current data for printing:', data)

                setIsPrinting(true)

                try {
                  console.log('Calling handlePrintMultiple with:', data)
                  await handlePrintMultiple(data)
                  console.log('Print successful, closing dialog')
                } catch (error) {
                  console.error('Print error:', error)
                  alert('Some problem occurred while printing')
                } finally {
                  setIsPrinting(false)
                }
              }}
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
      )
    } else {
      // console.log(
      //   'No data available for BlendStraightLine, showing empty state',
      // )
      dialogContent = (
        <div className="p-8 text-center">
          <p className="text-lg text-gray-500">No blend data available</p>
          <p className="mt-2 text-sm text-gray-400">
            Please ensure data is loaded before opening this dialog.
          </p>
        </div>
      )
    }
  } else if (type === 'blend') {
    dialogTitle = 'Blend Details'
    dialogMaxWidth = 'max-w-lg'

    if (data) {
      dialogContent = (
        <div className="space-y-3">
          <div className="grid grid-cols-2">
            <div>
              <Label>No of Prints:</Label>
              <Input value={noOfPrint} readOnly className="mt-1 rounded-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Customer:</Label>
              <Input
                value={data?.customer || ''}
                readOnly
                className="mt-1 rounded-none"
              />
            </div>
            <div>
              <Label>Blend No:</Label>
              <Input
                value={data?.blendNo || ''}
                readOnly
                className="mt-1 rounded-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>R/No:</Label>
              <Input
                value={data?.boxNo || ''}
                readOnly
                className="mt-1 rounded-none"
              />
            </div>
            <div>
              <Label>Standard:</Label>
              <Input
                value={data?.standard || ''}
                readOnly
                className="mt-1 rounded-none"
              />
            </div>
          </div>

          <div>
            <Label>Store Location:</Label>
            <Input
              value={data?.storeLocation || ''}
              readOnly
              className="rounded-none"
            />
          </div>

          <div>
            <Label>Weight:</Label>
            <Input
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="mt-1 rounded-none"
              placeholder="Enter weight"
            />
          </div>

          <div className="flex justify-end pt-3">
            <Button
              onClick={() => {
                setIsPrinting(true)
                saveblend(data)
                  .then((newSerial) => handlePrint(newSerial))
                  .catch((error) => console.error('Error saving blend:', error))
                  .finally(() => setIsPrinting(false))
              }}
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
      )
    }
  } else if (type === 'blendBalance') {
    dialogTitle = 'Blend Balance Details'
    dialogMaxWidth = 'max-w-lg'

    if (data) {
      dialogContent = (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Blend No:</Label>
              <Input
                value={data?.lot_name || ''}
                readOnly
                className="mt-1 rounded-none"
              />
            </div>

            <div>
              <Label>No of Prints:</Label>
              <Input value={noOfPrint} readOnly className="mt-1 rounded-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Weight:</Label>
              <Input
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="mt-1 rounded-none"
                placeholder="Enter weight"
              />
            </div>
            <div>
              <Label>Standard:</Label>
              <Input
                value={data?.standard || ''}
                readOnly
                className="mt-1 rounded-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <Button
              onClick={() => {
                setIsPrinting(true)
                saveBlendBalance(data)
                  .then((newSerial) => handlePrint(newSerial))
                  .catch((error) =>
                    console.error('Error saving blend balance:', error),
                  )
                  .finally(() => setIsPrinting(false))
              }}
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
      )
    }
  } else if (type === 'straightLine') {
    dialogTitle = 'Strait Line Details'
    dialogMaxWidth = 'max-w-md'

    if (data) {
      dialogContent = (
        <div className="space-y-4">
          <div className="w-full">
            <Label>Trader :</Label>
            <Input
              type="text"
              value={trader}
              readOnly
              className="w-full rounded-none border border-gray-300 bg-gray-100"
            />
          </div>

          <div>
            <Label>Invoice No:</Label>
            <Input value={data?.invoiceNo} readOnly className="rounded-none" />
          </div>

          <div>
            <Label>Store Location:</Label>
            <Input
              value={data?.storeLocation}
              readOnly
              className="rounded-none"
            />
          </div>

          <div>
            <Label>Garden Mark:</Label>
            <Input value={data?.gardenMark} readOnly className="rounded-none" />
          </div>

          <div>
            <Label>Grade:</Label>
            <Input value={data?.grade} readOnly className="rounded-none" />
          </div>

          <div>
            <Label>Box No:</Label>
            <Input value={data?.boxNo} readOnly className="rounded-none" />
          </div>

          <div>
            <Label>Weight:</Label>
            <Input
              value={weight}
              onChange={(e) => {
                const v = e.target.value
                setWeight(v)
              }}
              className="rounded-none"
              placeholder="Enter weight"
            />
          </div>

          <div className="flex w-full justify-end pt-4">
            <Button
              onClick={async () => {
                setIsPrinting(true)
                try {
                  const newSerial = await saveStraitLine(data)
                  handlePrint(newSerial)
                } catch (error) {
                  console.log('Some error occurred')
                } finally {
                  setIsPrinting(false)
                }
              }}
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
      )
    }
  } else if (type === 'standard') {
    dialogTitle = 'Standards Details'
    dialogMaxWidth = 'max-w-md'

    if (data) {
      dialogContent = (
        <div className="space-y-4">
          <div className="w-full">
            <Label>Code :</Label>
            <Input
              type="text"
              value={data?.default_code}
              readOnly
              className="w-full rounded-none border border-gray-300 bg-gray-100"
            />
          </div>

          <div>
            <Label>Name:</Label>
            <Input value={data?.name} readOnly className="rounded-none" />
          </div>

          <div>
            <Label>category:</Label>
            <Input value={data?.categ_name} readOnly className="rounded-none" />
          </div>

          <div>
            <Label>Weight:</Label>
            <Input
              readOnly
              value={weight}
              onChange={(e) => {
                const v = e.target.value
                setWeight(v)
              }}
              className="rounded-none"
              placeholder="Enter weight"
            />
          </div>

          <div>
            <Label>Ref No:</Label>
            <Input value={refNo} readOnly className="rounded-none" />
          </div>

          <div className="flex w-full justify-end pt-4">
            <Button
              onClick={async () => {
                setIsPrinting(true)
                try {
                  const newSerial = await saveStandard(data)
                  handlePrint(newSerial)
                } catch (error) {
                  console.log('Some error occurred')
                } finally {
                  setIsPrinting(false)
                }
              }}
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
      )
    }
  }

  // Always render the dialog, but content will be null if type doesn't match
  if (!dialogContent) {
    console.log('No dialog content set for type:', type)
    dialogContent = (
      <div className="p-4 text-center text-gray-500">
        <p>No content available for type: {type}</p>
        <p className="mt-2 text-sm">Data: {JSON.stringify(data)}</p>
      </div>
    )
  }

  // console.log(
  //   'Final render - Open:',
  //   open,
  //   'Type:',
  //   type,
  //   'Content exists:',
  //   !!dialogContent,
  // )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`max-h-[90vh] w-full ${dialogMaxWidth} overflow-y-auto rounded-none`}
      >
        <DialogHeader>
          <DialogTitle className="text-[#875A7B]">{dialogTitle}</DialogTitle>
        </DialogHeader>

        {isLoadingBlend ? (
          <div className="p-4 text-center text-lg text-gray-500">Wait...</div>
        ) : (
          dialogContent
        )}
      </DialogContent>
    </Dialog>
  )
}
