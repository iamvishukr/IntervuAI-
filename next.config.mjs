const CODE_EDITOR_ORIGIN = (process.env.CODE_EDITOR_ORIGIN || "https://chevwren.vercel.app").replace(/\/$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ["pg", "better-auth"],
    // Exercise files are read while handling requests, so they must ship with these functions.
    outputFileTracingIncludes: {
      "/questions/[slug]": ["./content/questions/**/*"],
      "/api/score": ["./content/questions/**/*"],
    },
  },
  // The Chevwren IDE, served from this site at /editor. /preview.html has its own route.
  async rewrites() {
    return [
      { source: "/editor", destination: `${CODE_EDITOR_ORIGIN}/` },
      ...["/assets/:path*", "/vendor/:path*", "/runtime.js", "/logo.svg"].map((path) => ({
        source: path,
        destination: `${CODE_EDITOR_ORIGIN}${path}`,
      })),
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] }];
  },
};

export default nextConfig;
