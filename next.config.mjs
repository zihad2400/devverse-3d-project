/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
];

let supabaseHost;
try {
  supabaseHost = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '').hostname;
} catch {
  supabaseHost = undefined;
}

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    // admin image upload (max 2MB file) goes through a Server Action
    serverActions: { bodySizeLimit: '3mb' },
  },
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: 'https', hostname: supabaseHost, pathname: '/storage/v1/object/public/p01_projects/**' }]
      : [],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
