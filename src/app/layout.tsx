import type { Metadata } from "next";
import { Roboto_Condensed } from "next/font/google";

import "./globals.css";

import { Providers } from "./providers";

import { SiteShell } from "@/components/layout/SiteShell";
import { GoogleAnalyticsPageView } from "@/components/analytics/GoogleAnalyticsPageView";
import { MetaPixelPageView } from "@/components/analytics/MetaPixelPageView";
import { YandexMetrikaPageView } from "@/components/analytics/YandexMetrikaPageView";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  defaultSeoKeywords,
  facebookDomainVerification,
  getSiteUrl,
  googleSiteVerification,
  HOME_SEO_DESCRIPTION,
  HOME_SEO_TITLE,
} from "@/lib/seo";
import { buildPageMetadata, DEFAULT_OG_IMAGE } from "@/lib/seo-metadata";
import { telegramLaunchHeadScript } from "@/lib/telegram-webapp-client";



/** Self-hosted by Next.js at build time: no Google Fonts request from visitor browsers. */
const headlineFont = Roboto_Condensed({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  display: "swap",
  variable: "--font-bess-display",
  weight: "variable",
  preload: false,
});

const siteUrl = getSiteUrl();

const homeSeo = buildPageMetadata({
  title: HOME_SEO_TITLE,
  absoluteTitle: true,
  description: HOME_SEO_DESCRIPTION,
  path: "/",
  keywords: defaultSeoKeywords,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  ...homeSeo,
  title: {
    default: HOME_SEO_TITLE,
    template: "%s | BESS MOTORS",
  },
  openGraph: {
    ...homeSeo.openGraph,
    description: HOME_SEO_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "BESS MOTORS — serwis samochodowy Warszawa Włochy",
      },
    ],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  icons: { icon: "/icons/favicon-48.png", apple: "/icons/apple-touch-180.png" },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
};



/** Fallback styles when Tailwind chunk fails to load in dev */

const criticalCss = `

  *,*::before,*::after{box-sizing:border-box}

  html,body{margin:0;min-height:100%;background:#0a0a0a!important;color:#fff!important;font-family:system-ui,sans-serif}

  main{min-height:60vh}

  /* Site navigation is styled by Header.tsx. Do not fix semantic page headers to the viewport. */

  .btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;padding:.5rem 1rem;background:#e10600;color:#fff;font-weight:600;font-size:.875rem;border-radius:.75rem;border:none;cursor:pointer;text-decoration:none}

  .btn-outline{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;padding:.5rem 1rem;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.04);color:#f8fafc;border-radius:.75rem;text-decoration:none}

  .input-premium{width:100%;padding:.75rem 1rem;background:#141414;border:1px solid #2a2a2a;border-radius:.5rem;color:#fff;margin-bottom:1rem}

  .glass-red,.card-premium{background:rgba(26,26,26,.9);border:1px solid rgba(225,6,0,.25);border-radius:.75rem;padding:1.5rem}

  footer{border-top:1px solid rgba(225,6,0,.3);background:#141414;margin-top:5rem;padding:3rem 1rem}

  footer>div{max-width:80rem;margin:0 auto}

  img{max-width:100%;height:auto}
  .text-bm-red{color:#e10600!important}
  .bm-public .text-bm-red{color:#ff625c!important}
  .text-bm-muted{color:#888!important}
  .bm-public .text-bm-muted{color:#9aa4b2!important}
  .font-display{font-weight:700;letter-spacing:.05em}
  [data-cookie-dialog] [data-cc]{display:none}
  [data-cookie-dialog] [data-cc="pl"]{display:block}
  html[data-cc-lang="en"] [data-cookie-dialog] [data-cc]{display:none}
  html[data-cc-lang="en"] [data-cookie-dialog] [data-cc="en"]{display:block}
  html[data-cc-lang="ru"] [data-cookie-dialog] [data-cc]{display:none}
  html[data-cc-lang="ru"] [data-cookie-dialog] [data-cc="ru"]{display:block}
  html[data-cc-lang="uk"] [data-cookie-dialog] [data-cc]{display:none}
  html[data-cc-lang="uk"] [data-cookie-dialog] [data-cc="uk"]{display:block}
  html[data-cookie-consent] [data-cookie-dialog]{display:none!important}
  [data-cookie-dialog],[data-cookie-dialog] [data-cc]{font-family:system-ui,sans-serif}
`;



export default function RootLayout({ children }: { children: React.ReactNode }) {

  return (

    <html lang="pl" suppressHydrationWarning>

      <head>
        <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/inter-polish.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var consent=localStorage.getItem("bess-cookie-consent");if(consent==="granted"||consent==="denied")document.documentElement.setAttribute("data-cookie-consent",consent);var saved=localStorage.getItem("bess-locale");var code=(saved||navigator.language||"").toLowerCase();var lang="pl";if(code.indexOf("ru")===0)lang="ru";else if(code.indexOf("uk")===0||code.indexOf("ua")===0)lang="uk";else if(code.indexOf("en")===0)lang="en";document.documentElement.setAttribute("data-cc-lang",lang);}catch(e){}`,
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: telegramLaunchHeadScript }} />
        <noscript>
          <style>{`[data-cookie-dialog]{display:none !important}`}</style>
        </noscript>
        <meta
          name="facebook-domain-verification"
          content={facebookDomainVerification}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                functionality_storage: 'granted',
                security_storage: 'granted',
                wait_for_update: 500
              });
              // A returning visitor's saved consent must precede queued GA events.
              try {
                if (localStorage.getItem('bess-cookie-consent') === 'granted') {
                  gtag('consent', 'update', {
                    ad_storage: 'granted',
                    ad_user_data: 'granted',
                    ad_personalization: 'granted',
                    analytics_storage: 'granted'
                  });
                }
              } catch(e) {}
            `,
          }}
        />
        <style dangerouslySetInnerHTML={{ __html: criticalCss }} />
      </head>

      <body

        className={`min-h-screen bg-bm-black text-white font-body antialiased ${headlineFont.variable}`}

        style={{ backgroundColor: "#0a0a0a", color: "#ffffff" }}

        suppressHydrationWarning

      >
        <JsonLd />
        <GoogleAnalyticsPageView />
        <MetaPixelPageView />
        <YandexMetrikaPageView />
        <Providers>
          <SiteShell>{children}</SiteShell>
        </Providers>

      </body>

    </html>

  );

}


