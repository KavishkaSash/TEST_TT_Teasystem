export interface TeaStandard {
    id: string
    name: string
    standerd_code?: string  // Make it optional to match the other definition
    net_weight: number
    product_type?: 'regular' | 'custom' | 'standard' | 'lot'
    blend_balance?: string
    reference?: string
}

// Existing types from the current component
export interface Lead {
    lead_id: number | null
    id: number
    name: string
    email: boolean | string | undefined
    phone: boolean | string | undefined
    mobile: boolean | string | undefined
    stage_id: number
    stage_name: string
    user_id: number
    user_name: string
    country_id: number
    country_name: string
    create_date: string
    tags: string[]
    type: 'lead'
}

export interface Customer {
    id: number
    lead_id: number | null
    name: string
    email: boolean | string | undefined
    mobile: boolean | string | undefined
    address: string | undefined
    country: string | null | undefined
    type: 'customer'
    source: string
    stage: string | null
    probability: number | null
    is_company: boolean
    categories: string[]
}

export interface SampleType {
    key: string
    label: string
    value?: string
}

export interface Country {
    id: number
    name: string
    code: string
}

export interface Trader {
    id: number
    name: string
    email: string
}

export interface TeaStandard {
    id: string
    name: string
    standerd_code?: string
    net_weight: number
    product_type?: 'regular' | 'custom' | 'standard' | 'lot'
    blend_balance?: string
    reference?: string
}

// Update the BlendBalance type in types/indext.ts to include all the properties we're using
export interface BlendBalance {
    component_id: any
    type: any
    // lot_id: null
    lotNo?: string
    gardenMark?: string
    freeBags?: number
    id: string;
    name: string;
    standard?: string;
    blendNo?: string;
    weight?: number;
    blend_id?: string;
    product_id?: any;

    // Additional properties needed for blend details
    lot_no?: string;
    garden_mark?: string;
    grade?: string;
    free_bags?: number;

    // Metadata fields
    created_at?: string;
    created_by?: string;
}

export type ClientType = 'lead' | 'customer' | null;
export type ClientFilterType = 'all' | 'lead' | 'customer';
