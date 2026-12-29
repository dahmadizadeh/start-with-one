import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // No other site can put this app inside its own page and trick someone into pressing a button.
  headers: async () => [{ source: "/(.*)", headers: [
    { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), geolocation=(), browsing-topics=()" },
  ] }],
};

export default nextConfig;
