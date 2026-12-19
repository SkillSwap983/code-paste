import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SkillSwap",
    short_name: "SkillSwap",
    description: "Aprenda. Ensine. Cresça juntos.",
    lang: "pt-BR",
    start_url: "/inicio",
    display: "standalone",
    background_color: "#f5f3ff",
    theme_color: "#5b2eff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
