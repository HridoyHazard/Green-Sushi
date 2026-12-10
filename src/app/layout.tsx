import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { SITE } from "@/lib/constants";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Green Sushi | Sustainable sushi in Ipswich",
    template: "%s | Green Sushi",
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "sushi Ipswich",
    "sustainable sushi",
    "sushi delivery Ipswich",
    "vegan sushi Suffolk",
    "student takeaway Ipswich",
    "plastic-free takeaway",
  ],
  authors: [{ name: "Green Sushi" }],
  creator: "Green Sushi",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "/",
    siteName: SITE.name,
    title: "Green Sushi | Sustainable sushi in Ipswich",
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Green Sushi | Sustainable sushi in Ipswich",
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  formatDetection: { telephone: true, address: true, email: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FCFAF4",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={`${fraunces.variable} ${manrope.variable}`}>
      <body className="min-h-dvh bg-rice text-sumi antialiased">
        {children}
        <Toaster
          position="bottom-center"
          offset={20}
          toastOptions={{
            classNames: {
              toast:
                "!rounded-2xl !border !border-sumi/10 !bg-rice !text-sumi !shadow-xl !font-sans",
              title: "!text-sm !font-semibold",
              description: "!text-xs !text-sumi/60",
              actionButton: "!bg-forest !text-rice !rounded-full",
              cancelButton: "!bg-sumi/5 !text-sumi !rounded-full",
              closeButton: "!bg-rice !border-sumi/10 !text-sumi/60",
            },
          }}
        />
      </body>
    </html>
  );
}
