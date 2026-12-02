import { NextRequest, NextResponse } from 'next/server';
import { createDhlShipment } from '@/lib/dhlService';
import { storePdfData } from '../download-pdfs/[id]/route';

// --- helpers ---------------------------------------------------------------

type DhlNotificationRaw = { $?: { code?: string }; Message?: string };
type DhlSoapEnvelope = {
    ['SOAP-ENV:Envelope']?: {
        ['SOAP-ENV:Body']?: {
            ['shipresp:ShipmentResponse']?: {
                Notification?: DhlNotificationRaw[];
            };
        };
    };
};

function getSoapNotifications(payload: any): DhlNotificationRaw[] {
    // Top-level normalized or single notification
    const single = payload?.notification
        ? [{ $: { code: String(payload.notification.code ?? '') }, Message: payload.notification.message ?? payload.notification.Message }]
        : [];

    // SOAP-wrapped notifications
    const soap = (payload?.data ?? payload) as DhlSoapEnvelope;
    const fromSoap = soap?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.['shipresp:ShipmentResponse']?.Notification ?? [];

    // Already flattened â€œNotificationâ€
    const flat = Array.isArray(payload?.Notification) ? payload.Notification : [];

    // Merge in priority order: explicit DHL array â†’ SOAP â†’ single
    const out = [...flat, ...fromSoap, ...single].filter(Boolean);

    // Deduplicate by message text
    const seen = new Set<string>();
    const unique = out.filter(n => {
        const m = n?.Message?.trim();
        if (!m) return false;
        if (seen.has(m)) return false;
        seen.add(m);
        return true;
    });

    return unique;
}

function buildMessageFromNotifications(notifs: DhlNotificationRaw[], fallback?: string): string {
    if (notifs.length > 0) {
        // Join multiple DHL messages with " | " for readability
        return notifs.map(n => n?.Message?.trim()).filter(Boolean).join(' | ');
    }
    if (typeof fallback === 'string' && fallback.trim()) return fallback.trim();
    return 'Shipment creation failed.';
}

function stripEmpty(obj: any): any {
    if (obj === null || obj === undefined) return undefined;
    if (Array.isArray(obj)) {
        const arr = obj.map(stripEmpty).filter(v => v !== undefined);
        return arr.length ? arr : undefined;
    }
    if (typeof obj === 'object') {
        const out: any = {};
        Object.entries(obj).forEach(([k, v]) => {
            const cleaned = stripEmpty(v);
            if (cleaned !== undefined && cleaned !== 'undefined') out[k] = cleaned;
        });
        return Object.keys(out).length ? out : undefined;
    }
    if (typeof obj === 'string' && !obj.trim()) return undefined;
    if (obj === 'undefined') return undefined;
    return obj;
}

function ensureInvoiceNumber(data: any): any {
    const copy = { ...data };
    const invPath = copy?.InternationalDetail?.ExportDeclaration;
    if (invPath) {
        invPath.InvoiceNumber =
            invPath.InvoiceNumber && invPath.InvoiceNumber !== 'undefined'
                ? invPath.InvoiceNumber
                : `INV-${Date.now()}`;
    }
    return copy;
}

// --- route -----------------------------------------------------------------

