export interface ManufacturingAllocation {
    component_id: number;
    component_type: string;
    quantity_kgs: number;
    // ... other properties
}

export interface BlendResponse {
    manufacturing_allocations: ManufacturingAllocation[];
}