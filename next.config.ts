import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    cacheComponents: false,
    partialPrefetching: false,
    reactCompiler: true,
    compiler: {
        styledComponents: true
    }
};

export default nextConfig;
