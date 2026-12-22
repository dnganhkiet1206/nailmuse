import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      process.env.NODE_ENV === "development"
        ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
        : "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker/VPS deploy (see Dockerfile).
  output: "standalone",
  // HEIC decoding runs in a worker thread that loads these packages from
  // node_modules at runtime; keep them external and traced into the
  // standalone bundle (see src/lib/heicConvert.ts).
  serverExternalPackages: ["heic-decode", "jpeg-js", "libheif-js"],
  outputFileTracingIncludes: {
    "/api/publish/media": [
      "./node_modules/heic-decode/**",
      "./node_modules/libheif-js/**",
      "./node_modules/jpeg-js/**",
    ],
    "/api/generate/photo/convert": [
      "./node_modules/heic-decode/**",
      "./node_modules/libheif-js/**",
      "./node_modules/jpeg-js/**",
    ],
  },
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
};

export default nextConfig;
