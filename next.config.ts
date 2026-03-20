import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5160',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    // localhost (127.0.0.1) API'den resim yüklemek için; sadece development'ta kullanın
    dangerouslyAllowLocalIP: true,
  },
};

export default nextConfig;
