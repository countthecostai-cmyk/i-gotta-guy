import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/config";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} Lawn Service — ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description:
    "I Gotta Guy Lawn Service: mowing, edging, yard cleanup and more from a trusted local Guy. See your price up front, track the job from your phone, pay when it's done.",
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/icons/icon-64.png", sizes: "64x64", type: "image/png" },
      { url: "/brand/igg-badge.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: `${SITE_NAME} Lawn Service — ${SITE_TAGLINE}`,
    description: "Need your yard handled? We got a guy. Clear pricing, real local people, all from your phone.",
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: "/brand/igg-badge-1024.png", width: 1024, height: 1024, alt: "I Gotta Guy Lawn Service badge" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#070c08",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable} ${barlowCondensed.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">{children}</body>
    </html>
  );
}
