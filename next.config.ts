import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // Documents are sent to the analysis action as data URIs. Images are downscaled in the
    // browser first; this leaves room for PDFs while staying under Vercel's 4.5 MB body cap.
    serverActions: { bodySizeLimit: '4mb' },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
