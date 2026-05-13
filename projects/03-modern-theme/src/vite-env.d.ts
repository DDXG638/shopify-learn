/// <reference types="vite/client" />

declare global {
  interface Window {
    Alpine: typeof import("alpinejs").default;
  }
}

export {};
