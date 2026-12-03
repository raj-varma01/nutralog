import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NutraLog: AI calorie and macro tracker",
    short_name: "NutraLog",
    description: "Log meals in plain language and track calories and macros.",
    start_url: "/",
    display: "standalone",
    background_color: "#F3F5F7",
    theme_color: "#1F6F5B",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
