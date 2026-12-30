import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    devIndicators: false,
    reactCompiler: true,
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
