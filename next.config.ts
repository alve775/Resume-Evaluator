import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Turbopack's native ARM64 bindings aren't available on this machine, so we
  // run on Webpack (which falls back to WASM). Set the root to avoid the
  // multi-lockfile inference warning.
  turbopack: {
    root: process.cwd(),
  },
  // pdf-parse -> pdfjs-dist's .mjs throws "Object.defineProperty called on a
  // non-object" (__webpack_require__.r interop) when Webpack bundles its ESM
  // build into the Route Handlers, which 500s /api/parse for ANY file — even
  // DOCX, because the bad import is top-level in lib/parse. Externalizing these
  // Node-only libs makes Node require() their CJS builds at runtime instead.
  // (@react-pdf/renderer is already auto-externalized by Next.)
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas", "mammoth", "docx"],
};

export default nextConfig;
