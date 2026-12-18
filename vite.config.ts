import { defineConfig } from "vitest/config";

// Android loads the packaged page from file:///android_asset/. A single classic
// script avoids module CORS requests and resolves each URL relative to itself.
const android = process.env.WICK_ANDROID === "1";
export default defineConfig({
  test: { include: ["tests/**/*.test.ts"], isolate: false },
  plugins: [
    {
      name: "wick-rescues",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          return process.env.VITE_RESCUES === "1"
            ? html.replace("/src/main.ts", "/src/rescues/main.ts")
            : html;
        },
      },
    },
    ...(android
      ? [
          {
            name: "wick-offline-script",
            transformIndexHtml(html: string) {
              return html.replace('type="module" crossorigin', "defer");
            },
          },
        ]
      : []),
  ],
  base: android ? "./" : "/",
  build: {
    chunkSizeWarningLimit: 1800,
    ...(android && {
      modulePreload: false,
      rollupOptions: { output: { format: "iife", inlineDynamicImports: true } },
    }),
  },
});
