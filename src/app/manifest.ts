import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CES 2027 INSIGHT",
    short_name: "CES 2027",
    description:
      "CES 2027 Technology Intelligence Platform — KOTRA, Samjong KPMG, Deloitte, Samil PwC Korea Next 8 & Official ces.tech (2026-12-25).",
    start_url: "/",
    display: "standalone",
    background_color: "#060913",
    theme_color: "#060913",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
