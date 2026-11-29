import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(self), microphone=()" },
  { key: "Strict-Transport-Security", value: "max-age=15552000" },
];

const nextConfig: NextConfig = {
  basePath: "/aWork",
  typescript: { tsconfigPath: "tsconfig.vercel.json" },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      ...["admin", "auth", "dashboard", "wallet", "bookings", "messages", "notifications", "settings", "saved", "calendar", "my-jobs", "disputes", "referrals"].map(path => ({
        source: `/${path}/:path*`,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }],
      })),
    ];
  },
};

export default nextConfig;
