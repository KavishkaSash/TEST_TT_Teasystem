// hooks/useVendors.ts
'use client';

import { useEffect, useMemo, useState } from 'react';

export type Vendor = {
    id: number | string;
    name: string;
    address?: string;
    email?: string;
};

export function useVendors() {
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                setLoading(true);
                setError(null);

                // TODO: replace with your real API (Odoo) call.
                // Must return ONLY contacts that have the Vendor tag.
                // For now, a placeholder list:
                const resp: Vendor[] = [
                    { id: 1, name: 'FLEXI PRINTS', address: 'No. 12, Colombo', email: 'info@flexi.lk' },
                    { id: 2, name: 'UNIDIL', address: 'Kelaniya', email: 'contact@unidil.com' },
                    { id: 3, name: 'TINPAK (PVT) LTD', address: 'Ja-Ela', email: 'hello@tinpak.lk' },
                ];

                if (!alive) return;
                setVendors(Array.isArray(resp) ? resp : []);
            } catch (e: any) {
                if (!alive) return;
                setError(e?.message || 'Failed to load suppliers');
                setVendors([]);
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => {
            alive = false;
        };
    }, []);

    const safeVendors = useMemo(() => vendors ?? [], [vendors]);
    return { vendors: safeVendors, loading, error };
}
