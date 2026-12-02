import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Truck } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Courier } from "../types"

interface CourierDialogProps {
    sampleData: {
        customer?: {
            address_line_1?: string
            address_line_2?: string
            city?: string
            state?: string
            country?: string
            postal_code?: string

        }
        courier?: Courier,
        shipper_address?: string
    }
}

export function CourierDialog({ sampleData }: CourierDialogProps) {
    console.log("CourierDialog sampleData:", sampleData)
    const defaultShipper = {
        address_line_1: sampleData.shipper_address,
        address_line_2: "Floor 5",
        city: "Nugegoda",
        state: "Western",
        country: "LK",
        postal_code: "10250"
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget as HTMLFormElement)
        const data = {
            shipper_address: {
                address_line_1: formData.get('shipper_address_line_1'),
                address_line_2: formData.get('shipper_address_line_2'),
                city: formData.get('shipper_city'),
                state: formData.get('shipper_state'),
                country: formData.get('shipper_country'),
                postal_code: formData.get('shipper_postal_code')
            },
            recipient_address: {
                address_line_1: formData.get('recipient_address_line_1'),
                address_line_2: formData.get('recipient_address_line_2'),
                city: formData.get('recipient_city'),
                state: formData.get('recipient_state'),
                country: formData.get('recipient_country'),
                postal_code: formData.get('recipient_postal_codes')
            },
            parcel_weight: formData.get('parcel_weight'),
            parcel_length: formData.get('parcel_length'),
            parcel_width: formData.get('parcel_width'),
            parcel_height: formData.get('parcel_height'),
            service_type: formData.get('service_type')
        }

        console.log("Courier data:", data)
        // TODO: Add API call here
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="bg-primary/80 text-secondary hover:bg-primary hover:text-white">
                    <Truck className="mr-2 h-3.5 w-3.5" />
                    Calculate Shipping
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle className="text-sm">Calculate Courier Charges</DialogTitle>
                </DialogHeader>

                <Tabs defaultValue="shipping" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 h-8">
                        <TabsTrigger value="shipping" className="text-xs">Shipping</TabsTrigger>
                        <TabsTrigger value="package" className="text-xs">Package</TabsTrigger>
                    </TabsList>

                    <form onSubmit={handleSubmit}>
                        <div className="grid gap-1 py-1">
                            <TabsContent value="shipping">
                                <div className="space-y-1">
                                    {/* Shipper Information */}
                                    <Card className="mb-2">
                                        <CardHeader className="p-2 pb-0">
                                            <CardTitle className="text-sm">Shipper Details</CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-2 grid grid-cols-3 gap-1">
                                            {[
                                                { label: 'Address 1', name: 'shipper_address_line_1', defaultValue: defaultShipper.address_line_1 },
                                                { label: 'Address 2', name: 'shipper_address_line_2', defaultValue: defaultShipper.address_line_2 },
                                                { label: 'City', name: 'shipper_city', defaultValue: defaultShipper.city },
                                                { label: 'State', name: 'shipper_state', defaultValue: defaultShipper.state },
                                                { label: 'Country', name: 'shipper_country', defaultValue: defaultShipper.country },
                                                { label: 'Postal Code', name: 'shipper_postal_code', defaultValue: defaultShipper.postal_code },
                                            ].map((field) => (
                                                <div key={field.name} className="space-y-1">
                                                    <Label className="text-xs">{field.label}</Label>
                                                    <Input
                                                        name={field.name}
                                                        defaultValue={field.defaultValue}
                                                        required
                                                        className="h-6 text-xs"
                                                    />
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>

                                    {/* Recipient Information */}
                                    <Card>
                                        <CardHeader className="p-2 pb-0">
                                            <CardTitle className="text-sm">Recipient Details</CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-2 grid grid-cols-3 gap-1">
                                            {[
                                                { label: 'Address 1', name: 'recipient_address_line_1', defaultValue: sampleData.customer?.address_line_1 },
                                                { label: 'Address 2', name: 'recipient_address_line_2', defaultValue: sampleData.customer?.address_line_2 },
                                                { label: 'City', name: 'recipient_city', defaultValue: sampleData.customer?.city },
                                                { label: 'State', name: 'recipient_state', defaultValue: sampleData.customer?.state },
                                                { label: 'Country', name: 'recipient_country', defaultValue: sampleData.customer?.country },
                                                { label: 'Postal Code', name: 'recipient_postal_code', defaultValue: sampleData.customer?.postal_code },
                                            ].map((field) => (
                                                <div key={field.name} className="space-y-1">
                                                    <Label className="text-xs">{field.label}</Label>
                                                    <Input
                                                        name={field.name}
                                                        defaultValue={field.defaultValue}
                                                        required
                                                        className="h-6 text-xs"
                                                    />
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>

                            <TabsContent value="package">
                                <div className="space-y-1">
                                    {/* Package Details */}
                                    <Card className="mb-2">
                                        <CardHeader className="p-2 pb-0">
                                            <CardTitle className="text-sm">Package Details</CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-2 grid grid-cols-4 gap-1">
                                            {[
                                                { label: 'Weight (kg)', name: 'parcel_weight' },
                                                { label: 'Length (cm)', name: 'parcel_length' },
                                                { label: 'Width (cm)', name: 'parcel_width' },
                                                { label: 'Height (cm)', name: 'parcel_height' },
                                            ].map((field) => (
                                                <div key={field.name} className="space-y-1">
                                                    <Label className="text-xs">{field.label}</Label>
                                                    <Input
                                                        name={field.name}
                                                        type="number"
                                                        defaultValue={0}
                                                        required
                                                        className="h-6 text-xs"
                                                    />
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>

                                    {/* Service Type */}
                                    <Card>
                                        <CardHeader className="p-2 pb-0">
                                            <CardTitle className="text-sm">Service Type</CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-2">
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 space-y-1">
                                                    <Label className="text-xs">Service Type</Label>
                                                    <Input
                                                        name="service_type"
                                                        defaultValue="P"
                                                        required
                                                        className="h-6 text-xs"
                                                    />
                                                </div>
                                                <Button
                                                    type="submit"
                                                    className="h-6 px-2 text-xs bg-primary text-white hover:bg-primary/80"
                                                >
                                                    Calculate
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>
                        </div>
                    </form>
                </Tabs>
            </DialogContent>
        </Dialog>
        
    )
}