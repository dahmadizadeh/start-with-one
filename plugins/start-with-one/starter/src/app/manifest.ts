import type { MetadataRoute } from "next";
import config from "@/app.config";

/** Lets people install the app, so it opens in its own window. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: config.name, short_name: config.name, description: config.description, start_url: "/app", display: "standalone", background_color: "#ffffff", theme_color: config.color,
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png" }, { src: "/icon", sizes: "512x512", type: "image/png", purpose: "maskable" }, { src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}
