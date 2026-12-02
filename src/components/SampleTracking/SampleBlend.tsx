"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"
import { Tabs, TabsContent } from "../ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Clock, FlaskConical, Ship, TestTube2, Loader2, RefreshCw, CircleEllipsis, CircleEllipsisIcon } from "lucide-react"
import { Button } from "../ui/button"
import { useSampleApiMethods } from "@/hooks/useSampleApiMethods"
import { samples } from "@/data/sample"
import { useUser } from "@/app/contexts/UserContext"

// Define the API client type and config
interface CustomConfig {
    url: string
    errorMessage: string
    method: "POST" | "GET" | "PUT" | "DELETE"
    data?: any
}

interface SampleData {
    line_status: any | string
    id: number;
    name: string;
    blendId: string;
    blendNo: string;
    blend_standard: boolean | false;
    create_date: string;
    notes: string | false;
    priority: string;
    prop_sample_grams: number;
    quality_check_passed: boolean;
    requestDate: string;
    sampleType: "lab" | "prop" | "export" | "other";
    sampleWeight: number;
    status: "draft" | "sent" | "pending" | "in_progress" | "done" | "cancel";
    write_date: string;
    traderId?: string;
    traderName?: string;
}

// Updated interface for actual API response
interface ApiSampleData {
    id: number;
    header_id: number;
    header_name: string;
    header_created_date: string;
    header_reference: string;
    name: string;
    blend_no: number;
    blend_name: string;
    selling_mark: string;
    garden_mark: string;
    invoice_number: string;
    request_id: number;
    sequence: number;
    description: string;
    product_type: string;
    product_id: number;
    product_name: string;
    custom_product_id: number | null;
    custom_product_name: string;
    standard_product_name: string;
    product_display_name: string;
    lot_id: number | null;
    lot_name: string;
    product_location: boolean;
    on_hand_qty: number;
    quantity: number;
    line_reference: string;
    default_code: string;
    location: string;
    line_status: string;
    type_id: number;
    type: string;
    notes: string;
    request_status: string;
    customer_id: number;
    customer_name: string;
    sample_type: string;
    creation_date: string;
    updated_date: string;
    time_difference: string;
    requesting_user_email: string;
    processing_user_email: string;
    request_reference: string;
    blend_id: number;
    // Keep the old field names for backward compatibility
    create_date?: string;
    write_date?: string;
}



interface SampleBlendProps {
    blendDetails: any
}

