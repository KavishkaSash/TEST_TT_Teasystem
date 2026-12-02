import { ShipmentData, PackageDimensions, ExportLineItem } from './types'
import { DataExtractor } from './dataExtractor'

// helpers at top of file
const toDigitsOnly = (v?: string) => (v ?? "").replace(/\D+/g, "");
const asString = (v: any) => (v == null ? "" : String(v));
const cleanHs = (v?: string) => {
    const d = toDigitsOnly(v);
    // Ensure 6+ digits. Default to black tea: 090210
    if (d.length >= 6) return d;
    if (d.startsWith("0902")) return "090210";
    return "090210";
};
const cleanPhone = (v?: string) => toDigitsOnly(asString(v)).slice(0, 15);
const cleanPostal = (v?: string | number) => toDigitsOnly(asString(v));

export class ShipmentDataBuilder {
    static buildDhlShipmentData(
        data: ShipmentData,
        totalWeight: number,
        packageDimensions: PackageDimensions,
        exportLineItems: ExportLineItem[]
    ): any {
        return {
            // Recipient (Customer) Details
            recipientPostalCode: data.customerPostalCode,
            recipientPersonName: data.customerName,
            recipientEmail: data.customerEmail,
            recipientPhoneNumber: data.customerPhone,
            recipientCompanyName: data.customerName,
            recipientStreet1: data.customerAddress,
            recipientCity: data.customerCity || "Unknown City",
            recipientStateOrProvince: data.customerState || "",
            recipientCountryCode: data.customerCountryCode || "",

            // Shipper (Our Company) Details
            shipperPostalCode: '10600',
            shipperPersonName: DataExtractor.extractNameFromEmail(data.requestingUser),
            shipperCompanyName: "TEA TANG (PVT) LTD",
            shipperEmail: data.requestingUser,
            shipperPhoneNumber: "+94112345678",
            shipperStreet1: "235/4 Old Avissawella Road, Orugodawatte",
            shipperCity: "Nugegoda",
            shipperCountryCode: "LK",

            // Package Details
            weight: totalWeight,
            length: packageDimensions.length,
            width: packageDimensions.width,
            height: packageDimensions.height,
            exportLineItems: exportLineItems,

            // Courier Service Info
            courier_service_id: data.courier_service_id,
            serviceProvider: "dhl",
        }
    }

