import { RoleType } from '@/app/types/userRoleTypes'

const SAMPLE_REQUEST_PATHS = [
  '/dashboard',
  '/sample',
  '/api/auctionData',
  '/api/customers',
  '/api/blend',
  '/api/samples',
  '/api/store-samples',
  '/api/sample-requests',
  '/api/sample_req_cancel',
  '/api/sticker_sample_req',
  '/api/gatepass',
  '/api/package',
  '/api/traders',
  '/api/tea-standards',
  '/api/tea-blend',
  '/api/reports/blend',
  '/api/reports/store',
  '/api/reports/stock',
  '/blendview',
  '/allocate',
  '/create',
  '/teaInfo',
  '/utilization',
] as const

const ORDERBOOK_PATHS = [
  '/dashboard',
  '/orderbook',
  '/purchase',
  '/supplier-audit',
  '/api/pre_shipments',
  '/api/pre_shipments_lines',
  '/api/pre_shipment_lines',
  '/api/compliance',
  '/api/bottlenecks',
  '/contract-tracking',
  '/api/contract_tracking',
  '/api/assignments',
  '/api/artworks',
  '/api/mo_lines',
  '/_vercel/insights/script.js',
] as const

export const ROLE_PATHS = {
  admin: [
    '/dashboard',
    '/api/reports',
    ...ORDERBOOK_PATHS,
  ],
  sample_request: [...SAMPLE_REQUEST_PATHS],
  sample_dispatch: ['/dashboard'],
  o2: ['/dashboard'],
  trader: [
    '/dashboard',
    '/sample',
    '/api/samples',
    '/api/store-samples',
    '/api/sample-requests',
    '/api/sample_req_cancel',
    '/api/sticker_sample_req',
    '/api/gatepass',
    ...ORDERBOOK_PATHS,
  ],
  ops_user: [...ORDERBOOK_PATHS],
  ops_t: [...SAMPLE_REQUEST_PATHS, ...ORDERBOOK_PATHS],
  costing: ['/dashboard'],
  'o2-low': ['/dashboard', '/_vercel/insights/script.js'],
  contract_tracking: [
    '/contract-tracking',
    '/api/contract_tracking',
    '/_vercel/insights/script.js',
  ],
} as const

export const ROLE_MENU_ITEMS = {
  admin: [
    { name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' },
    { name: 'Blend Creation', icon: 'FileText', route: '/create' },
    { name: 'Allocation', icon: 'ListCheck', route: '/allocate' },
    { name: 'Tea', icon: 'LeafIcon', route: '/teaInfo' },
    { name: 'Blends', icon: 'FileChartColumn', route: '/blendview' },
    { name: 'Order Book', icon: 'Package', route: '/orderbook' },
    { name: 'Contract Tracking', icon: 'Route', route: '/contract-tracking' },
    { name: 'Access-Control', icon: 'JoystickIcon', route: '/access-control' },
  ],
  sample_request: [
    { name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' },
    { name: 'Blend Creation', icon: 'FileText', route: '/create' },
    { name: 'Allocation', icon: 'ListCheck', route: '/allocate' },
    { name: 'Tea', icon: 'LeafIcon', route: '/teaInfo' },
    { name: 'Blends', icon: 'FileChartColumn', route: '/blendview' },
  ],
  sample_dispatch: [
    { name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' },
  ],
  o2: [{ name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' }],
  costing: [{ name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' }],
  trader: [
    { name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' },
    { name: 'Order Book', icon: 'Package', route: '/orderbook' },
    { name: 'Contract Tracking', icon: 'Route', route: '/contract-tracking' },
  ],
  ops_user: [
    { name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' },
    { name: 'Order Book', icon: 'Package', route: '/orderbook' },
    { name: 'Contract Tracking', icon: 'Route', route: '/contract-tracking' },
  ],
  ops_t: [
    { name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' },
    { name: 'Order Book', icon: 'Package', route: '/orderbook' },
    { name: 'Contract Tracking', icon: 'Route', route: '/contract-tracking' },
  ],
  'o2-low': [{ name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' }],
  contract_tracking: [
    { name: 'Contract Tracking', icon: 'Route', route: '/contract-tracking' },
  ],
} as const

const REMOVED_APP_PATH_PREFIXES = [
  '/store-monitor',
  '/stickers',
  '/previousStickers',
  '/costing',
  '/Costing',
  '/api/lable-printing',
  '/api/create/sample/labels',
  '/api/cost-sheets',
] as const

function matchesPathPrefix(path: string, prefix: string) {
  return path === prefix || path.startsWith(`${prefix}/`)
}

function isRemovedAppPath(path: string) {
  return REMOVED_APP_PATH_PREFIXES.some((prefix) =>
    matchesPathPrefix(path, prefix),
  )
}

export function hasPathAccess(path: string, role: string | null): boolean {
  if (!role) return false

  const cleanPath = path.split('?')[0]

  if (isRemovedAppPath(cleanPath)) return false
  if (role === 'admin') return true

  const allowedPaths = ROLE_PATHS[role as keyof typeof ROLE_PATHS] || []

  return allowedPaths.some((allowedPath) =>
    matchesPathPrefix(cleanPath, allowedPath),
  )
}

export function getMenuItems(role: RoleType | undefined) {
  if (!role) {
    return [{ name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' }]
  }

  return (
    ROLE_MENU_ITEMS[role] || [
      { name: 'Dashboard', icon: 'DashboardIcon', route: '/dashboard' },
    ]
  )
}

export function getRoleBasedRedirectPath(role: RoleType): string {
  switch (role) {
    case 'admin':
      return '/dashboard'
    case 'contract_tracking':
      return '/contract-tracking'
    case 'sample_request':
    case 'sample_dispatch':
    case 'o2':
    case 'trader':
    case 'ops_user':
    case 'o2-low':
    case 'ops_t':
    case 'costing':
    default:
      return '/dashboard'
  }
}

export function canSeeSampleDispatch(_role: RoleType | undefined): boolean {
  return false
}

export function extractNameFromEmail(email: string): string {
  const localPart = email.split('@')[0]

  return localPart
    .replace(/[._]/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export function formatRoleForDisplay(role: RoleType | undefined): string {
  if (!role) return 'NO ROLE'
  return role.replace(/[_-]/g, ' ').toUpperCase()
}

export function hasAdminPrivileges(role: RoleType | undefined): boolean {
  return role === 'admin'
}

export function hasOperationalPrivileges(role: RoleType | undefined): boolean {
  return role === 'admin' || role === 'ops_user' || role === 'ops_t'
}
