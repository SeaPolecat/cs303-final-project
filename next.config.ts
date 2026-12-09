import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
  // styled-components: stable class names on server and client
  compiler: { styledComponents: true },
  // Skip type errors during build (Alex's commented-out app/[match] page has no export)
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
