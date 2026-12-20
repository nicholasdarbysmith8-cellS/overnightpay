import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OvernightPay — Earn While You Sleep",
    short_name: "OvernightPay",
    description: "OvernightPay is the overnight earning app. Complete tasks, earn credits, withdraw to PayPal. Owned by nicholasdarbysmithsmith8@gmail.com",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#070B14",
    theme_color: "#F59E0B",
    categories: ["finance", "productivity", "utilities"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Earn tasks", short_name: "Tasks", url: "/dashboard", description: "Open earning tasks" },
      { name: "My wallet", short_name: "Wallet", url: "/dashboard", description: "Check balance and withdraw" },
      { name: "Download app", short_name: "Download", url: "/download", description: "Download OvernightPay" },
    ],
  };
}
