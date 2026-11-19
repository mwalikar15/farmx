/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: '/farmx',
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: '/farmx',
  },
  serverExternalPackages: ['@google/earthengine', 'pg'],
  turbopack: {
    resolveAlias: {
      'plotly.js': { browser: 'plotly.js/dist/plotly-basic.min.js' },
    },
  },
  experimental: {
    webpackMemoryOptimizations: true,
    optimizePackageImports: ['leaflet', 'bootstrap', 'bootstrap-icons'],
  },
};

export default nextConfig;
