import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
  // styled-components: stable class names on server and client
  compiler: { styledComponents: true },
};

export default nextConfig;
