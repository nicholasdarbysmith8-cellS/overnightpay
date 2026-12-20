import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import PwaRegister from "@/components/PwaRegister";

export const metadata: Metadata = {
  title: "OvernightPay — Earn While You Sleep | Start Tonight",
  description: "OvernightPay is the overnight earning app. Complete tasks, earn credits, withdraw to PayPal. Owned & operated by nicholasdarbysmithsmith8@gmail.com. Installable on any phone in one click.",
  manifest: "/manifest.webmanifest",
  applicationName: "OvernightPay",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "OvernightPay",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    title: "OvernightPay — Earn While You Sleep",
    description: "Complete tasks overnight, earn credits, withdraw to PayPal. Install the app in one click.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F59E0B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#070B14] text-slate-100 antialiased">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
