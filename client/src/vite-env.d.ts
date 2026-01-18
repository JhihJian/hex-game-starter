/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENABLE_NETWORK?: string;
  readonly VITE_SERVER_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
