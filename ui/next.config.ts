import type { NextConfig } from 'next'

const config: NextConfig = {
  // Proxy API calls to Nanoclaw bridge on port 3002
  async rewrites() {
    return [{ source: '/bridge/:path*', destination: 'http://localhost:3002/:path*' }]
  },
}

export default config