const SampleBlend = ({ blendDetails }: SampleBlendProps) => {
    const { createBlendStoreSample, getBlendSampleByNo } = useSampleApiMethods()

    const [existingSamples, setExistingSamples] = useState<ApiSampleData[]>([])
    const [loadingExistingSamples, setLoadingExistingSamples] = useState(false)

    // Dialog state
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [selectedCheckpoint, setSelectedCheckpoint] = useState<number | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const { userEmail } = useUser()

    const [checkpoints, setCheckpoints] = useState([
        {
            id: 1,
            title: "Lab Sample",
            status: "draft",
            date: new Date().toISOString(),
            icon: <FlaskConical className="h-5 w-5 text-blue-600" />,
            propSample: blendDetails?.prop_sample_grams || 0,
            type: "lab",
            line_status: null,
        },
        {
            id: 2,
            title: "Prop Sample",
            status: "draft",
            date: new Date().toISOString(),
            icon: <TestTube2 className="h-5 w-5 text-purple-600" />,
            propSample: blendDetails?.prop_sample_grams || 0,
            type: "prop",
            line_status: null,
        },
        {
            id: 3,
            title: "Export Sample",
            status: "draft",
            date: new Date().toISOString(),
            icon: <Ship className="h-5 w-5 text-green-600" />,
            propSample: blendDetails?.prop_sample_grams || 0,
            type: "export",
            line_status: null,
        },
        {
            id: 4,
            title: "Other Sample",
            status: "draft",
            date: new Date().toISOString(),
            icon: <CircleEllipsisIcon className="h-5 w-5 text-yellow-600" />,
            propSample: blendDetails?.prop_sample_grams || 0,
            type: "other",
            line_status: null,
        },
    ])

    const [sampleValues, setSampleValues] = useState<Record<1 | 2 | 3 | 4, number>>({
        1: blendDetails?.prop_sample_grams || 0,
        2: blendDetails?.prop_sample_grams || 0,
        3: blendDetails?.prop_sample_grams || 0,
        4: blendDetails?.prop_sample_grams || 0,
    })

    const [loadingStates, setLoadingStates] = useState({
        1: false,
        2: false,
        3: false,
        4: false,
    })

    // Function to extract sample type from request_id_name
    const extractSampleType = (requestIdName: string): string => {
        const upper = requestIdName.toUpperCase()
        if (upper.includes('LAB')) return 'lab'
        if (upper.includes('PROP')) return 'prop'
        if (upper.includes('EXPORT')) return 'export'
        return 'other'
    }

    // Function to map API status to our internal status
    const mapApiStatus = (lineStatus: string, requestStatus: string): string => {
        // Prioritize line_status, fall back to request_status
        const status = lineStatus || requestStatus

        switch (status?.toLowerCase()) {
            case 'draft':
                return 'draft'
            case 'request':
            case 'sent':
                return 'sent'
            case 'pending':
                return 'pending'
            case 'in_progress':
            case 'processing':
                return 'in_progress'
            case 'done':
            case 'completed':
                return 'done'
            case 'cancel':
            case 'cancelled':
                return 'cancel'
            default:
                return 'draft'
        }
    }

    const updateCheckpointsFromExistingSamples = useCallback((samples: ApiSampleData[]) => {
        if (!Array.isArray(samples) || samples.length === 0) {
            console.log("No samples to update checkpoints with")
            return
        }

        console.log("Processing API samples:", samples)

        // Group samples by type
        const samplesByType: Record<string, ApiSampleData[]> = {}
        samples.forEach(sample => {
            const sampleType = extractSampleType(sample.header_name || sample.name)
            if (!samplesByType[sampleType]) {
                samplesByType[sampleType] = []
            }
            samplesByType[sampleType].push(sample)
        })

        console.log("Grouped samples by type:", samplesByType)

        setCheckpoints((prevCheckpoints) =>
            prevCheckpoints.map((checkpoint) => {
                const samplesForType = samplesByType[checkpoint.type]

                if (samplesForType && samplesForType.length > 0) {
                    // Use the most recent sample for this type
                    const latestSample = samplesForType.reduce((latest, current) => {
                        const currentDate = current.creation_date || current.create_date || '';
                        const latestDate = latest.creation_date || latest.create_date || '';
                        return new Date(currentDate) > new Date(latestDate) ? current : latest;
                    })

                    console.log(`Found existing sample for ${checkpoint.type}:`, latestSample)

                    const mappedStatus = mapApiStatus(latestSample.line_status, latestSample.request_status)

                    return {
                        ...checkpoint,
                        status: mappedStatus,
                        date: latestSample.creation_date || latestSample.create_date,
                        propSample: latestSample.quantity || 0,
                        line_status: latestSample.line_status || null // Store the raw line_status
                    } as any;
                }
                return checkpoint
            })
        )

        // Update sample values based on existing samples
        setSampleValues((prev) => {
            const newValues = { ...prev }

            Object.entries(samplesByType).forEach(([sampleType, samplesForType]) => {
                const typeToId: Record<string, number> = {
                    lab: 1,
                    prop: 2,
                    export: 3,
                    other: 4
                }

                const id = typeToId[sampleType]
                if (id && (id === 1 || id === 2 || id === 3 || id === 4) && samplesForType.length > 0) {
                    // Use the most recent sample's quantity
                    const latestSample = samplesForType.reduce((latest, current) => {
                        const currentDate = current.creation_date || current.create_date || '';
                        const latestDate = latest.creation_date || latest.create_date || '';
                        return new Date(currentDate) > new Date(latestDate) ? current : latest;
                    })
                    newValues[id] = latestSample.quantity || 0
                    console.log(`Updated sample weight for ${sampleType}:`, latestSample.quantity)
                }
            })
            return newValues
        })

        // Store the samples for reference
        setExistingSamples(samples)
    }, [])

    // Load existing samples when component mounts or blendNo changes
    useEffect(() => {
        if (blendDetails?.blendNo) {
            loadExistingSamples()
        }
    }, [blendDetails?.blendNo])

    const loadExistingSamples = useCallback(async () => {
        if (!blendDetails?.blendNo) return;

        setLoadingExistingSamples(true);
        try {
            const response = await getBlendSampleByNo(blendDetails.id);
            console.log("API Response:", response);

            // Handle different response structures
            const samplesData = response.data || response || []
            updateCheckpointsFromExistingSamples(samplesData);
        } catch (error) {
            console.error("Failed to load existing samples:", error);
        } finally {
            setLoadingExistingSamples(false);
        }
    }, [blendDetails?.blendNo, blendDetails?.id, getBlendSampleByNo, updateCheckpointsFromExistingSamples]);

    console.log("Blend Details:", blendDetails)
    console.log("Existing Samples:", existingSamples)

    const AddStoreSample = async (data: any) => {
        try {
            const res = await createBlendStoreSample(data)

            console.log("API response:", res)

            const isSuccess = res.status === 200 ||
                res.status === 201 ||
                res.success === true ||
                (res.ok !== false && res.error === undefined)

            if (isSuccess) {
                console.log("Sample stored successfully:", res.data || res)
                return res.data || res
            }

            throw new Error(res.message || res.error || `API returned status ${res.status}`)

        } catch (error) {
            console.error("Failed to store sample:", error)
            throw new Error(`Sample storage failed`)
        }
    }

    const statusConfig = {
        draft: {
            color: "bg-yellow-100 text-yellow-700",
            hover: "hover:bg-yellow-200 hover:text-yellow-800",
            label: "Send Request",
        },
        sent: {
            color: "bg-blue-100 text-blue-700",
            hover: "hover:bg-blue-200 hover:text-blue-800",
            label: "Sent",
        },
        pending: {
            color: "bg-yellow-100 text-yellow-700",
            hover: "hover:bg-yellow-200 hover:text-yellow-800",
            label: "Pending",
        },
        in_progress: {
            color: "bg-blue-100 text-blue-700",
            hover: "hover:bg-blue-200 hover:text-blue-800",
            label: "In Progress",
        },
        done: {
            color: "bg-green-100 text-green-700",
            hover: "hover:bg-green-200 hover:text-green-800",
            label: "Done",
        },
        cancel: {
            color: "bg-red-100 text-red-700",
            hover: "hover:bg-red-200 hover:text-red-800",
            label: "Cancelled",
        },
    }

    const statusFlow = {
        draft: "sent",
        sent: "pending",
        pending: "in_progress",
        in_progress: "done",
        done: "done",
        cancel: "cancel"
    } as const

    // Handle status change directly without trader selection
    const handleStatusClick = async (checkpointId: number) => {
        const checkpoint = checkpoints.find((cp) => cp.id === checkpointId)
        if (!checkpoint) return

        // Validate sample weight
        const sampleWeight = sampleValues[checkpointId as keyof typeof sampleValues]
        if (!sampleWeight || sampleWeight <= 0) {
            alert('Please enter a valid sample weight greater than 0')
            return
        }

        setSelectedCheckpoint(checkpointId)
        setIsSubmitting(true)
        setLoadingStates((prev) => ({ ...prev, [checkpointId]: true }))

        try {
            // Ensure blend_id is a number and not blendNo
            const blend_id = blendDetails?.blendId || blendDetails?.id || null;
            const sample_type = checkpoint.type === 'customer' ? 'customer' : checkpoint.type;
            const quantity = sampleValues[checkpointId as keyof typeof sampleValues];

            // Validation
            if (!blend_id) throw new Error('Blend ID is required');
            if (!sample_type) throw new Error('Sample type is required');
            if (!quantity || quantity <= 0) throw new Error('Quantity must be greater than 0');

            // Build correct request body with "sent" status
            const requestBody = {
                sample_type,
                blend_id,
                quantity,
                requesting_user_email: userEmail || '',
                line_status: 'sent', // Set status to sent when creating the sample
                location: 'o2'
            };

            await AddStoreSample(requestBody);

            setCheckpoints((prev) =>
                prev.map((cp) => {
                    if (cp.id === checkpointId) {
                        const newStatus = statusFlow[cp.status as keyof typeof statusFlow]
                        return {
                            ...cp,
                            status: newStatus,
                            date: new Date().toISOString(),
                        }
                    }
                    return cp
                })
            )

            // Refresh data
            await loadExistingSamples()

        } catch (error) {
            console.error("Error processing sample:", error)
            alert(`Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`)
        } finally {
            setIsSubmitting(false)
            setLoadingStates((prev) => ({ ...prev, [checkpointId]: false }))
            setSelectedCheckpoint(null)
        }
    }



    const handleSampleValueChange = (checkpointId: number, value: string) => {
        setSampleValues((prev) => ({
            ...prev,
            [checkpointId]: value === "" ? 0 : Number.parseFloat(value) || 0,
        }))
    }

    const LabelField: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
        <div className="flex flex-col space-y-1.5 p-3 bg-muted/50 rounded-lg">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
            <span className="text-sm font-medium text-foreground">
                {typeof value === "string" ? value.charAt(0).toUpperCase() + value.slice(1) : value}
            </span>
        </div>
    )



    // Sample type options
    const sampleTypeOptions = [
        { key: 'prop', label: 'Prop Sample' },
        { key: 'lab', label: 'Lab Sample' },
        { key: 'customer', label: 'Customer Sample' },
        { key: 'export', label: 'Export Sample' },
        { key: 'blend', label: 'Blend Sample' },
        { key: 'other', label: 'Other' },
    ]
    const [selectedSampleType, setSelectedSampleType] = useState('')



    return (
        <>
            <Tabs defaultValue="sample">
                <TabsContent value="sample" className="mt-4">
                    <div className="mb-4 grid grid-cols-1 gap-4 rounded-lg bg-muted/50 p-4">
                        <Card className="border border-border bg-background shadow-sm">
                            <CardHeader className="pb-3 border-b">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-lg font-semibold text-foreground">
                                        Blend {blendDetails?.blendNo || "N/A"}
                                    </CardTitle>
                                    <div className="flex items-center gap-2">
                                        <Badge
                                            className={`${statusConfig[blendDetails?.status as keyof typeof statusConfig]?.color} px-3 py-1 text-sm`}
                                        >
                                            {blendDetails?.status}
                                        </Badge>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={loadExistingSamples}
                                            disabled={loadingExistingSamples}
                                            className="h-8 w-8 p-0"
                                        >
                                            <RefreshCw className={`h-4 w-4 ${loadingExistingSamples ? "animate-spin" : ""}`} />
                                        </Button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                                    <Clock className="h-4 w-4" />
                                    <span>
                                        Created: {blendDetails?.createdDate ? new Date(blendDetails.createdDate).toLocaleDateString() : "N/A"}
                                    </span>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-4">
                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                    {/* Blend Details Section */}
                                    <div>
                                        <h3 className="text-sm font-semibold text-foreground mb-4">Blend Specifications</h3>
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            <LabelField label="Blend ID" value={blendDetails?.blendNo || "N/A"} />
                                            <LabelField label="Standard" value={blendDetails?.blendStandard || "N/A"} />
                                            <LabelField label="Balance to Allocate" value={blendDetails?.balanceToAllocate ?? 0} />
                                            <LabelField label="Prop Sample(g)" value={blendDetails?.prop_sample_grams ?? 0} />
                                            <div className="flex flex-col space-y-1.5 p-3 bg-muted/50 rounded-lg">
                                                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</span>
                                                <Badge
                                                    className={`${statusConfig[blendDetails?.status as keyof typeof statusConfig]?.color || "bg-gray-100 text-gray-700"} w-fit text-sm`}
                                                >
                                                    {blendDetails?.status}
                                                </Badge>
                                            </div>
                                            <LabelField
                                                label="Date"
                                                value={blendDetails?.blend_date ? new Date(blendDetails.blend_date).toLocaleDateString() : "N/A"}
                                            />
                                        </div>
                                    </div>

                                    {/* Process Tracking Section */}
                                    <div>
                                        <h3 className="text-sm font-semibold text-foreground mb-4">Process Tracking</h3>
                                        <div className="space-y-4">
                                            {checkpoints.map((checkpoint) => (
                                                <div
                                                    key={checkpoint.id}
                                                    className="p-4 rounded-lg border bg-background hover:bg-muted/50 transition-colors"
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <div className="p-2 rounded-full bg-muted">{checkpoint.icon}</div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center justify-between">
                                                                <h4 className="font-medium text-foreground">{checkpoint.title}</h4>
                                                                <div className="flex items-center gap-3">
                                                                    {blendDetails?.blendNo && (
                                                                        <div className="flex items-center gap-2">
                                                                            <input
                                                                                type="number"
                                                                                value={sampleValues[checkpoint.id as keyof typeof sampleValues]}
                                                                                onChange={(e) => handleSampleValueChange(checkpoint.id, e.target.value)}
                                                                                disabled={
                                                                                    checkpoint.status !== "draft" ||
                                                                                    loadingStates[checkpoint.id as keyof typeof loadingStates]
                                                                                }
                                                                                className={`w-16 px-2 py-1 text-xs border rounded-md text-foreground bg-background 
                                                                                    ${checkpoint.status !== "draft" ||
                                                                                        loadingStates[
                                                                                        checkpoint.id as keyof typeof loadingStates
                                                                                        ]
                                                                                        ? "opacity-50 cursor-not-allowed"
                                                                                        : "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                                                    }`}
                                                                                placeholder="0"
                                                                                step="0.1"
                                                                                min="0"
                                                                            />
                                                                            <span className="text-xs text-muted-foreground">g</span>
                                                                        </div>
                                                                    )}
                                                                    {blendDetails?.blendNo && (
                                                                        <Badge
                                                                            className={`${statusConfig[checkpoint.status as keyof typeof statusConfig]?.color} 
        ${(checkpoint.status === "draft") && !loadingStates[checkpoint.id as keyof typeof loadingStates]
                                                                                    ? `${statusConfig[checkpoint.status as keyof typeof statusConfig]?.hover} cursor-pointer`
                                                                                    : "cursor-not-allowed opacity-70"
                                                                                } 
        px-2 py-1 text-xs transition-colors flex items-center gap-1`}
                                                                            onClick={() => {
                                                                                if ((checkpoint.status === "draft") &&
                                                                                    !loadingStates[checkpoint.id as keyof typeof loadingStates]) {
                                                                                    handleStatusClick(checkpoint.id)
                                                                                }
                                                                            }}
                                                                        >
                                                                            {loadingStates[checkpoint.id as keyof typeof loadingStates] && (
                                                                                <Loader2 className="h-3 w-3 animate-spin" />
                                                                            )}
                                                                            {statusConfig[checkpoint.status as keyof typeof statusConfig]?.label}
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            {blendDetails?.blendNo && (
                                                                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                                                                    <Clock className="h-3.5 w-3.5" />
                                                                    <span>
                                                                        {checkpoint.status === "completed"
                                                                            ? "Completed: "
                                                                            : checkpoint.status === "in_progress"
                                                                                ? "Started: "
                                                                                : "Scheduled: "}
                                                                        {new Date(checkpoint.date).toLocaleDateString()}
                                                                    </span>
                                                                </div>
                                                            )}
                                                            {blendDetails?.blendNo && (checkpoint as any).line_status && (
                                                                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                                                    <span className="text-blue-600 font-medium">
                                                                        Line Status: {(checkpoint as any).line_status}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Total Summary */}
                                        <div className="mt-4 p-3 rounded-lg bg-muted/50 border">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-foreground">Total Sample Weight:</span>
                                                <span className="text-sm font-semibold text-foreground">
                                                    {Object.values(sampleValues)
                                                        .reduce((sum, val) => sum + val, 0)
                                                        .toFixed(1)}{" "}
                                                    g
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>


        </>
    )
}

export default SampleBlend