import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Loyiha ESLint'siz yetkaziladi; tur tekshiruvi uchun: npm run typecheck
  eslint: { ignoreDuringBuilds: true },
  // Serverda yig'ish to'xtab qolmasligi uchun (tekshiruv `npm run typecheck` bilan alohida)
  typescript: { ignoreBuildErrors: true },
  poweredByHeader: false,
  serverExternalPackages: ["pg"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
