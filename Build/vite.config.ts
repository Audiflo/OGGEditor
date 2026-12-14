import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { viteSingleFile } from "vite-plugin-singlefile";
import fs from "fs";

function inlineSvgFaviconPlugin(options: { svg: string }) {
  return {
    name: "inline-svg-favicon",
    enforce: "post",
    transformIndexHtml(html: string) {
      if (!fs.existsSync(options.svg)) return html;
      let svgContent = fs.readFileSync(options.svg, "utf8");
      svgContent = svgContent
        .replace(/<\?xml[^>]*>\s*/g, "")
        .replace(/\s+/g, " ");
      const base64 = Buffer.from(svgContent).toString("base64");
      const faviconTag = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${base64}"/>\n`;
      return html.replace(/<head>(.*?)/, `<head>$1\n  ${faviconTag}`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const isSingleFile = env.SINGLE_FILE === "true";

  return {
    base: "./",
    plugins: [
      react(),
      !isSingleFile &&
        VitePWA({
          registerType: "autoUpdate",
          includeAssets: ["robots.txt"],
          manifest: {
            name: "OGGEditor",
            short_name: "OGGEditor",
            start_url: "./",
            display: "standalone",
            theme_color: "#0f766e",
            background_color: "#f7fffb",
          },
          pwaAssets: {
            config: true,
          },
          workbox: {
            globPatterns: ["**/*.{js,css,html,png,ico,json,wasm}"],
            runtimeCaching: [
              {
                urlPattern: /.*\.(js|css|html)$/,
                handler: "NetworkFirst",
                options: { cacheName: "app-shell" },
              },
              {
                urlPattern: /.*\.(png|ico|json|wasm)$/,
                handler: "CacheFirst",
                options: { cacheName: "assets" },
              },
            ],
          },
        }),
      isSingleFile && viteSingleFile(),
      isSingleFile && inlineSvgFaviconPlugin({ svg: "public/logo.svg" }),
    ].filter(Boolean),
    build: {
      sourcemap: !isSingleFile,
      outDir: "./dist",
      emptyOutDir: true,
      chunkSizeWarningLimit: 1200,
    },
  };
});
