/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly REACT_APP_SERVICE_ID?: string;
  readonly REACT_APP_TEMPLATE_ID?: string;
  readonly REACT_APP_MAIL_PUBLIC_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "*.pdf" {
  const url: string;
  export default url;
}
