/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly PROD: boolean;
  // add other env vars here if needed: readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
