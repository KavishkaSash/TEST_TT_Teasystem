// utils/dhlError.ts
export type NormalizedNotification = { code?: string | null; message?: string | null };

export function extractDhlMessages(payload: any): string[] {
    if (!payload) return [];

    const msgs: string[] = [];

    // Normalized list (from the server code I gave earlier)
    if (Array.isArray(payload?.notifications)) {
        for (const n of payload.notifications) {
            if (n?.message) msgs.push(String(n.message));
        }
    }

    // Raw DHL array
    if (Array.isArray(payload?.Notification)) {
        for (const n of payload.Notification) {
            if (n?.Message) msgs.push(String(n.Message));
        }
    }

    // Single fields commonly seen in API errors
    if (payload?.notification?.Message) msgs.push(String(payload.notification.Message));
    if (payload?.notification?.message) msgs.push(String(payload.notification.message));
    if (payload?.message) msgs.push(String(payload.message));
    if (payload?.error && typeof payload.error === 'string') msgs.push(payload.error);

    // De-dupe + trim
    return Array.from(new Set(msgs.map(s => s.trim()).filter(Boolean)));
}
