export type Audit = {
  id: string
  reference: string // e.g. AUD-000123
  supplierName: string
  createdAt: string // ISO date string
  createdBy: string // person name
}
export type Vendor = {
  id: string
  name: string
  email?: string | null
  phone?: string | null
  address?: string | null
  tags?: string[] // includes 'Vendor'
}
export const MATERIAL_TYPES: string[] = [
  'Carton',
  'Poly Bag',
  'Pouch',
  'Lid',
  'Label',
  'Shrink',
  'Tin',
  'Jar',
  'Bottle',
  'Sleeve',
]
