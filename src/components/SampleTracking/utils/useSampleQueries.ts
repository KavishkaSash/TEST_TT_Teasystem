'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { useToast } from '@/components/ui/use-toast'
import { useSampleApiMethods } from '@/hooks/useSampleApiMethods'

// Updated constants
const CURRENT_DATETIME = '2025-08-04 10:58:18'
const CURRENT_USER = 'KavishkaSashmitha'

export const useSampleQueries = (sampleId: number) => {
    const queryClient = useQueryClient()
    const { toast } = useToast()
    const {
        getSampleById,
        updateSample,
        createSampleLine
    } = useSampleApiMethods()

    // Format date utility
    const formatDate = (date: string | number | Date) => {
        if (!date) return null
        const d = new Date(date)
        if (isNaN(d.getTime())) return null
        return d.toLocaleDateString("en-US", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    // Query for fetching sample data
    const sampleQuery = useQuery({
        queryKey: ['sample', sampleId],
        queryFn: async () => {
            const response = await getSampleById(sampleId)
            const data = response.data

            return {
                ...data,
                create_date: data.create_date ? formatDate(data.create_date) : null,
                request_date: data.request_date ? formatDate(data.request_date) : null,
                expected_delivery: data.expected_delivery ? formatDate(data.expected_delivery) : null,
            }
        },
        enabled: !!sampleId,
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: 3,
    })

    // Mutation for updating sample
    const updateSampleMutation = useMutation({
        mutationFn: async ({ sampleId, data }: { sampleId: number; data: any }) => {
            return await updateSample(sampleId, data)
        },
        onSuccess: (response, variables) => {
            // Update the cache with new data
            queryClient.setQueryData(['sample', sampleId], (oldData: any) => {
                if (!oldData) return oldData

                return {
                    ...oldData,
                    ...response.data,
                    // Preserve essential fields that shouldn't be overwritten
                    id: oldData.id,
                    reference: oldData.reference,
                    customer_name: oldData.customer_name,
                    customer_country: oldData.customer_country,
                    customer_address: oldData.customer_address,
                    requesting_user_email: oldData.requesting_user_email,
                    create_date: oldData.create_date,
                    request_date: oldData.request_date,
                    expected_delivery: oldData.expected_delivery,
                }
            })

            toast({
                variant: "default",
                title: "Success",
                description: "Sample updated successfully.",
            })
        },
        onError: (error) => {
            console.error("Error updating sample:", error)
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: "Failed to update sample. Please try again.",
            })
        }
    })

    // Mutation for updating sample with tracking info
    const updateTrackingMutation = useMutation({
        mutationFn: async ({
            trackingNumber,
            serviceProvider,
            packageType,
            dimensions
        }: {
            trackingNumber: string
            serviceProvider: string
            packageType?: string
            dimensions?: any
        }) => {
            const updatePayload = {
                tracking_number: trackingNumber,
                service_provider: serviceProvider,
                packaging_type: packageType,
                package_dimension_width: dimensions?.width,
                package_dimension_length: dimensions?.length,
                package_dimension_height: dimensions?.height,
            }

            return await updateSample(sampleId, updatePayload)
        },
        onSuccess: (response, variables) => {
            // Update the cache
            queryClient.setQueryData(['sample', sampleId], (oldData: any) => {
                if (!oldData) return oldData

                return {
                    ...oldData,
                    tracking_number: variables.trackingNumber,
                    service_provider: variables.serviceProvider,
                    packaging_type: variables.packageType || oldData.packaging_type,
                    package_dimension_width: variables.dimensions?.width || oldData.package_dimension_width,
                    package_dimension_length: variables.dimensions?.length || oldData.package_dimension_length,
                    package_dimension_height: variables.dimensions?.height || oldData.package_dimension_height,
                }
            })

            toast({
                variant: "default",
                title: "Tracking Saved",
                description: "Tracking information has been saved successfully.",
            })
        },
        onError: (error) => {
            console.error("Error updating tracking:", error)
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: "Failed to save tracking information.",
            })
        }
    })

    // Mutation for sending request
    const sendRequestMutation = useMutation({
        mutationFn: async ({
            selectedSampleId,
            requestNote,
            sampleLines
        }: {
            selectedSampleId: string
            requestNote: string
            sampleLines: any[]
        }) => {
            const sampleData = sampleQuery.data
            if (!sampleData) throw new Error('Sample data not available')

            const requestBody = {
                sample_type: sampleData.sample_type,
                customer_id: sampleData.customer_id,
                trader_id: sampleData.trader_id,
                sample_lines: sampleLines.map((sample) => ({
                    product_id: sample.product_id || sample.id,
                    quantity: sample.quantity || 1.0,
                    location: sample.location || "tea_room",
                    line_status: sample.id === selectedSampleId ? "sent" : sample.line_status,
                    description: sample.description,
                    reference: sample.reference,
                    notes: sample.id === selectedSampleId ? requestNote || "" : sample.notes,
                })),
            }

            return await updateSample(sampleId, requestBody)
        },
        onSuccess: () => {
            // Refetch sample data to get updated status
            queryClient.invalidateQueries({ queryKey: ['sample', sampleId] })

            toast({
                variant: "default",
                title: "Request Sent",
                description: "Your request has been sent to stores successfully.",
            })
        },
        onError: (error) => {
            console.error("Error sending request:", error)
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: "There was an error sending your request. Please try again.",
            })
        }
    })

    // Mutation for marking as done
    const markAsDoneMutation = useMutation({
        mutationFn: async ({
            sampleLineId,
            sampleLines
        }: {
            sampleLineId: string
            sampleLines: any[]
        }) => {
            const sampleData = sampleQuery.data
            if (!sampleData) throw new Error('Sample data not available')

            const requestBody = {
                sample_type: sampleData.sample_type,
                customer_id: sampleData.customer_id,
                trader_id: sampleData.trader_id,
                sample_lines: sampleLines.map((sample) => ({
                    product_id: sample.product_id || sample.id,
                    quantity: sample.quantity || 1.0,
                    location: sample.location || "tea_room",
                    line_status: sample.id === sampleLineId ? "done" : sample.line_status,
                    description: sample.description,
                    reference: sample.reference,
                    notes: sample.notes,
                })),
            }

            return await updateSample(sampleId, requestBody)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sample', sampleId] })

            toast({
                variant: "default",
                title: "Marked as Done",
                description: "Sample line has been marked as done successfully.",
            })
        },
        onError: (error) => {
            console.error("Error marking as done:", error)
            toast({
                variant: "destructive",
                title: "Update Failed",
                description: "There was an error updating the status. Please try again.",
            })
        }
    })

    // Mutation for re-request
    const reRequestMutation = useMutation({
        mutationFn: async ({
            sampleLineId,
            sampleLines
        }: {
            sampleLineId: string
            sampleLines: any[]
        }) => {
            const sampleData = sampleQuery.data
            if (!sampleData) throw new Error('Sample data not available')

            const sampleLine = sampleLines.find((line) => line.id === sampleLineId)
            if (!sampleLine) throw new Error('Sample line not found')

            const requestBody = {
                request_id: sampleData.id,
                description: "Re-requesting sample from stores",
                product_id: sampleLine.product_id || sampleLine.id,
                quantity: sampleLine.quantity || 1.0,
                location: sampleLine.location || "o2",
                notes: sampleLine.notes,
                line_status: "sent",
            }

            return await createSampleLine(requestBody)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sample', sampleId] })

            toast({
                variant: "default",
                title: "Re-request Sent",
                description: "Your re-request has been sent successfully.",
            })
        },
        onError: (error) => {
            console.error("Error sending re-request:", error)
            toast({
                variant: "destructive",
                title: "Re-request Failed",
                description: "There was an error sending your re-request. Please try again.",
            })
        }
    })

    return {
        // Queries
        sampleQuery,

        // Mutations
        updateSampleMutation,
        updateTrackingMutation,
        sendRequestMutation,
        markAsDoneMutation,
        reRequestMutation,

        // Helper functions
        invalidateSample: () => queryClient.invalidateQueries({ queryKey: ['sample', sampleId] }),
    }
}