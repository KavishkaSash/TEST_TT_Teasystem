import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// No incremental cache configured: pages are dynamic (session-gated) and API routes
// talk to Odoo directly. Add an R2/KV incremental cache here if ISR is introduced later.
export default defineCloudflareConfig()
