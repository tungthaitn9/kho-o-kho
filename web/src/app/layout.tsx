import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Bricolage_Grotesque } from "next/font/google";
import { Suspense } from "react";
import type { Organization, WebSite } from "schema-dts";
import "./globals.css";
import { CartFx } from "@/components/cart/CartFx";
import { CartProvider } from "@/components/cart/CartProvider";
import { TetIdle } from "@/components/tet/TetIdle";
import { JsonLd } from "@/components/seo/JsonLd";
import { FloatingContact } from "@/components/ui/FloatingContact";
import { Footer } from "@/components/ui/Footer";
import { Header } from "@/components/ui/Header";
import { site } from "@/lib/site";

const body = Be_Vietnam_Pro({
  variable: "--font-body",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["vietnamese", "latin"],
  weight: ["600", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `Khô Ăn Liền Đóng Hộp — Khô Bò, Khô Gà Lá Chanh Chuẩn Vị | ${site.name}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: ["khô ăn liền", "khô đóng hộp", "khô bò", "khô gà lá chanh", "đồ ăn vặt", "quà Tết đặc sản"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: site.name,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  robots:
    process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production"
      ? { index: false, follow: false }
      : { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#14100d",
  colorScheme: "dark",
};

const orgLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  logo: `${site.url}/icon.svg`,
  sameAs: [site.facebook, site.tiktok, site.zalo],
  contactPoint: {
    "@type": "ContactPoint",
    telephone: site.phone,
    contactType: "customer service",
    areaServed: "VN",
    availableLanguage: "Vietnamese",
  },
} satisfies Organization & { "@context": string };

const siteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: site.url,
  inLanguage: "vi-VN",
} satisfies WebSite & { "@context": string };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${body.variable} ${display.variable} antialiased`}>
      <body className="min-h-dvh">
        <JsonLd data={[orgLd, siteLd] as never} />
        <CartProvider>
          <div data-site-chrome className="contents">
            <Header />
            <CartFx />
          </div>
          <main>{children}</main>
          <div data-site-chrome className="contents">
            <Footer />
            <FloatingContact />
            <Suspense>
              <TetIdle />
            </Suspense>
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
