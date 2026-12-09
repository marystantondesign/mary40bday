import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, EB_Garamond } from "next/font/google";
import "./globals.css";

const body = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body", display: "swap" });
const display = Cormorant_Garamond({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mary40bday.vercel.app"),
  title: "Tell me a story",
  description: "Share a story for Mary's 40th birthday.",
  openGraph: {
    title: "Tell me a story",
    description: "Share a story for Mary's 40th birthday.",
    siteName: "Mary turns 40",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: "Tell Mary a story" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f3e9d2",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
