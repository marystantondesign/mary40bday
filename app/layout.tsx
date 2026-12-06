import type { Metadata, Viewport } from "next";
import { Raleway, Shrikhand } from "next/font/google";
import "./globals.css";

const raleway = Raleway({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const shrikhand = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "Tell Mary a story",
  description: "Share a memory or message for Mary's 40th birthday.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fffcf5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${raleway.variable} ${shrikhand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
