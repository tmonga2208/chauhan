import type { Metadata } from "next";
import "./globals.css";
import { Navbar1 } from "@/components/navbar1";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import Footer from "@/components/footer";
import { WhatsAppFloat } from "@/components/whatsapp";
import { Analytics } from "@vercel/analytics/next";
import { SITE, jsonLd, organizationJsonLd } from "@/lib/seo";

/* Archivo carries a width axis: headings run in its wide cut, like the
   engraved model plate on a match rifle; body copy stays at normal width. */
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

const DESCRIPTION =
  "Competition air pistols, air rifles, pellets and accessories for ISSF 10m shooting, from Chauhan Sports in Patna.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Chauhan Sports — Match air pistols, rifles and pellets",
    template: "%s · Chauhan Sports",
  },
  description: DESCRIPTION,
  // No canonical or og:url here: pages inherit them, so each page sets its own.
  openGraph: {
    type: "website",
    siteName: "Chauhan Sports",
    locale: "en_IN",
    title: "Chauhan Sports — Match air pistols, rifles and pellets",
    description: DESCRIPTION,
    images: [{ url: "/rifle.jpg", width: 1920, height: 1130, alt: "Walther LG500 itec match air rifle" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${archivo.variable} ${plexMono.variable} bg-void text-ink antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(organizationJsonLd) }}
        />
        <Analytics />
        <Navbar1 />
        <main>{children}</main>
        <Footer />
        <WhatsAppFloat />
        <Toaster />
      </body>
    </html>
  );
}
