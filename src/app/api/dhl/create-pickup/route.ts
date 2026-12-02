import { NextRequest, NextResponse } from 'next/server';
import { createDhlPickup } from '@/lib/dhlService';

// --- helpers ---------------------------------------------------------------

type DhlNotificationRaw = { $?: { code?: string }; Message?: string };
type DhlSoapEnvelope = {
    ['SOAP-ENV:Envelope']?: {
        ['SOAP-ENV:Body']?: {
            ['pickup:PickupResponse']?: {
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
    const fromSoap = soap?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body']?.['pickup:PickupResponse']?.Notification ?? [];

    // Already flattened "Notification"
    const flat = Array.isArray(payload?.Notification) ? payload.Notification : [];

    // Merge in priority order: explicit DHL array → SOAP → single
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
    return fallback ?? 'Unknown error occurred';
}

// --- main handler ----------------------------------------------------------

export async function POST(req: NextRequest) {
    try {
        const pickupData = await req.json();
        console.log('Received pickup request:', pickupData);

        // Validate required fields
        if (!pickupData.pickupTimestamp || !pickupData.pickupLocationCloseTime) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Missing required pickup timing information'
                },
                { status: 400 }
            );
        }

        if (!pickupData.shipper || !pickupData.pickup || !pickupData.recipient) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Missing required address information (shipper, pickup, recipient)'
                },
                { status: 400 }
            );
        }

        if (!pickupData.weight || !pickupData.dimensions) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Missing required package information (weight, dimensions)'
                },
                { status: 400 }
            );
        }

        // Call DHL pickup service
        const result = await createDhlPickup(pickupData);

        if (!result.success) {
            const notifs = getSoapNotifications(result);
            const errorMessage = buildMessageFromNotifications(notifs, 'Failed to create DHL pickup request');

            console.error('DHL pickup failed:', errorMessage);

            return NextResponse.json(
                {
                    success: false,
                    error: errorMessage,
                    data: result.data,
                    Notification: notifs
                },
                { status: 422 }
            );
        }

        // Extract success information from the response
        const responseData = result.data;
        const notifs = getSoapNotifications(responseData);

        // Check if there are any error notifications even in a successful response
        const errorNotifs = notifs.filter(n =>
            n?.$?.code && !['0', '200'].includes(n.$.code)
        );

        if (errorNotifs.length > 0) {
            const errorMessage = buildMessageFromNotifications(errorNotifs, 'DHL pickup request encountered issues');

            return NextResponse.json(
                {
                    success: false,
                    error: errorMessage,
                    data: responseData,
                    Notification: notifs
                },
                { status: 422 }
            );
        }

        // Success case
        const successMessage = buildMessageFromNotifications(notifs, 'Pickup request created successfully');

        // Extract dispatch confirmation number from the result
        const dispatchConfirmationNumber = result.dispatchConfirmationNumber;

        console.log('DHL pickup successful:', successMessage);
        if (dispatchConfirmationNumber) {
            console.log('Dispatch Confirmation Number:', dispatchConfirmationNumber);
        }

        return NextResponse.json({
            success: true,
            message: successMessage,
            confirmationNumber: dispatchConfirmationNumber,
            data: responseData,
            Notification: notifs
        });

    } catch (error: any) {
        console.error('Pickup API error:', error);

        return NextResponse.json(
            {
                success: false,
                error: error.message || 'Internal server error occurred while creating pickup request',
                details: process.env.NODE_ENV === 'development' ? error.stack : undefined
            },
            { status: 500 }
        );
    }
}