    static buildFedexShipmentData(
        data: ShipmentData,
        totalWeight: number,
        packageDimensions: PackageDimensions,
        exportLineItems: ExportLineItem[]
    ): any {
        const recipient = this.extractRecipientData(data);
        const shipper = this.extractShipperData(data);

        // Build "minimal" FedEx JSON exactly like the working sample
        // Build invoice data (auto-generated if not provided)
        const invoiceItems = exportLineItems?.length ? exportLineItems : [
            {
                itemDescription: "Tea Sample",
                manufacturingCountryCode: "LK",
                quantity: 1,
                quantityUnit: "PCS",
                unitPrice: 10,
                grossWeight: totalWeight || 1
            }
        ]

        const invoiceData = (data as any).invoiceData || {
            shipper: {
                name: shipper.name || "Tea Tang (Pvt) Ltd",
                countryCode: "LK"
            },
            recipient: {
                name: recipient.name || "Recipient",
                countryCode: (data.customerCountryCode || "").toUpperCase() || "LK"
            },
            items: invoiceItems.map(it => ({
                description: it.itemDescription || (it as any).description || "Item",
                quantity: it.quantity ?? 1,
                unitPrice: it.unitPrice ?? 0,
                hsCode: 'commodityCode' in it ? (it as any).commodityCode : undefined,
                originCountry: it.manufacturingCountryCode || "LK"
            })),
            invoiceNumber: data.reference || data.sampleData?.reference,
            invoiceDate: new Date().toISOString().split('T')[0],
            currency: "USD",
            remarks: `Sample ID: ${(data as any).sampleId || data.sampleData?.id || ''}`
        }

        return {
            labelResponseOptions: "URL_ONLY",
            requestedShipment: {
                shipper: {
                    contact: {
                        personName: shipper.name || "Shipper name",
                        phoneNumber: asString(cleanPhone(shipper.phone || "1234567891")),
                        companyName: shipper.company || "SndrConnm"
                    },
                    address: {
                        streetLines: ["235/4 Old Avissawella Road", "Orugodawatte"],
                        city: "Nugegoda",
                        // IMPORTANT: omit province for LK (FedEx often rejects it)
                        postalCode: cleanPostal("10600"),
                        countryCode: "LK"
                    }
                },
                recipients: [
                    {
                        contact: {
                            personName: recipient.name || "SHIP TO CONTACT NAME",
                            phoneNumber: asString(cleanPhone(recipient.phone || "123456789")),
                            companyName: recipient.company || "SHIP TO RECIPIENT CMPNY"
                        },
                        address: {
                            streetLines: [data.customerAddress || "Recipient Address Line 1", "Recipient Address Line 2"].filter(Boolean),
                            city: recipient.city || "Providencia",
                            // For some countries FedEx expects the admin area here. Your working JSON used country code; keep your known-good behavior if that truly works in your account.
                            stateOrProvinceCode: recipient.state || "CL",
                            postalCode: data.customerPostalCode,
                            countryCode: (data.customerCountryCode || "CL").toUpperCase()
                        }
                    }
                ],
                shipDatestamp: DataExtractor.formatShipDate() || "2024-03-13",
                serviceType: "FEDEX_INTERNATIONAL_PRIORITY",
                packagingType: "YOUR_PACKAGING",
                pickupType: "CONTACT_FEDEX_TO_SCHEDULE",

                shippingChargesPayment: {
                    paymentType: "SENDER"
                },

                labelSpecification: {
                    labelStockType: "PAPER_85X11_TOP_HALF_LABEL",
                    imageType: "PDF"
                },

                requestedPackageLineItems: [
                    {
                        weight: {
                            // keep your working sample's units: LB
                            units: "KG",
                            value: totalWeight
                        }
                    }
                ],

                customsClearanceDetail: {
                    commercialInvoice: {
                        shipmentPurpose: "SOLD"
                    },
                    dutiesPayment: {
                        payor: {
                            responsibleParty: {
                                accountNumber: {
                                    // Leave empty for server to inject from environment
                                    value: data.fedexAccountNumber || ""
                                }
                            }
                        },
                        paymentType: "SENDER"
                    },
                    commodities: (exportLineItems?.length ? exportLineItems : [{
                        itemDescription: "Commodity Description",
                        manufacturingCountryCode: "US",
                        quantity: 1,
                        quantityUnit: "PCS",
                        unitPrice: 10,
                        grossWeight: 5
                    }]).map(it => ({
                        description: it.itemDescription || "Commodity Description",
                        countryOfManufacture: it.manufacturingCountryCode || "US",
                        quantity: it.quantity ?? 1,
                        quantityUnits: it.quantityUnit || "PCS",
                        unitPrice: {
                            amount: it.unitPrice ?? 10.0,
                            currency: "USD"
                        },
                        customsValue: {
                            amount: (it.unitPrice ?? 10.0) * (it.quantity ?? 1),
                            currency: "USD"
                        },
                        weight: {
                            units: "KG", // match requestedPackageLineItems units to avoid validation traps
                            value: it.grossWeight ?? 5.0
                        },
                        // DIGITS ONLY — no dots/letters
                        harmonizedCode: cleanHs('commodityCode' in it ? it.commodityCode : "0902.10")
                    }))
                },
                shipmentSpecialServices: {
                    specialServiceTypes: [
                        "ELECTRONIC_TRADE_DOCUMENTS"
                    ],
                    etdDetail: {
                        attributes: [
                            "POST_SHIPMENT_UPLOAD_REQUESTED"
                        ]
                    }
                }
            },
            accountNumber: {
                // Leave empty for server to inject from environment
                value: data.fedexAccountNumber || ""
            },

            uploadAsEtd: true
        };
    }

    private static extractRecipientData(data: ShipmentData) {
        return {
            name: data.customerName || data.sampleData?.customer_name,
            phone: data.customerPhone || data.sampleData?.customer_phone || data.sampleData?.mobile,
            company: data.customerName || data.sampleData?.customer_company || data.customerName,
            email: data.customerEmail || data.sampleData?.customer_email || data.sampleData?.email,
            city: data.customerCity || data.sampleData?.customer_city,
            state: data.customerState || data.sampleData?.customer_state
        };
    }

