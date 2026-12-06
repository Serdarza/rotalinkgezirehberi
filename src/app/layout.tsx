import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { DownloadModal } from "@/components/layout/DownloadModal";
import { ContactPhoneModal } from "@/components/facility/ContactPhoneModal";
import { DesktopAppStrip } from "@/components/layout/DesktopAppStrip";
import { StoreLinkInterceptor } from "@/components/layout/StoreLinkInterceptor";
import { KamiFab } from "@/components/kami/KamiFab";
import { JsonLd } from "@/components/seo/JsonLd";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { FacilityImageBootstrap } from "@/components/providers/FacilityImageBootstrap";
import { MobileAppBanner } from "@/components/layout/MobileAppBanner";
import { SITE } from "@/config/site";
import { getAllData } from "@/lib/data";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { MOBILE_APP_GATE_SCRIPT } from "@/lib/mobileAppGate";
import { WEB_VISIT_COLLECT_SCRIPT } from "@/lib/webAnalytics";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  referrer: "strict-origin-when-cross-origin",
  formatDetection: { telephone: false },
  keywords: ["rotalink", "kamu misafirhanesi", "polisevi", "öğretmenevi", "orduevi", "seyahat rehberi"],
  itunes: { appId: "6764678799" },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png" }],
  },
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.name,
    locale: SITE.locale,
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: SITE.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: ["/og.png"],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { cities } = await getAllData();

  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOBILE_APP_GATE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: WEB_VISIT_COLLECT_SCRIPT }} />
      </head>
      <body className={`${inter.variable} min-h-dvh bg-white font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100`}>
        <ThemeProvider>
          <FacilityImageBootstrap />
          <MobileAppBanner />
          <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
          <DownloadModal />
          <ContactPhoneModal />
          <Header />
          <main id="main-content">{children}</main>
          <DesktopAppStrip />
          <StoreLinkInterceptor />
          <div className="pb-20 md:pb-0">
            <Footer />
          </div>
          <MobileBottomNav />
          <KamiFab cities={cities} />
        </ThemeProvider>
      </body>
    </html>
  );
}
