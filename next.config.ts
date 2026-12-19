import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/services",
        destination: "/treatments",
        permanent: true,
      },
      {
        source: "/services/:path*",
        destination: "/treatments",
        permanent: true,
      },
      {
        source: "/about",
        destination: "/clinic",
        permanent: true,
      },
      {
        source: "/about/:path*",
        destination: "/clinic",
        permanent: true,
      },
      {
        source: "/shop",
        destination: "/store",
        permanent: true,
      },
      {
        source: "/shop/:path*",
        destination: "/store",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
