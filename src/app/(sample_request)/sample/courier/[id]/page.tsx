'use client'
import { Sample } from '@/app/types/sample'
// import ShippingForm from '@/components/Shipping'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'
import React, { useEffect, useState } from 'react'

export default function Page({ params }: { params: { id: number } }) {

    const [loading, setLoading] = useState(true)
    const [courierService, setCourierService] = useState<any | null>("")
    const [storageArea, setStorageArea] = useState("")
    const [trackingNumber, setTrackingNumber] = useState("")
    const [currentStatus, setCurrentStatus] = useState("")
    const [sampleData, setSampleData] = useState<Sample>(

    )
    const { getSampleById } = useSampleApiMethods()


    useEffect(() => {
        const fetchSampleData = async () => {
            try {
                setLoading(true)
                console.log(`Attempting to fetch data for sample ID: ${params.id}`)
                const response = await getSampleById(params.id);
                const data = response.data;

                setSampleData(data);
                setCourierService(data.courier_service?.name)
                setStorageArea(data.sample_storing_area)
                setTrackingNumber(data.tracking_number)
                setCurrentStatus(data.status)

            } catch (error) {
                console.error("Error fetching sample data:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchSampleData()
    }, [getSampleById, params.id])


    return (
        <div>
            {/* <ShippingForm id={params.id} /> */}
        </div>
    )
}