    private static extractShipperData(data: ShipmentData) {
        return {
            name: DataExtractor.extractNameFromEmail(
                data.requestingUser || data.sampleData?.requesting_user_email || "unknown@teatang.com"
            ),
            phone: "0112345678", // digits only
            company: "TEA TANG (PVT) LTD"
        };
    }

    static buildDhlPickupData(
        pickupTimestamp: string,
        pickupLocationCloseTime: string,
        specialInstructions: string,
        pickupLocation: string,
        numberOfPieces: number,
        description: string,
        shipperContact: any,
        shipperAddress: any,
        pickupContact: any,
        pickupAddress: any,
        recipientContact: any,
        recipientAddress: any,
        weight: number,
        dimensions: PackageDimensions,
        customerReferences: string
    ): any {
        return {
            pickupTimestamp,
            pickupLocationCloseTime,
            specialPickupInstruction: specialInstructions,
            pickupLocation,
            numberOfPieces,
            description,
            shipper: {
                contact: {
                    personName: shipperContact.personName,
                    companyName: shipperContact.companyName,
                    phoneNumber: cleanPhone(shipperContact.phoneNumber),
                    emailAddress: shipperContact.emailAddress
                },
                address: {
                    streetLines: shipperAddress.streetLines,
                    streetLines2: shipperAddress.streetLines2 || "",
                    streetLines3: shipperAddress.streetLines3 || "",
                    city: shipperAddress.city,
                    postalCode: shipperAddress.postalCode,
                    countryCode: shipperAddress.countryCode
                }
            },
            pickup: {
                contact: {
                    personName: pickupContact.personName,
                    companyName: pickupContact.companyName,
                    phoneNumber: cleanPhone(pickupContact.phoneNumber),
                    emailAddress: pickupContact.emailAddress
                },
                address: {
                    streetLines: pickupAddress.streetLines,
                    streetLines2: pickupAddress.streetLines2 || "",
                    streetLines3: pickupAddress.streetLines3 || "",
                    city: pickupAddress.city,
                    postalCode: pickupAddress.postalCode,
                    countryCode: pickupAddress.countryCode
                }
            },
            recipient: {
                contact: {
                    personName: recipientContact.personName,
                    companyName: recipientContact.companyName,
                    phoneNumber: cleanPhone(recipientContact.phoneNumber),
                    emailAddress: recipientContact.emailAddress
                },
                address: {
                    streetLines: recipientAddress.streetLines,
                    streetLines2: recipientAddress.streetLines2 || "",
                    streetLines3: recipientAddress.streetLines3 || "",
                    city: recipientAddress.city,
                    postalCode: recipientAddress.postalCode || "",
                    countryCode: recipientAddress.countryCode
                }
            },
            weight,
            dimensions,
            customerReferences
        };
    }

    static buildFedexPickupData(pickupData: any, config?: {
        accountNumber?: string,
        carrierCode?: string
    }): any {
        console.log("Building FedEx pickup data with input:", pickupData, "and config:", config)
        // Default configuration
        const defaultConfig = {
            accountNumber: process.env.FEDEX_ACCOUNT_NUMBER,
            carrierCode: "FDXE"
        };

        const finalConfig = { ...defaultConfig, ...config };

        // Convert the generic PickupData to simplified FedEx-specific format
        return {
            associatedAccountNumber: {
                value: finalConfig.accountNumber
            },
            originDetail: {
                pickupLocation: {
                    contact: {
                        personName: pickupData.pickup?.contact?.personName || pickupData.shipper?.contact?.personName,
                        phoneNumber: cleanPhone(pickupData.pickup?.contact?.phoneNumber || pickupData.shipper?.contact?.phoneNumber)
                    },
                    address: {
                        streetLines: pickupData.pickup?.address?.streetLines || pickupData.shipper?.address?.streetLines || [],
                        city: pickupData.pickup?.address?.city || pickupData.shipper?.address?.city,
                        stateOrProvinceCode: pickupData.pickup?.address?.stateOrProvinceCode || pickupData.shipper?.address?.stateOrProvinceCode || "",
                        postalCode: pickupData.pickup?.address?.postalCode || pickupData.shipper?.address?.postalCode,
                        countryCode: pickupData.pickup?.address?.countryCode || pickupData.shipper?.address?.countryCode
                    }
                },
                readyDateTimestamp: pickupData.pickupTimestamp,
                customerCloseTime: pickupData.pickupLocationCloseTime
            },
            carrierCode: finalConfig.carrierCode
        };
    }
}