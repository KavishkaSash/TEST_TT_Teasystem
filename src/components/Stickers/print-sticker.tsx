'use client'

import { useState, useMemo, useEffect } from 'react'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { usePrintStickersApiMethods } from '@/hooks/usePrintStickerApiMethods'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

// QZ Tray types
declare global {
  interface Window {
    qz: any
  }
}
export default function PrintSticker() {
  const {
    getLines,
    saveStraightLine,
    getBlendBalance,
    getTraders,
    getBlendById,
    searchBlendsByNumber,
  } = usePrintStickersApiMethods()
  const [selectedType, setSelectedType] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedData, setSelectedData] = useState<any>(null)
  const [blendLots, setBlendLots] = useState<any>([])
  const [lineLots, setLineLots] = useState<any>([])
  const [blendBalance, setBlendBalance] = useState<any>([])
  const [blendStraightline, setBlendStraightline] = useState<any>([])
  const [sampleType, setSampleType] = useState('prop')
  const [qzReady, setQzReady] = useState(false)
  const [qzStatus, setQzStatus] = useState('Checking QZ Tray...')
  const [Weight, setWeight] = useState<any>(0)
  const [lineWeights, setLineWeights] = useState<any>([])
  const [moistureType, setMoistureType] = useState('')
  const SPECIFIC_PRINTER_NAME = 'ZDesigner ZD230-203dpi ZPL'
  const [isPrinting, setIsPrinting] = useState(false)
  const [noOfPrint, setNoOfPrint] = useState<any>(1)
  const [trader, setTrader] = useState<string>('')
  const [traders, setTraders] = useState<any[]>([])
  const [isLoadingBlend, setIsLoadingBlend] = useState<boolean>(false)

  useEffect(() => {
      const fetchData = async () => {
        const demoLines = await getLines()
        setLineLots(Array.isArray(demoLines) ? demoLines : [])

        const demoBalance = await getBlendBalance()
        setBlendBalance(Array.isArray(demoBalance) ? demoBalance : [])

        const demoTraders: any = await getTraders()
        setTraders(Array.isArray(demoTraders) ? demoTraders : [])
      }

      fetchData()
    }, [])

  // Search blends from server when searchQuery changes for blend types
  useEffect(() => {
    const isBlendType = selectedType === 'blend' || selectedType === 'blendStraightline'
    if (!isBlendType || !searchQuery) {
      setBlendLots([])
      return
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const results = await searchBlendsByNumber(searchQuery)
        setBlendLots(Array.isArray(results) ? results : [])
      } catch (error) {
        console.error('Blend search failed:', error)
        setBlendLots([])
      }
    }, 300)

    return () => clearTimeout(delayDebounce)
  }, [searchQuery, selectedType])

    
  useEffect(() => {
    if (blendLots.length > 0) {
      console.log('Updated blendLots from state:', blendLots) // ✅ logs new state
    }
  }, [blendLots])

  // Live search results
  const searchResults = useMemo(() => {
      if (!selectedType || !searchQuery) return []

      const dataSource =
        selectedType === 'strait-line'
          ? lineLots
          : selectedType === 'blend-balance'
            ? blendBalance
            : selectedType === 'blendStraightline'
              ? blendLots
              : blendLots

      // ✅ Add defensive check to ensure it's an array
      if (!Array.isArray(dataSource)) {
        console.warn('dataSource is not an array:', dataSource)
        return []
      }

      return dataSource
        .filter((item: any) => {
          if (selectedType === 'blend') {
            return item?.blendNo?.toString().includes(searchQuery)
          } else if (selectedType === 'strait-line') {
            return item?.boxNo?.toString().includes(searchQuery)
          } else if (selectedType === 'blend-balance') {
            return item?.lot_name?.toString().includes(searchQuery)
          } else {
            return (
              item?.boxNo?.toString().includes(searchQuery) ||
              item?.blendNo?.toString().includes(searchQuery)
            )
          }
        })
        .slice(0, 20)
    }, [selectedType, searchQuery, blendLots, lineLots, blendBalance])  // ✅ Add all dependencies
  // Initialize QZ Tray
  useEffect(() => {
    const initQZ = async () => {
      try {
        // Load QZ Tray script
        const script = document.createElement('script')
        script.src = 'https://cdn.jsdelivr.net/npm/qz-tray@2.2.4/qz-tray.min.js'
        script.onload = async () => {
          try {
            if (window.qz) {
              await window.qz.websocket.connect()
              setQzReady(true)
              setQzStatus('QZ Tray Connected')
              // await fetchPrinters()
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

  const handleSelectResult = (item: any) => {
    if (selectedType === 'blendStraightline') {
      getBlendStraightline(item.blendNo)
    }
    console.log('start')

    setSelectedData(item)
    setSearchQuery(item.boxNo)
    setDialogOpen(true)
  }

  const createSampleRequestPayload = (inputObject: any) => {
    console.log(inputObject)
    //straight line
    return {
      identifier: inputObject.boxNo,
      identifier_type: 'box_number',
      weight: Weight,
    }
  }

  const createSampleRequestPayload1 = (inputObject: any) => {
    console.log(inputObject)
    //Blend
    return {
      identifier: inputObject.blendNo,
      identifier_type: 'blend_no',
      weight: Weight,
    }
  }

  const createSampleRequestPayload2 = (inputObject: any) => {
    console.log(inputObject)
    //Blend
    return {
      identifier: inputObject.lot_name, // change this blendBalance
      identifier_type: 'blend_no',
      weight: Weight,
    }
  }

  const createSampleRequestPayload3 = (inputObject: any) => {
    console.log(inputObject)

    return {
      identifier: inputObject?.blendNo,
      identifier_type: 'blend_no',
      weight: inputObject.weight,
    }
  }

  const handlePrint = async (serialNumber: any) => {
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

      // Generate print data based on selectedType
      if (selectedType === 'strait-line') {
        console.log(serialNumber)
        printData = [
          '^XA',
          '^FWN', // Normal orientation (landscape, no rotation)
          '^PW591', // Width in dots (landscape width)
          '^LL394', // Label length
          '^CF0,30', // Font size default
          '^FO10,20^GB570,360,2^FS', // Border with margin
          '^FO20,50^A0N,32,32^FDHACCP - REC TT/HACCP/60:01^FS', // Topic left aligned
          `^FO448,50^A0N,18,18^CI28^FD${serialNumber}^FS`, // Serial number right aligned with lighter color
          '^FO10,90^GB570,2,2^FS', // Horizontal line (moved down)
          `^FO20,110^A0N,26,26^FDDate: ${currentDate}^FS`, // Moved down
          `^FO20,140^A0N,26,26^FDInvoice: ${selectedData.invoiceNo}^FS`,
          `^FO20,170^A0N,26,26^FDGarden: ${selectedData.gardenMark}^FS`,
          `^FO20,200^A0N,26,26^FDGrade: ${selectedData.grade}^FS`,
          `^FO20,230^A0N,26,26^FDBox: ${selectedData.boxNo}^FS`,
          `^FO20,260^A0N,26,26^FDLocation: ${selectedData.storeLocation}^FS`,
          `^FO20,290^A0N,26,26^FDTrader: ${trader}^FS`,
          `^FO20,320^A0N,26,26^FDWeight: ${Weight}g^FS`,
          '^XZ',
        ]
        rawTextData = [
          `HACCP - REC TT/HACCP/60:01                    ${serialNumber}`, // Topic and serial on same line
          '-----------------------------------------',
          `Date: ${currentDate}`,
          `Invoice: ${selectedData.invoiceNo}`,
          `Garden: ${selectedData.gardenMark}`,
          `Grade: ${selectedData.grade}`,
          `Box: ${selectedData.boxNo}`,
          `Trader: ${trader}`,
          `Weight: ${Weight}`,
        ]
      } else if (selectedType === 'blend-balance') {
        console.log(serialNumber)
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
          `^FO20,130^A0N,26,26^FDBlend No: ${selectedData.lot_name}^FS`,
          `^FO20,160^A0N,26,26^FDStandard: ${selectedData.standard}^FS`,
          `^FO20,190^A0N,26,26^FDWeight: ${Weight}g^FS`,
          '^XZ',
        ]
        rawTextData = [
          `Ref ID: ${serialNumber}`, // Added reference ID to raw text
          'Blend Balance',
          '------------------------------------------',
          `Date: ${currentDate}`,
          `Blend No: ${selectedData.lot_name}`,
          `Standard: ${selectedData.standard}`,
          `Weight: ${Weight}`,
        ]
      } else if (sampleType === 'prop') {
        console.log(serialNumber)
        printData = [
          '^XA',
          '^FWN',
          '^PW591',
          '^LL394',
          '^CF0,28',
          '^FO10,20^GB570,360,2^FS',
          '^FO20,40^A0N,32,32^FDProp^FS',
          `^FO448,40^A0N,18,18^CI28^FD${serialNumber}^FS`,
          '^FO10,80^GB570,2,2^FS',
          `^FO20,100^A0N,26,26^FDDate: ${currentDate}^FS`,
          `^FO20,125^A0N,26,26^FDCustomer: ${selectedData.customer}^FS`,
          `^FO20,150^A0N,26,26^FDBlend No: ${selectedData.blendNo}^FS`,
          `^FO20,175^A0N,26,26^FDC/No: ${selectedData.salesQuotationNo}^FS`,
          `^FO20,200^A0N,26,26^FDStandard: ${selectedData.standard}^FS`,
          `^FO20,225^A0N,26,26^FDLocation: ${selectedData.storeLocation}^FS`,
          `^FO20,250^A0N,26,26^FDWeight: ${Weight}g^FS`,
          '^FO10,278^GB570,2,2^FS',
          '^FO20,285^A0N,24,24^FDDensity: _______________^FS',
          '^FO20,315^A0N,24,24^FDLast Blend No: _______________^FS',
          '^FO20,340^A0N,24,24^FDApproval No: _______________^FS',
          '^XZ',
        ]
        rawTextData = [
          `Ref ID: ${serialNumber}`, // Added reference ID to raw text
          'Prop',
          '------------------------------------------',
          `Date: ${currentDate}`,
          `Customer: ${selectedData.customer}`,
          `Blend No: ${selectedData.blendNo}`,
          `C/No: ${selectedData.salesQuotationNo}`,
          `Standard: ${selectedData.standard}`,
          `Weight: ${Weight}`,
          '==========================================',
          'Density: _______________',
          'Last Blend No: _______________',
          'Approval No: _______________',
        ]
      } else if (sampleType === 'final') {
        console.log(serialNumber)
        printData = [
          '^XA',
          '^FWN',
          '^PW591',
          '^LL394',
          '^CF0,28',
          '^FO10,20^GB570,360,2^FS',
          '^FO20,40^A0N,32,32^FDProp/Final^FS',
          `^FO448,40^A0N,18,18^CI28^FD${serialNumber}^FS`,
          '^FO10,80^GB570,2,2^FS',
          `^FO20,100^A0N,26,26^FDDate: ${currentDate}^FS`,
          `^FO20,125^A0N,26,26^FDCustomer: ${selectedData.customer}^FS`,
          `^FO20,150^A0N,26,26^FDBlend No: ${selectedData.blendNo}^FS`,
          `^FO20,175^A0N,26,26^FDC/No: ${selectedData.salesQuotationNo}^FS`,
          `^FO20,200^A0N,26,26^FDStandard: ${selectedData.standard}^FS`,
          `^FO20,225^A0N,26,26^FDLocation: ${selectedData.storeLocation}^FS`,
          `^FO20,250^A0N,26,26^FDWeight: ${Weight}g^FS`,
          '^FO10,278^GB570,2,2^FS',
          '^FO20,285^A0N,24,24^FDDensity: _______________^FS',
          '^FO20,315^A0N,24,24^FDLast Blend No: _______________^FS',
          '^FO20,340^A0N,24,24^FDApproval No: _______________^FS',
          '^XZ',
        ]
        rawTextData = [
          `Ref ID: ${serialNumber}`, // Added reference ID to raw text
          'Final',
          '------------------------------------------',
          `Date: ${currentDate}`,
          `Customer: ${selectedData.customer}`,
          `Blend No: ${selectedData.blendNo}`,
          `C/No: ${selectedData.salesQuotationNo}`,
          `Standard: ${selectedData.standard}`,
          `Weight: ${Weight}`,
          '==========================================',
          'Density: _______________',
          'Last Blend No: _______________',
          'Approval No: _______________',
        ]
      } else if (sampleType === 'moisture') {
        console.log(serialNumber)

        if (moistureType === 'prop-final') {
          printData = [
            '^XA',
            '^FWN',
            '^PW591',
            '^LL394',
            '^CF0,28',
            '^FO10,20^GB570,360,2^FS',
            '^FO20,40^A0N,32,32^FDHACCP - Moistur^FS',
            `^FO448,40^A0N,18,18^CI28^FD${serialNumber}^FS`,
            '^FO20,80^A0N,30,30^FDInspection - [Prop/Final] ^FS',
            '^FO10,110^GB570,2,2^FS',
            `^FO20,130^A0N,26,26^FDDate: ${currentDate}^FS`,
            `^FO20,160^A0N,26,26^FDCustomer: ${selectedData.customer}^FS`,
            `^FO20,190^A0N,26,26^FDBlend No: ${selectedData.blendNo}^FS`,
            `^FO20,220^A0N,26,26^FDR/No: ${selectedData.salesQuotationNo}^FS`,
            `^FO20,250^A0N,26,26^FDStandard: ${selectedData.standard}^FS`,
            `^FO20,280^A0N,26,26^FDLocation: ${selectedData.storeLocation}^FS`,
            `^FO20,310^A0N,26,26^FDWeight: ${Weight}g ^FS`,
            '^XZ',
          ]
          rawTextData = [
            `Ref ID: ${serialNumber}`, // Added reference ID to raw text
            'HACCP - Moistur',
            'Inspection - [Prop/Final]',
            '------------------------------------------',
            `Date: ${currentDate}`,
            `Customer: ${selectedData.customer}`,
            `Blend No: ${selectedData.blendNo}`,
            `R/No: ${selectedData.salesQuotationNo}`,
            `Standard: ${selectedData.standard}`,
          ]
        } else {
          printData = [
            '^XA',
            '^FWN',
            '^PW591',
            '^LL394',
            '^CF0,28',
            '^FO10,20^GB570,360,2^FS',
            '^FO20,40^A0N,32,32^FDHACCP - Moistur^FS',
            `^FO448,40^A0N,18,18^CI28^FD${serialNumber}^FS`,
            '^FO20,80^A0N,30,30^FDInspection - Prop^FS',
            '^FO10,110^GB570,2,2^FS',
            `^FO20,130^A0N,26,26^FDDate: ${currentDate}^FS`,
            `^FO20,160^A0N,26,26^FDCustomer: ${selectedData.customer}^FS`,
            `^FO20,190^A0N,26,26^FDBlend No: ${selectedData.blendNo}^FS`,
            `^FO20,220^A0N,26,26^FDR/No: ${selectedData.salesQuotationNo}^FS`,
            `^FO20,250^A0N,26,26^FDStandard: ${selectedData.standard}^FS`,
            `^FO20,280^A0N,26,26^FDLocation: ${selectedData.storeLocation}^FS`,
            `^FO20,310^A0N,26,26^FDWeight: ${Weight}g ^FS`,
            '^XZ',
          ]
          rawTextData = [
            `Ref ID: ${serialNumber}`, // Added reference ID to raw text
            'HACCP - Moistur',
            'Inspection - Prop',
            '------------------------------------------',
            `Date: ${currentDate}`,
            `Customer: ${selectedData.customer}`,
            `Blend No: ${selectedData.blendNo}`,
            `R/No: ${selectedData.salesQuotationNo}`,
            `Standard: ${selectedData.standard}`,
          ]
        }
      }

      const config = window.qz.configs.create(SPECIFIC_PRINTER_NAME)

      // Print multiple copies
      let successCount = 0
      let errorCount = 0

      for (let i = 0; i < noOfPrint; i++) {
        try {
          // Try ZPL print first
          await window.qz.print(config, printData)
          successCount++

          // Add a small delay between prints to avoid overwhelming the printer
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
                data: rawTextData.join('\n'), // Use line breaks for fallback
              },
            ])
            successCount++

            // Add a small delay between prints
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

      // Show appropriate success/error message
      if (successCount === noOfPrint) {
        alert(`All ${noOfPrint} stickers printed successfully!`)
      } else if (successCount > 0) {
        alert(
          `${successCount} out of ${noOfPrint} stickers printed successfully. ${errorCount} failed.`,
        )
      } else {
        alert('All prints failed!')
      }

      setNoOfPrint(1)
      setTrader('')
      setSearchQuery('')
      setDialogOpen(false)
    } catch (error: any) {
      console.error('Print error:', error)
      alert('Print failed: ' + error.message)
    }
  }

  const handlePrintMultiple = async (blendStraightlineItems: any[]) => {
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

      // Process each item in the blendStraightline array
      for (
        let itemIndex = 0;
        itemIndex < blendStraightlineItems.length;
        itemIndex++
      ) {
        const item = blendStraightlineItems[itemIndex]

        // Generate serial number for this item (you might want to modify this logic)
        const serialNumber = await saveBlendStraightline(item) // Or however you generate serial numbers

        let printData: string[] = []
        let rawTextData: string[] = []

        // Generate print data for blendStraightline type
        printData = [
          '^XA',
          '^FWN', // Normal orientation (landscape, no rotation)
          '^PW591', // Width in dots (landscape width)
          '^LL394', // Label length
          '^CF0,30', // Font size default
          '^FO10,20^GB570,360,2^FS', // Border with margin
          '^FO20,50^A0N,32,32^FDHACCP - REC TT/HACCP/60:01^FS', // Topic left aligned
          `^FO448,50^A0N,18,18^CI28^FD${serialNumber}^FS`, // Serial number right aligned
          '^FO10,90^GB570,2,2^FS', // Horizontal line
          `^FO20,110^A0N,26,26^FDDate: ${currentDate}^FS`,
          `^FO20,140^A0N,26,26^FDInvoice: ${item.invoiceNo}^FS`,
          `^FO20,170^A0N,26,26^FDGarden: ${item.gardenMark}^FS`,
          `^FO20,200^A0N,26,26^FDGrade: ${item.grade}^FS`,
          `^FO20,230^A0N,26,26^FDBox: ${item.boxNo}^FS`, // Use item-specific box number
          `^FO20,260^A0N,26,26^FDLocation: ${item.storeLocation}^FS`,
          `^FO20,290^A0N,26,26^FDBlend Number: ${item.blendNo}^FS`,
          `^FO20,320^A0N,26,26^FDWeight: ${item.weight}g^FS`, // Use item-specific weight
          '^XZ',
        ]

        rawTextData = [
          `HACCP - REC TT/HACCP/60:01                    ${serialNumber}`,
          '-----------------------------------------',
          `Date: ${currentDate}`,
          `Invoice: ${item.invoiceNo}`,
          `Garden: ${item.gardenMark}`,
          `Grade: ${item.grade}`,
          `Box: ${item.boxNo}`, // Use item-specific box number
          `Blend Number: ${item.blendNo}`,
          `Weight: ${item.weight}g`, // Use item-specific weight
        ]

        // Print copies for this item
        for (let copyIndex = 0; copyIndex < noOfPrint; copyIndex++) {
          try {
            // Try ZPL print first
            await window.qz.print(config, printData)
            totalSuccessCount++

            // Add delay between prints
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

              // Add delay between prints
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

      // Show appropriate success/error message
      const totalExpected = blendStraightlineItems.length * noOfPrint
      if (totalSuccessCount === totalExpected) {
        alert(`All ${totalExpected} stickers printed successfully!`)
      } else if (totalSuccessCount > 0) {
        alert(
          `${totalSuccessCount} out of ${totalExpected} stickers printed successfully. ${totalErrorCount} failed.`,
        )
      } else {
        alert('All prints failed!')
      }

      setNoOfPrint(1)
      setTrader('')
      setSearchQuery('')
      setDialogOpen(false)
      setBlendStraightline([])
    } catch (error: any) {
      console.error('Print error:', error)
      alert('Print failed: ' + error.message)
    }
  }

  const saveStraitLine = async (selectedData: any) => {
    const data = createSampleRequestPayload(selectedData)
    const response = await saveStraightLine(data)

    const newSerial = response.data.serial_number
    console.log(newSerial)
    console.log(Weight)
    setWeight(0)
    return newSerial
  }

  const saveblend = async (selectedData: any) => {
    const data = createSampleRequestPayload1(selectedData)
    const response = await saveStraightLine(data)

    const newSerial = response.data.serial_number
    console.log(newSerial)
    console.log(Weight)
    setWeight(0)
    return newSerial
  }

  const saveBlendBalance = async (selectedData: any) => {
    const data = createSampleRequestPayload2(selectedData)
    const response = await saveStraightLine(data)

    const newSerial = response.data.serial_number
    console.log(newSerial)
    console.log(Weight)
    setWeight(0)
    return newSerial
  }

  const saveBlendStraightline = async (selectedData: any) => {
    console.log(selectedData)
    const data = createSampleRequestPayload3(selectedData)
    console.log(data)
    const response = await saveStraightLine(data)
    const newSerial = response.data.serial_number
    console.log(newSerial)
    return newSerial
  }

  const getBlendStraightline = async (selectedData: any) => {
    setIsLoadingBlend(true)

    try {
      const demoBlendStraightLine = await getBlendById(selectedData)
      setBlendStraightline(demoBlendStraightLine)
      console.log(blendStraightline)
    } catch (error) {
      console.error('Error fetching blend:')
    } finally {
      setIsLoadingBlend(false)
    }
  }

  return (
    <div className="max-h-screen">
      {/* Header with full width colored background */}
      <div className="w-full bg-[#875A7B] py-4">
        <div className="container mx-auto flex items-center">
          <div className="flex items-center">
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRW6ioaEiX1dd7w5Js79VazfBuY_IJx3EcSdw&s"
              alt="Tea Tang Logo"
              width={50}
              height={50}
              className="mr-3 rounded-md"
            />
            <h1 className="text-2xl font-bold text-white">Lable Printing</h1>
          </div>
        </div>
      </div>

      {/* status and printer dropdown */}

      <div className="mx-auto  max-w-6xl p-3 font-semibold">
        <div
          className={`h-10 rounded-none px-3 py-1 text-sm ${qzReady ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}
        >
          Status: {qzStatus} || Printer: {SPECIFIC_PRINTER_NAME}
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl p-6">
        <div className="space-y-10 rounded-none bg-white p-6 shadow-md">
          {/* uncomment view Privious button */}
          {/* <div className=" flex items-end justify-end">
            <Link href="/previousStickers" className="w-full">
              <Button className="w-full rounded-none text-xl font-semibold">
                View Previous Printed Lables
              </Button>
            </Link>
          </div> */}
          <div className="grid gap-6">
            {/* Selection and Search Row */}
            <div className="flex gap-4">
              {/* Radio Button Group */}
              <div className="flex-1 space-y-2">
                <Label>Select Type</Label>
                <div className="flex flex-row items-center gap-8 text-sm">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="blend-type"
                      name="type-group"
                      checked={selectedType === 'blend'}
                      onChange={() => setSelectedType('blend')}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <Label
                      htmlFor="blend-type"
                      className={`cursor-pointer ${selectedType === 'blend' ? 'font-semibold' : 'font-normal'}`}
                    >
                      Blend
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="blend-straightline"
                      name="type-group"
                      checked={selectedType === 'blendStraightline'}
                      onChange={() => setSelectedType('blendStraightline')}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <Label
                      htmlFor="blend-straightline"
                      className={`cursor-pointer ${selectedType === 'blendStraightline' ? 'font-semibold' : 'font-normal'}`}
                    >
                      Blend Straight Line
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="strait-line-type"
                      name="type-group"
                      checked={selectedType === 'strait-line'}
                      onChange={() => setSelectedType('strait-line')}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <Label
                      htmlFor="strait-line-type"
                      className={`cursor-pointer ${selectedType === 'strait-line' ? 'font-semibold' : 'font-normal'}`}
                    >
                      Strait Line
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="blend-balance"
                      name="type-group"
                      checked={selectedType === 'blend-balance'}
                      onChange={() => setSelectedType('blend-balance')}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <Label
                      htmlFor="blend-balance"
                      className={`cursor-pointer ${selectedType === 'blend-balance' ? 'font-semibold' : 'font-normal'}`}
                    >
                      Blend Balance
                    </Label>
                  </div>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative flex-1 space-y-2">
                <Label htmlFor="search">
                  {selectedType === 'blend'
                    ? 'Search in Blend Number'
                    : selectedType === 'strait-line'
                      ? 'Search in Box Number'
                      : selectedType === 'blendStraightline'
                        ? 'Search in Blend Number'
                        : selectedType === 'blend-balance'
                          ? 'Search in Blend Number'
                          : 'Search Standards'}
                </Label>
                <Input
                  id="search"
                  placeholder={
                    selectedType === 'blend'
                      ? 'Enter Blend Number (EX.B2025../25)'
                      : selectedType === 'blendStraightline'
                        ? 'Enter Blend Number (EX.B2025../25)'
                        : selectedType === 'blend-balance'
                          ? 'Enter Blend Number (Ex.B2025../25)'
                          : 'Enter Box Number (Ex. 0000../25)'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="rounded-none"
                  disabled={!selectedType}
                />

                {/* Live Search Results */}
                {searchQuery && searchResults.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-10 max-h-60 overflow-y-auto rounded-none border border-gray-200 bg-white shadow-lg">
                    {searchResults.map((item: any, index: any) => (
                      <div
                        key={index}
                        className="cursor-pointer border-b border-gray-100 p-3 last:border-b-0 hover:bg-gray-50"
                        onClick={() => {
                          console.log(1)
                          handleSelectResult(item)
                        }}
                      >
                        <div className="font-medium text-[#875A7B]">
                          {selectedType === 'strait-line'
                            ? item.boxNo
                            : selectedType === 'blend-balance'
                              ? item.lot_name
                              : item.blendNo}
                        </div>
                        <div className="text-sm text-gray-600">
                          {selectedType === 'strait-line'
                            ? `${item.gardenMark} - ${item.grade}`
                            : selectedType === 'blend-balance'
                              ? `${item.standard}`
                              : `${item.customer} - ${item.standard}`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* No Results Message */}
                {searchQuery && searchResults.length === 0 && selectedType && (
                  <div className="absolute left-0 right-0 top-full z-10 rounded-none border border-gray-200 bg-white p-3 shadow-lg">
                    <div className="text-sm text-gray-500">
                      No results found
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dialog for Strait Line */}
      <Dialog
        open={dialogOpen && selectedType === 'strait-line'}
        onOpenChange={setDialogOpen}
      >
        <DialogContent className="max-w-md rounded-none">
          <DialogHeader>
            <DialogTitle className="text-[#875A7B]">
              Strait Line Details
            </DialogTitle>
          </DialogHeader>
          {selectedData && (
            <div className="space-y-4">
              {/*Select Trader */}
              <div className="w-full">
                <Label>Trader :</Label>
                <Select
                  value={trader}
                  onValueChange={(value) => setTrader(value)}
                >
                  <SelectTrigger className="w-full rounded-none border border-gray-300">
                    <SelectValue placeholder="Select a trader" />
                  </SelectTrigger>
                  <SelectContent>
                    {traders.map((t) => (
                      <SelectItem key={t.id} value={t.name.toString()}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* invoice no */}
              <div>
                <Label>Invoice No:</Label>
                <Input
                  value={selectedData.invoiceNo}
                  readOnly
                  className="rounded-none"
                />
              </div>
              {/* storeLocation */}
              <div>
                <Label>Store Location:</Label>
                <Input
                  value={selectedData.storeLocation}
                  readOnly
                  className="rounded-none"
                />
              </div>
              <div>
                <Label>Garden Mark:</Label>
                <Input
                  value={selectedData.gardenMark}
                  readOnly
                  className="rounded-none"
                />
              </div>
              <div>
                <Label>Grade:</Label>
                <Input
                  value={selectedData.grade}
                  readOnly
                  className="rounded-none"
                />
              </div>
              <div>
                <Label>Box No:</Label>
                <Input
                  value={selectedData.boxNo}
                  readOnly
                  className="rounded-none"
                />
              </div>
              <div>
                <Label>Weight:</Label>
                <Input
                  value={Weight}
                  onChange={(e) => {
                    // e.preventDefault
                    const v = e.target.value
                    setWeight(v)
                  }}
                  className="rounded-none"
                />
              </div>
              <div className="flex w-full justify-end pt-4">
                <Button
                  onClick={async () => {
                    setIsPrinting(true) // Start loading
                    try {
                      const newSerial = await saveStraitLine(selectedData)
                      handlePrint(newSerial)
                    } catch (error) {
                      console.log('come some error')
                    } finally {
                      setIsPrinting(false) // Stop loading regardless of success/error
                    }
                  }}
                  disabled={!qzReady || Weight == 0 || Weight < 0 || isPrinting}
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

      {/* Dialog for Blend */}
      <Dialog
        open={dialogOpen && selectedType === 'blend'}
        onOpenChange={setDialogOpen}
      >
        <DialogContent className="w-full max-w-lg rounded-none">
          <DialogHeader>
            <DialogTitle className="text-[#875A7B]">Blend Details</DialogTitle>
          </DialogHeader>
          {selectedData && (
            <div className=" space-y-3">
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
                      console.log(v)
                    }}
                    className="mt-1 rounded-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Customer:</Label>
                  <Input
                    value={selectedData.customer}
                    readOnly
                    className="mt-1 rounded-none"
                  />
                </div>
                <div>
                  <Label>Blend No:</Label>
                  <Input
                    value={selectedData.blendNo}
                    readOnly
                    className="mt-1 rounded-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>R/No:</Label>
                  <Input
                    value={selectedData.salesQuotationNo}
                    readOnly
                    className="mt-1 rounded-none"
                  />
                </div>
                <div>
                  <Label>Standard:</Label>
                  <Input
                    value={selectedData.standard}
                    readOnly
                    className="mt-1 rounded-none"
                  />
                </div>
              </div>
              {/* storeLocation */}
              <div>
                <Label>Store Location:</Label>
                <Input
                  value={selectedData.storeLocation}
                  readOnly
                  className="rounded-none"
                />
              </div>

              <div>
                <Label>Weight:</Label>
                <Input
                  value={Weight}
                  onChange={(e) => {
                    const v = e.target.value
                    setWeight(v)
                  }}
                  className="mt-1 rounded-none"
                />
              </div>

              <div className="flex justify-end pt-3">
                <Button
                  onClick={() => {
                    setIsPrinting(true) // Start loading
                    saveblend(selectedData)
                      .then((newSerial) => {
                        console.log(newSerial)
                        handlePrint(newSerial)
                      })
                      .catch((error) => {
                        console.error('Error saving blend:', error)
                      })
                      .finally(() => {
                        setIsPrinting(false) // Stop loading regardless of success/error
                      })
                  }}
                  disabled={!qzReady || Weight == 0 || Weight < 0 || isPrinting}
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

      {/* Dialog for Blend-Balance */}
      <Dialog
        open={dialogOpen && selectedType === 'blend-balance'}
        onOpenChange={setDialogOpen}
      >
        <DialogContent className="w-full max-w-lg rounded-none">
          <DialogHeader>
            <DialogTitle className="text-[#875A7B]">
              Blend Balance Details
            </DialogTitle>
          </DialogHeader>
          {selectedData && (
            <div className=" space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Blend No:</Label>
                  <Input
                    value={selectedData.lot_name}
                    readOnly
                    className="mt-1 rounded-none"
                  />
                </div>
                <div>
                  <Label>No of Prints:</Label>
                  <Input
                    value={noOfPrint}
                    onChange={(e) => {
                      const v = e.target.value
                      setNoOfPrint(v)
                      console.log(v)
                    }}
                    className="mt-1 rounded-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Weight:</Label>
                  <Input
                    value={Weight}
                    onChange={(e) => {
                      const v = e.target.value
                      setWeight(v)
                    }}
                    className="mt-1 rounded-none"
                  />
                </div>

                <div>
                  <Label>Standard:</Label>
                  <Input
                    value={selectedData.standard}
                    readOnly
                    className="mt-1 rounded-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <Button
                  onClick={() => {
                    setIsPrinting(true) // Start loading
                    saveBlendBalance(selectedData)
                      .then((newSerial) => {
                        console.log(newSerial)
                        console.log(selectedType)
                        handlePrint(newSerial)
                      })
                      .catch((error) => {
                        console.error('Error saving blend:', error)
                      })
                      .finally(() => {
                        setIsPrinting(false) // Stop loading regardless of success/error
                      })
                  }}
                  disabled={!qzReady || Weight == 0 || Weight < 0 || isPrinting}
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

      {/* Dialog for Blend StraightLine*/}
      <Dialog
        open={dialogOpen && selectedType === 'blendStraightline'}
        onOpenChange={setDialogOpen}
      >
        <DialogContent className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-none">
          <DialogHeader>
            <DialogTitle className="text-[#875A7B]">
              Blend Details :{' '}
              <span className="font-bold">
                {isLoadingBlend ? '' : blendStraightline[0]?.blendNo}
              </span>
            </DialogTitle>
          </DialogHeader>

          {isLoadingBlend ? (
            <div className="p-4 text-center text-lg text-gray-500">Wait...</div>
          ) : (
            blendStraightline && (
              <div className="space-y-4 pb-4">
                {/* Table Container */}
                <div className="rounded-none border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-left">Box No</TableHead>
                        <TableHead className="text-left">Garden Mark</TableHead>
                        <TableHead className="text-left">Grade</TableHead>
                        <TableHead className="text-left">Lot No</TableHead>
                        <TableHead className="text-left">Invoice No</TableHead>
                        <TableHead className="text-left">
                          Store Location
                        </TableHead>
                        <TableHead className="w-28 text-left">
                          Weight (g)
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {blendStraightline.map((item: any, index: any) => (
                        <TableRow
                          key={index}
                          className={
                            item.boxNo.startsWith('B')
                              ? 'bg-green-100 hover:bg-green-200'
                              : ''
                          }
                        >
                          <TableCell className="font-medium">
                            {item.boxNo}
                          </TableCell>
                          <TableCell className="font-medium">
                            {item.gardenMark}
                          </TableCell>
                          <TableCell className="font-medium">
                            {item.grade}
                          </TableCell>
                          <TableCell className="font-medium">
                            {item.lotNo}
                          </TableCell>
                          <TableCell className="font-medium">
                            {item.invoiceNo}
                          </TableCell>
                          <TableCell className="font-medium">
                            {item.storeLocation}
                          </TableCell>
                          <TableCell>
                            <Input
                              placeholder="Enter weight"
                              value={item.weight || ''}
                              onChange={(e) => {
                                const newData = [...blendStraightline]
                                newData[index].weight = e.target.value
                                setBlendStraightline(newData)
                              }}
                              className="w-full rounded-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-3 pt-3">
                  <Button
                    onClick={() => setDialogOpen(false)}
                    variant="outline"
                    className="rounded-none border-[#875A7B] text-[#875A7B] hover:bg-[#875A7B] hover:text-white"
                  >
                    Cancel
                  </Button>

                  <Button
                    onClick={async () => {
                      try {
                        setIsPrinting(true)
                        await handlePrintMultiple(blendStraightline)
                      } catch (error) {
                        alert('Some problem occur')
                      } finally {
                        setIsPrinting(false)
                      }
                    }}
                    disabled={
                      !qzReady ||
                      isPrinting ||
                      blendStraightline.some(
                        (item: any) => !item.weight || item.weight <= 0,
                      )
                    }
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
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
