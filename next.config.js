/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },
  images: {
    domains: ['mla-s1-p.mlstatic.com', 'mla-s2-p.mlstatic.com', 'mlm-s1-p.mlstatic.com'],
  },
}

module.exports = nextConfig 