export async function POST(req: NextRequest) {
    try {
        const data = await req.json();

        // Validate required fields
        if (!data.shipperPostalCode || !data.recipientPostalCode) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Missing required fields: shipperPostalCode, recipientPostalCode.",
                    required: ["shipperPostalCode", "recipientPostalCode"],
                },
                { status: 400 }
            );
        }

        if (!data.exportLineItems || data.exportLineItems.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Export line items are required for international shipments.",
                    example: {
                        exportLineItems: [
                            {
                                commodityCode: "FG57",
                                exportReasonType: "PERMANENT",
                                itemNumber: 1,
                                quantity: 20,
                                quantityUnit: "PCS",
                                itemDescription: "Color Book",
                                unitPrice: 10,
                                netWeight: 18,
                                grossWeight: 21,
                                manufacturingCountryCode: "CN",
                            },
                        ],
                    },
                },
                { status: 400 }
            );
        }

        // Sanitize payload before sending to DHL
        const sanitized = stripEmpty(ensureInvoiceNumber(data));

        // Call DHL service
        const result = await createDhlShipment(sanitized);

        if (!result?.success) {
            const notifications = getSoapNotifications(result);
            const message = buildMessageFromNotifications(notifications, result?.message);

            return NextResponse.json(
                {
                    success: false,
                    message,
                    trackingNumber: result?.shipmentId ?? null,
                    tracking_Number: result?.trackingNumber ?? null,
                    downloadUrl: result?.downloadUrl ?? null,
                    Notification: notifications,
                    notifications: notifications.map((n) => ({
                        code: n?.$?.code ?? null,
                        message: n?.Message ?? null,
                    })),
                },
                { status: 422 }
            );
        }

        // Store PDF data for download
        if (result.shipmentId && result.trackingNumber) {
            if (result.labelPdf) {
                storePdfData(
                    result.shipmentId,
                    result.labelPdf,
                    `shipping-label-${result.shipmentId}.pdf`
                );
                storePdfData(
                    result.trackingNumber,
                    result.labelPdf,
                    `shipping-label-${result.trackingNumber}.pdf`
                );
            }

            if (result.invoicePdf) {
                storePdfData(
                    `${result.shipmentId}-invoice`,
                    result.invoicePdf,
                    `commercial-invoice-${result.shipmentId}.pdf`
                );
                storePdfData(
                    `${result.trackingNumber}-invoice`,
                    result.invoicePdf,
                    `commercial-invoice-${result.trackingNumber}.pdf`
                );
            }

            if (!result.labelPdf && !result.invoicePdf) {
                let extractedLabel = null;
                let extractedInvoice = null;

                if (result.data) {
                    const soapBody = result.data?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body'];
                    const shipmentResponse = soapBody?.['shipresp:ShipmentResponse'];

                    if (shipmentResponse) {
                        if (shipmentResponse.LabelImage?.GraphicImage) {
                            extractedLabel = shipmentResponse.LabelImage.GraphicImage;
                        }

                        if (shipmentResponse.Documents?.Document?.DocumentImage) {
                            extractedInvoice = shipmentResponse.Documents.Document.DocumentImage;
                        }
                    }

                    if (!extractedLabel) {
                        const searchForGraphicImage = (obj: any): string | null => {
                            if (!obj || typeof obj !== 'object') return null;
                            if (obj.GraphicImage && typeof obj.GraphicImage === 'string') return obj.GraphicImage;
                            for (const key in obj) {
                                if (obj.hasOwnProperty(key)) {
                                    const searchResult = searchForGraphicImage(obj[key]);
                                    if (searchResult) return searchResult;
                                }
                            }
                            return null;
                        };

                        extractedLabel = searchForGraphicImage(result.data);
                    }

                    if (!extractedInvoice) {
                        const searchForDocumentImage = (obj: any): string | null => {
                            if (!obj || typeof obj !== 'object') return null;
                            if (obj.DocumentImage && typeof obj.DocumentImage === 'string') return obj.DocumentImage;
                            for (const key in obj) {
                                if (obj.hasOwnProperty(key)) {
                                    const searchResult = searchForDocumentImage(obj[key]);
                                    if (searchResult) return searchResult;
                                }
                            }
                            return null;
                        };

                        extractedInvoice = searchForDocumentImage(result.data);
                    }
                }

                if (extractedLabel) {
                    storePdfData(
                        result.shipmentId,
                        extractedLabel,
                        `shipping-label-${result.shipmentId}.pdf`,
                    );
                    storePdfData(
                        result.trackingNumber,
                        extractedLabel,
                        `shipping-label-${result.trackingNumber}.pdf`,
                    );
                }

                if (extractedInvoice) {
                    storePdfData(
                        `${result.shipmentId}-invoice`,
                        extractedInvoice,
                        `commercial-invoice-${result.shipmentId}.pdf`,
                    );
                    storePdfData(
                        `${result.trackingNumber}-invoice`,
                        extractedInvoice,
                        `commercial-invoice-${result.trackingNumber}.pdf`,
                    );
                }
            }
        }

        let labelPdf = null;
        let invoicePdf = null;

        if (result.labelPdf) {
            labelPdf = result.labelPdf;
        }

        if (result.invoicePdf) {
            invoicePdf = result.invoicePdf;
        }

        if (!labelPdf || !invoicePdf) {
            const soapBody = result.data?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body'];
            const shipmentResponse = soapBody?.['shipresp:ShipmentResponse'];

            if (shipmentResponse) {
                if (!labelPdf && shipmentResponse.LabelImage?.GraphicImage) {
                    labelPdf = shipmentResponse.LabelImage.GraphicImage;
                }

                if (!invoicePdf && shipmentResponse.Documents?.Document?.DocumentImage) {
                    invoicePdf = shipmentResponse.Documents.Document.DocumentImage;
                }
            }
        }

        return NextResponse.json({
            success: true,
            message: "Shipment has been created successfully.",
            trackingNumber: result.shipmentId,
            tracking: result.trackingNumber,
            downloadUrl: result.downloadUrl,
            labelPdf: labelPdf,
            invoicePdf: invoicePdf,
        });
    } catch (error: any) {
        console.error("DHL Shipment API Error:", error);

        if (error?.response) {
            const status = error.response.status || 500;
            const details = error.response.data;
            const notifications = getSoapNotifications(details);
            const message = buildMessageFromNotifications(notifications, error?.message);

            return NextResponse.json(
                {
                    success: false,
                    message,
                    Notification: notifications,
                    notifications: notifications.map((n) => ({
                        code: n?.$?.code ?? null,
                        message: n?.Message ?? null,
                    })),
                },
                { status }
            );
        }

        if (error?.request) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Network Error: Failed to connect to DHL Shipment API",
                },
                { status: 502 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: error?.message ?? "Unexpected server error.",
            },
            { status: 500 }
        );
    }
}
