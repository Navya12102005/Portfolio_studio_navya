import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./corridor.css";
import { site } from "@/config/site";
import { DraftStrip } from "@/components/DraftStrip";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | StartUp Synergy 2.0 and Nirman 2.0`, template: `%s | ${site.name}` },
  description: "Book tickets for StartUp Synergy 2.0 (S²-27, 21–22 January 2027) and register your team for Nirman 2.0, the VIT Bhopal startup competition built with Tata Incubation Centre.",
  openGraph: { type: "website", siteName: site.name, title: `${site.name}: StartUp Synergy 2.0 and Nirman 2.0`, description: site.tagline, url: site.url },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#23305c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <DraftStrip />
        {children}
      </body>
    </html>
  );
}
