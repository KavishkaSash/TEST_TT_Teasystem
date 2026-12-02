"use client"

import React from "react"
import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PackageIcon, MapPinIcon, TruckIcon, Clock, DollarSign, AlertCircle } from "lucide-react"
import { useDhlApiMethods } from "@/hooks/useDhlApiMethods"
import DhlRates from "./SampleTracking/DHL/DhlRates"
import { toast } from "./ui/use-toast"
import { useSampleApiMethods } from "@/hooks/useSampleApiMethods"
import { Sample } from "@/app/types/sample"


export default function ShippingForm(id: { id: number }) {


    const [activeTab, setActiveTab] = useState("shipping")
    const [formData, setFormData] = useState({
        shipperPostalCode: "",
        recipientPostalCode: "",
        shipperStreet1: "",
        shipperStreet2: "",
        shipperCity: "",
        shipperCountryCode: "LK",
        recipientStreet1: "",
        recipientStreet2: "",
        recipientCity: "",
        recipientCountryCode: "US",
        weight: 0,
        length: 0,
        width: 0,
        height: 0,
        serviceType: "P",
        packageSize: "small",
    })
    const [loading, setLoading] = useState(true);
    const [dhlEstimates, setDhlEstimates] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { getDhlRatesInfo, createShipment } = useDhlApiMethods()
    const [sampleData, setSampleData] = useState<Sample>(

    )
    const { getSampleById } = useSampleApiMethods()


    const fetchSampleData = async () => {
        try {
            setLoading(true)
            console.log(`Attempting to fetch data for sample ID: ${id}`)
            const response = await getSampleById(id.id);
            const data = response.data;

            setSampleData(data);


        } catch (error) {
            console.error("Error fetching sample data:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchSampleData()
    }, [])


    // Helper function to parse DHL response and format it for display
    const parseDhlResponse = (responseData: any) => {
        try {
            const soapBody = responseData?.data?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body'];
            const rateResponse = soapBody?.['rateresp:RateResponse'];
            const provider = rateResponse?.Provider;
            const service = provider?.Service;

            if (!service) {
                throw new Error('Invalid response structure');
            }

            // Parse delivery time
            const deliveryTime = service.DeliveryTime;
            const deliveryDate = new Date(deliveryTime);
            const today = new Date();
            const deliveryDays = Math.ceil((deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

            // Parse charges
            const totalAmount = service.TotalNet?.Amount;
            const currency = service.TotalNet?.Currency || 'USD';
            const charges = service.Charges?.Charge || [];

            const serviceTypeMap: { [key: string]: string } = {
                'P': 'Express Worldwide',
                'E': 'Express',
                'S': 'Standard'
            };

            return [{
                courier: "DHL",
                serviceType: serviceTypeMap[service.$.type] || service.$.type,
                serviceCode: service.$.type,
                totalCharge: parseFloat(totalAmount),
                currency: currency,
                deliveryDays: Math.max(1, deliveryDays),
                deliveryTime: deliveryTime,
                cutoffTime: service.CutoffTime,
                charges: charges.map((charge: any) => ({
                    type: charge.ChargeType,
                    amount: parseFloat(charge.ChargeAmount),
                    code: charge.ChargeCode
                })),
                isRealRate: true
            }];
        } catch (error) {
            console.error('Error parsing DHL response:', error);
            throw new Error('Failed to parse DHL response');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        // Validate required fields
        const requiredFields = [
            'shipperStreet1', 'shipperCity', 'shipperPostalCode', 'shipperCountryCode',
            'recipientStreet1', 'recipientCity', 'recipientPostalCode', 'recipientCountryCode',
            'weight', 'length', 'width', 'height'
        ];

        for (const field of requiredFields) {
            if (!formData[field as keyof typeof formData]) {
                setError(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
                setIsLoading(false);
                return;
            }
        }

        // Convert form data to the format expected by DHL API
        const transformedData = {
            shipperPostalCode: formData.shipperPostalCode,
            recipientPostalCode: formData.recipientPostalCode,
            shipperStreet1: formData.shipperStreet1,
            shipperStreet2: formData.shipperStreet2,
            shipperCity: formData.shipperCity,
            shipperCountryCode: formData.shipperCountryCode,
            recipientStreet1: formData.recipientStreet1,
            recipientStreet2: formData.recipientStreet2,
            recipientCity: formData.recipientCity,
            recipientCountryCode: formData.recipientCountryCode,
            weight: (formData.weight),
            length: (formData.length),
            width: (formData.width),
            height: (formData.height),
            serviceType: formData.serviceType
        };

        try {
            console.log('Sending data to DHL API:', transformedData);
            const response = await getDhlRatesInfo(transformedData);
            console.log('DHL API Response:', response);

            const parsedEstimates = parseDhlResponse(response);
            setDhlEstimates(parsedEstimates);
        } catch (error: any) {
            console.error("Error fetching DHL rates:", error);
            setError(error.message || "Failed to fetch DHL rates. Please check your input and try again.");
            setDhlEstimates([]);
        } finally {
            setIsLoading(false);
        }
    };
    const sendPackage = () => async () => {
        setIsLoading(true);
        const requiredFields = [
            'shipperStreet1', 'shipperCity', 'shipperPostalCode', 'shipperCountryCode',
            'recipientStreet1', 'recipientCity', 'recipientPostalCode', 'recipientCountryCode',
            'weight', 'length', 'width', 'height'
        ];

        for (const field of requiredFields) {
            if (!formData[field as keyof typeof formData]) {
                setError(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
                setIsLoading(false);
                return;
            }
        }

        // Convert form data to the format expected by DHL API
        const transformedData = {
            shipperPostalCode: formData.shipperPostalCode,
            recipientPostalCode: formData.recipientPostalCode,
            shipperStreet1: formData.shipperStreet1,
            shipperStreet2: formData.shipperStreet2,
            shipperCity: formData.shipperCity,
            shipperCountryCode: formData.shipperCountryCode,
            recipientStreet1: formData.recipientStreet1,
            recipientStreet2: formData.recipientStreet2,
            recipientCity: formData.recipientCity,
            recipientCountryCode: formData.recipientCountryCode,
            weight: (formData.weight),
            length: (formData.length),
            width: (formData.width),
            height: (formData.height),
            serviceType: formData.serviceType,
            "exportLineItems": [
                {
                    "commodityCode": "FG57",
                    "exportReasonType": "PERMANENT",
                    "itemNumber": 1,
                    "quantity": 20,
                    "quantityUnit": "PCS",
                    "itemDescription": "Color Book",
                    "unitPrice": 10,
                    "netWeight": 18,
                    "grossWeight": 21,
                    "manufacturingCountryCode": "CN"
                }
            ]
        };
        try {
            const response = await createShipment(transformedData);

            console.log('DHL Package Response:', response);
            if (response?.status === 'success') {
                toast({
                    title: "Package Sent Successfully",
                    description: `Your package has been sent with tracking number: ${response.trackingNumber}`,
                    variant: "success"
                });
            }
        } catch (error: any) {
            console.error("Error sending DHL package:", error);
            setError(error.message || "Failed to send DHL package. Please check your input and try again.");
            setDhlEstimates([]);
        }
        finally {
            setIsLoading(false);
        }
    }




    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        })
        // Clear error when user starts typing
        if (error) setError(null);
    }

    const handleSelectChange = (name: string, value: string) => {
        setFormData({
            ...formData,
            [name]: value,
        })
        if (error) setError(null);
    }

    // Initialize address data once when SampleData is available
    useEffect(() => {
        if (sampleData?.customer?.address) {
            setFormData(prev => ({
                ...prev,
                recipientStreet1: sampleData.customer.address
            }));
        }
    }, [sampleData]);

    const displayEstimates = useMemo(() => {
        return dhlEstimates.length > 0 ? dhlEstimates : [];
    }, [dhlEstimates]);

    return (
        <div className="max-w-full p-2 space-y-4">
            <h1 className="text-xl font-semibold text-center mb-2">Shipping Details</h1>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <p className="text-sm text-red-800">{error}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Shipper Information */}
                    <Card>
                        <CardHeader className="bg-slate-50 px-4 py-2 rounded-t-lg">
                            <div className="flex items-center gap-2">
                                <MapPinIcon className="h-4 w-4 text-slate-600" />
                                <CardTitle className="text-lg">Shipper Information</CardTitle>
                            </div>
                            <CardDescription className="text-sm">Sender details</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-1 space-y-3">
                            <div className="space-y-2">
                                <div>
                                    <Label htmlFor="shipperStreet1" className="text-sm">Street Address 1</Label>
                                    <Input
                                        id="shipperStreet1"
                                        className="h-9 text-sm"
                                        name="shipperStreet1"
                                        value={formData.shipperStreet1}
                                        onChange={handleChange}
                                        placeholder="Street address"
                                        required
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="shipperStreet2" className="text-sm">Street Address 2 (Optional)</Label>
                                    <Input
                                        id="shipperStreet2"
                                        className="h-9 text-sm"
                                        name="shipperStreet2"
                                        value={formData.shipperStreet2}
                                        onChange={handleChange}
                                        placeholder="Apartment, suite, unit, etc."
                                    />
                                </div>
                                <div className="grid md:grid-cols-3 gap-3">
                                    <div>
                                        <Label htmlFor="shipperCity" className="text-sm">City</Label>
                                        <Input
                                            id="shipperCity"
                                            className="h-9 text-sm"
                                            name="shipperCity"
                                            value={formData.shipperCity}
                                            onChange={handleChange}
                                            placeholder="City"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="shipperPostalCode" className="text-sm">Postal Code</Label>
                                        <Input
                                            id="shipperPostalCode"
                                            className="h-9 text-sm"
                                            name="shipperPostalCode"
                                            value={formData.shipperPostalCode}
                                            onChange={handleChange}
                                            placeholder="Postal code"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="shipperCountryCode" className="text-sm">Country</Label>
                                        <Select
                                            value={formData.shipperCountryCode}
                                            onValueChange={(value) => handleSelectChange("shipperCountryCode", value)}
                                        >
                                            <SelectTrigger id="shipperCountryCode" className="h-9 text-sm">
                                                <SelectValue placeholder="Select country" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="LK" className="text-sm">Sri Lanka (LK)</SelectItem>
                                                <SelectItem value="US" className="text-sm">United States (US)</SelectItem>
                                                <SelectItem value="SG" className="text-sm">Singapore (SG)</SelectItem>
                                                <SelectItem value="GB" className="text-sm">United Kingdom (GB)</SelectItem>
                                                <SelectItem value="AU" className="text-sm">Australia (AU)</SelectItem>
                                                <SelectItem value="DE" className="text-sm">Germany (DE)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recipient Information */}
                    <Card>
                        <CardHeader className="bg-slate-50 px-4 py-2 rounded-t-lg">
                            <div className="flex items-center gap-2">
                                <TruckIcon className="h-4 w-4 text-slate-600" />
                                <CardTitle className="text-lg">Recipient Information</CardTitle>
                            </div>
                            <CardDescription className="text-sm">Receiver details</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-1 space-y-3">
                            <div className="space-y-2">
                                <div>
                                    <Label htmlFor="recipientStreet1" className="text-sm">Street Address 1</Label>
                                    <Input
                                        id="recipientStreet1"
                                        className="h-9 text-sm"
                                        name="recipientStreet1"
                                        value={formData.recipientStreet1}
                                        onChange={handleChange}
                                        placeholder="Street address"
                                        required
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="recipientStreet2" className="text-sm">Street Address 2 (Optional)</Label>
                                    <Input
                                        id="recipientStreet2"
                                        className="h-9 text-sm"
                                        name="recipientStreet2"
                                        value={formData.recipientStreet2}
                                        onChange={handleChange}
                                        placeholder="Apartment, suite, unit, etc."
                                    />
                                </div>
                                <div className="grid md:grid-cols-3 gap-3">
                                    <div>
                                        <Label htmlFor="recipientCity" className="text-sm">City</Label>
                                        <Input
                                            id="recipientCity"
                                            className="h-9 text-sm"
                                            name="recipientCity"
                                            value={formData.recipientCity}
                                            onChange={handleChange}
                                            placeholder="City"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="recipientPostalCode" className="text-sm">Postal Code</Label>
                                        <Input
                                            id="recipientPostalCode"
                                            className="h-9 text-sm"
                                            name="recipientPostalCode"
                                            value={formData.recipientPostalCode}
                                            onChange={handleChange}
                                            placeholder="Postal code"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="recipientCountryCode" className="text-sm">Country</Label>
                                        <Select
                                            value={formData.recipientCountryCode}
                                            onValueChange={(value) => handleSelectChange("recipientCountryCode", value)}
                                        >
                                            <SelectTrigger id="recipientCountryCode" className="h-9 text-sm">
                                                <SelectValue placeholder="Select country" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="US" className="text-sm">United States (US)</SelectItem>
                                                <SelectItem value="LK" className="text-sm">Sri Lanka (LK)</SelectItem>
                                                <SelectItem value="SG" className="text-sm">Singapore (SG)</SelectItem>
                                                <SelectItem value="GB" className="text-sm">United Kingdom (GB)</SelectItem>
                                                <SelectItem value="AU" className="text-sm">Australia (AU)</SelectItem>
                                                <SelectItem value="DE" className="text-sm">Germany (DE)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Package Details */}
                <Card>
                    <CardHeader className="bg-slate-50 px-4 py-2 rounded-t-lg">
                        <div className="flex items-center gap-2">
                            <PackageIcon className="h-4 w-4 text-slate-600" />
                            <CardTitle className="text-lg">Package Details</CardTitle>
                        </div>
                        <CardDescription className="text-sm">Dimensions and service type</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label htmlFor="weight" className="text-sm">Weight (kg)</Label>
                                <Input
                                    id="weight"
                                    className="h-9 text-sm"
                                    name="weight"
                                    type="number"
                                    step="0.1"
                                    min="0.1"
                                    value={formData.weight}
                                    onChange={handleChange}
                                    placeholder="1.0"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="packageSize" className="text-sm">Package Size</Label>
                                <Select
                                    value={formData.packageSize}
                                    onValueChange={(value) => {
                                        const newData = { ...formData, packageSize: value };
                                        switch (value) {
                                            case 'small':
                                                newData.length = 10;
                                                newData.width = 10;
                                                newData.height = 10;
                                                break;
                                            case 'medium':
                                                newData.length = 20;
                                                newData.width = 20;
                                                newData.height = 20;
                                                break;
                                            case 'large':
                                                newData.length = 30;
                                                newData.width = 30;
                                                newData.height = 30;
                                                break;
                                            case 'custom':
                                                // Reset custom dimensions
                                                newData.length = 0;
                                                newData.width = 0;
                                                newData.height = 0;
                                                break;
                                        }
                                        setFormData(newData);
                                    }}
                                >
                                    <SelectTrigger id="packageSize" className="h-9 text-sm">
                                        <SelectValue placeholder="Select package size" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="small" className="text-sm">Small (10x10x10 cm)</SelectItem>
                                        <SelectItem value="medium" className="text-sm">Medium (20x20x20 cm)</SelectItem>
                                        <SelectItem value="large" className="text-sm">Large (30x30x30 cm)</SelectItem>
                                        <SelectItem value="custom" className="text-sm">Custom Dimensions</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {formData.packageSize === 'custom' && (
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <Label htmlFor="length" className="text-sm">Length (cm)</Label>
                                    <Input
                                        id="length"
                                        className="h-9 text-sm"
                                        name="length"
                                        type="number"
                                        min="1"
                                        value={formData.length}
                                        onChange={handleChange}
                                        placeholder="10"
                                        required
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="width" className="text-sm">Width (cm)</Label>
                                    <Input
                                        id="width"
                                        className="h-9 text-sm"
                                        name="width"
                                        type="number"
                                        min="1"
                                        value={formData.width}
                                        onChange={handleChange}
                                        placeholder="10"
                                        required
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="height" className="text-sm">Height (cm)</Label>
                                    <Input
                                        id="height"
                                        className="h-9 text-sm"
                                        name="height"
                                        type="number"
                                        min="1"
                                        value={formData.height}
                                        onChange={handleChange}
                                        placeholder="10"
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <Label htmlFor="serviceType" className="text-sm">Service Type</Label>
                            <Select
                                value={formData.serviceType}
                                onValueChange={(value) => handleSelectChange("serviceType", value)}
                            >
                                <SelectTrigger id="serviceType" className="h-9 text-sm">
                                    <SelectValue placeholder="Select service type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="P" className="text-sm">Express Worldwide (P)</SelectItem>
                                    <SelectItem value="E" className="text-sm">Express (E)</SelectItem>
                                    <SelectItem value="S" className="text-sm">Standard (S)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between px-4 py-3">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-9 px-3 text-sm"
                            onClick={() => setActiveTab("shipping")}
                        >
                            Back
                        </Button>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="submit"
                                className="h-9 px-4 text-sm"
                                disabled={isLoading}
                            >
                                {isLoading ? "Calculating..." : "Get Shipping Rates"}
                            </Button>
                            <Button
                                type="button"
                                onClick={sendPackage()}
                                className="h-9 px-4 text-sm"
                                disabled={isLoading}
                            >
                                {isLoading ? "...." : "sendPackage"}
                            </Button>
                        </div>
                    </CardFooter>

                    {/* Shipping Estimates */}
                    <Card>
                        <CardHeader className="bg-blue-50 px-4 py-2 rounded-t-lg">
                            <div className="flex items-center gap-2">
                                <DollarSign className="h-4 w-4 text-blue-600" />
                                <CardTitle className="text-lg text-blue-900">Shipping Estimates</CardTitle>
                            </div>
                            <CardDescription className="text-sm text-blue-700">
                                {dhlEstimates.length > 0 ?
                                    "Real-time DHL rates" :
                                    "Sample estimates (submit for real rates)"
                                }
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <div className="grid gap-3">
                                {isLoading ? (
                                    <div className="p-4 text-center text-gray-500">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                                        Loading rates...
                                    </div>
                                ) : (
                                    displayEstimates.map((estimate, index) => (
                                        <EstimateCard
                                            key={estimate.serviceType || estimate.courier || index}
                                            estimate={estimate}
                                            index={index}
                                        />
                                    ))
                                )}
                            </div>

                            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <p className="text-sm text-yellow-800">
                                    <strong>Note:</strong> {dhlEstimates.length > 0 ?
                                        "Actual rates calculated by DHL API based on your shipment details" :
                                        "Sample estimates shown - fill out the form and submit to get real DHL rates"
                                    }
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </Card>
            </form>
        </div>
    )
}
const EstimateCard = React.memo(function EstimateCard({ estimate, index }: any) {
    return (
        <div
            className={`p-4 rounded-lg border-2 ${estimate.isRealRate
                ? 'border-blue-200 bg-blue-50'
                : index === 0
                    ? 'border-green-200 bg-green-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
        >
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="font-semibold text-lg">
                        {estimate.courier || "DHL"}
                    </div>
                    <div className="text-sm text-gray-600">
                        {estimate.serviceType}
                    </div>
                    {estimate.isRealRate && (
                        <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                            Live Rate
                        </div>
                    )}
                    {!estimate.isRealRate && index === 0 && (
                        <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                            Sample
                        </div>
                    )}
                </div>
                <div className="text-right">
                    <div className="font-bold text-xl text-blue-600">
                        {estimate.currency && estimate.currency !== 'USD' ? estimate.currency + ' ' : '$'}
                        {estimate.fee || estimate.totalCharge}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Clock className="h-3 w-3" />
                        {estimate.estimatedDelivery || estimate.deliveryDays} days
                    </div>
                </div>
            </div>

            {/* Show detailed charges for real DHL rates */}
            {estimate.isRealRate && estimate.charges && (
                <DhlRates estimate={estimate} />
            )}
        </div>
    );
});

EstimateCard.displayName = 'EstimateCard';
