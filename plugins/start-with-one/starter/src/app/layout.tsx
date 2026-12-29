import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Rethink_Sans } from "next/font/google";
import config from "@/app.config";
import { PageViews } from "@/components/Usage";
import "./globals.css";

const font = Rethink_Sans({ subsets: ["latin"], variable: "--font" });
const host = process.env.SITE_URL?.trim() || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(host),
  title: { default: config.name, template: `%s | ${config.name}` },
  description: config.description,
  applicationName: config.name,
  openGraph: { type: "website", siteName: config.name, title: config.promise, description: config.description, url: "/" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: config.color };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={font.variable} style={{ "--color": config.color } as CSSProperties}><body>{children}<PageViews /></body></html>;
}
