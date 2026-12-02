import {
  extractNameFromEmail,
  getRoleBasedRedirectPath,
  hasPathAccess,
} from './roleUtils'

describe('hasPathAccess', () => {
  it('allows sample request routes for sample_request users', () => {
    expect(hasPathAccess('/sample', 'sample_request')).toBe(true)
    expect(hasPathAccess('/allocate?id=B2026/0251', 'sample_request')).toBe(
      true,
    )
  })

  it('does not overmatch unrelated prefixes', () => {
    expect(hasPathAccess('/sampled', 'sample_request')).toBe(false)
    expect(hasPathAccess('/api/sample-requested', 'sample_request')).toBe(false)
  })

  it('allows explicit orderbook and compliance paths for ops roles', () => {
    expect(hasPathAccess('/orderbook', 'ops_user')).toBe(true)
    expect(hasPathAccess('/supplier-audit/reports', 'ops_user')).toBe(true)
    expect(hasPathAccess('/api/compliance/dashboard', 'ops_user')).toBe(true)
    expect(
      hasPathAccess('/api/pre_shipment_lines/42/manufacturing', 'ops_user'),
    ).toBe(true)
  })

  it('keeps retired apps blocked for every role', () => {
    expect(hasPathAccess('/costing', 'admin')).toBe(false)
    expect(hasPathAccess('/stickers', 'admin')).toBe(false)
    expect(hasPathAccess('/api/create/sample/labels', 'sample_request')).toBe(
      false,
    )
  })

  it('does not grant trader access to blend creation screens', () => {
    expect(hasPathAccess('/create', 'trader')).toBe(false)
  })
})

describe('getRoleBasedRedirectPath', () => {
  it('sends admins to the orderbook landing page', () => {
    expect(getRoleBasedRedirectPath('admin')).toBe('/orderbook')
  })

  it('sends non-admin roles to the dashboard landing page', () => {
    expect(getRoleBasedRedirectPath('ops_t')).toBe('/dashboard')
    expect(getRoleBasedRedirectPath('sample_request')).toBe('/dashboard')
  })
})

describe('extractNameFromEmail', () => {
  it('formats email local parts into display names', () => {
    expect(extractNameFromEmail('john_doe.smith@example.com')).toBe(
      'John Doe Smith',
    )
  })
})
