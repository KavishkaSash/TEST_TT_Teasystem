export interface TeaStandard {
    id: string
    name: string
    standerd_code?: string;
    net_weight: number
    product_type?: 'regular' | 'custom' | 'standard' | 'lot'
    reference?: string
    blend_balance?: string
    active?: boolean
    lot_details?: {
        display_name: string
        categ_name: string
        invoiceNo: string
        lotNo: string
        grade: string
        standard: string
        boxNo: string
        gardenMark: string
        storeLocation: string
        product_id: number
        source_type: string
        freeBags: number
        active: boolean
    }
}

export interface BlendBalance {
    product_id: number
    id: string
    name: string
    description?: string
    standard?: string
    weight: number
}

// Add other shared types here as needed...