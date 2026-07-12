import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Midnight wallet/ledger/proof SDKs load native .node addons and WASM — let
  // Node require() them at runtime instead of webpack bundling (breaks the
  // native loader path otherwise).
  serverExternalPackages: [
    "@midnight-ntwrk/ledger-v8",
    "@midnight-ntwrk/compact-runtime",
    "@midnight-ntwrk/compact-js",
    "@midnight-ntwrk/wallet-sdk",
    "@midnight-ntwrk/midnight-js-contracts",
    "@midnight-ntwrk/midnight-js-node-zk-config-provider",
    "@midnight-ntwrk/midnight-js-level-private-state-provider",
    "@midnight-ntwrk/midnight-js-http-client-proof-provider",
    "@midnight-ntwrk/midnight-js-indexer-public-data-provider",
    "@midnight-ntwrk/midnight-js-protocol",
    "@midnight-ntwrk/testkit-js",
  ],
  // Midnight SDK ships async WASM + top-level await and a browser-broken
  // isomorphic-ws. Requires webpack mode (`next dev --webpack`).
  webpack(config) {
    config.resolve.alias["isomorphic-ws"] = new URL(
      "./src/lib/isomorphic-ws-fix.mjs",
      import.meta.url,
    ).pathname;
    // Allow NodeNext-style ".js" import specifiers to resolve to ".ts" sources
    // (our chain/eval libs are also run via tsx as CLIs).
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js"],
      ".mjs": [".mts", ".mjs"],
    };
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      net: false,
      tls: false,
      child_process: false,
    };
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
      topLevelAwait: true,
    };
    return config;
  },
};

export default nextConfig;
