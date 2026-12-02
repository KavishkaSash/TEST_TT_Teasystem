const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

// APP_ENV=test points every server-side Odoo call (SERVER_API_BASE_URL / SERVER_API_KEY readers)
// at the test endpoint; any other value keeps the default endpoint and key.
if (process.env.APP_ENV === 'test') {
  const { TEST_SERVER_API_BASE_URL, TEST_SERVER_API_KEY } = process.env
  if (TEST_SERVER_API_BASE_URL && TEST_SERVER_API_KEY) {
    process.env.SERVER_API_BASE_URL = TEST_SERVER_API_BASE_URL
    process.env.SERVER_API_KEY = TEST_SERVER_API_KEY
  } else {
    console.warn('[env] APP_ENV=test but TEST_SERVER_API_BASE_URL / TEST_SERVER_API_KEY are not both set; using the default endpoint')
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['127.0.0.1', 'localhost', '127.0.0.1:3000', 'localhost:3000'],
}

module.exports = withBundleAnalyzer(nextConfig)
