import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./styles/articles.css";
import "./styles/forms.css";
import "./styles/student.css";
import "./styles/business.css";
import "./styles/admin.css";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Dock } from "@/components/Dock";
import { Effects } from "@/components/Effects";
import { JsonLd } from "@/components/Text";
import { fact, has } from "@/lib/facts";
import { isLive } from "@/lib/guides";
import { site, ogImage } from "@/site";

// Local files through Next, so the two main fonts are preloaded and the fallback font has matching sizes.
// scripts/preview/build.mjs loads the same fonts for the one-page preview.
const display = localFont({
  src: "../../../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2",
  weight: "200 800", display: "swap", variable: "--font-display-latin",
});
const body = localFont({
  src: [
    { path: "../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2", weight: "500" },
    { path: "../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2", weight: "600" },
  ],
  display: "swap", variable: "--font-body-latin",
});
// The rupee sign and accented letters are in separate files, fetched only by pages that use them. globals.css joins them up.
const displayExt = localFont({
  src: "../../../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-ext-opsz-normal.woff2",
  weight: "200 800", display: "swap", preload: false, adjustFontFallback: false, variable: "--font-display-ext",
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0, U+2113" }],
});
const bodyExt = localFont({
  src: [
    { path: "../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-400-normal.woff2", weight: "400" },
    { path: "../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-500-normal.woff2", weight: "500" },
    { path: "../../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-600-normal.woff2", weight: "600" },
  ],
  display: "swap", preload: false, adjustFontFallback: false, variable: "--font-body-ext",
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+1EF2-1EFF, U+20A0-20AB, U+20AD-20C0, U+2113" }],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: AI software for every business problem`, template: `%s | ${site.short.charAt(0).toUpperCase()}${site.short.slice(1)}` },
  description: site.description,
  applicationName: site.name,
  // No site-wide canonical: each indexable page sets its own, so private pages never point search engines at the home page.
  openGraph: { type: "website", siteName: site.name, locale: "en_IN", images: [ogImage] },
  twitter: { card: "summary_large_image" },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/logo.png", type: "image/png", sizes: "256x256" }], apple: "/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#24101c", width: "device-width", initialScale: 1 };

// One node each for the company and the site. Other pages point at them by @id instead of repeating them.
const links = fact<string[]>("profileLinks"), founders = fact<string[]>("founders");
const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["EducationalOrganization", "LocalBusiness"], "@id": `${site.url}/#org`,
      name: site.name, url: `${site.url}/`, logo: `${site.url}/logo.png`, image: `${site.url}/logo.png`, email: site.email, telephone: site.phone,
      description: site.description,
      address: { "@type": "PostalAddress", streetAddress: site.address.street, addressLocality: site.address.city, addressRegion: site.address.region, postalCode: site.address.postal, addressCountry: site.address.country },
      ...(founders ? { founder: founders.map((name) => ({ "@type": "Person", name })) } : {}),
      ...(links ? { sameAs: links } : {}),
      areaServed: [{ "@type": "City", name: "Bengaluru" }, { "@type": "Country", name: "India" }],
      knowsAbout: ["Artificial intelligence", "AI chatbots", "WhatsApp automation", "Document AI", "Custom software development", "Website development", ...(has("buildsMobileApps") ? ["Mobile app development"] : []), "AI and machine learning training"],
    },
    { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, alternateName: `${site.short.charAt(0).toUpperCase()}${site.short.slice(1)}`, url: `${site.url}/`, inLanguage: "en-IN", publisher: { "@id": `${site.url}/#org` } },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={[display, body, displayExt, bodyExt].map((f) => f.variable).join(" ")} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Marks JS as available so entrance animations run; content stays visible without it. */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js");setTimeout(function(){document.documentElement.classList.add("done")},2600)' }} />
        {site.gaId && <script async src="/ga.js" data-id={site.gaId} />}
        <JsonLd data={graph} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {/* Nav runs in the browser, so it gets a yes or no and not the articles. */}
        <Nav bizGuides={isLive("/business-guides/")} />
        <main id="main">{children}</main>
        <Footer />
        <Dock />
        <Effects />
      </body>
    </html>
  );
}
