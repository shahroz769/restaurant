import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    devIndicators: false,
    reactCompiler: true,
    headers() {
        return [
            {
                source: '/sw.js',
                headers: [
                    { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
                    { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Content-Security-Policy', value: "default-src 'self'" },
                ],
            },
        ];
    },
    experimental: { turbopackRustReactCompiler: true, serverActions: { bodySizeLimit: '4mb' } },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'res.cloudinary.com',
            },
        ],
    },
};

export default nextConfig;
