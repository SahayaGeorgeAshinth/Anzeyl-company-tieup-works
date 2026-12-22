// One place for the business details. Values come from build-time env (see .env.example).
// The web address and email fall back to ones that are plainly not real, never to a guess at the domain:
// scripts/check-launch.mjs stops a live deploy that would publish them.
const env = (v: string | undefined, d: string) => (v && v.trim()) || d;

export const site = {
  name: "Anzeyl Solutions",
  short: "anzeyl",
  url: env(process.env.NEXT_PUBLIC_SITE_URL, "http://localhost:4173").replace(/\/$/, ""),
  tagline: "Tell us the problem. We'll build the AI.",
  description: "Anzeyl Solutions builds AI software, custom software, websites and apps for businesses in every industry, and trains students to solve real problems with AI. Based in HSR Layout, Bengaluru.",
  phone: env(process.env.NEXT_PUBLIC_PHONE, "+919095558355"),
  whatsapp: env(process.env.NEXT_PUBLIC_WHATSAPP, "919095558355"),
  email: env(process.env.NEXT_PUBLIC_EMAIL, "info@example.com"),
  gaId: env(process.env.NEXT_PUBLIC_GA_ID, ""),
  address: { street: "L-194, Venkatapura, Santhosapuram, Sector 6, HSR Layout", city: "Bengaluru", region: "Karnataka", postal: "560102", country: "IN" },
};
// True only if a build sets a 000 placeholder number.
export const phoneIsPlaceholder = /0{8,}/.test(site.phone);
export const phoneDisplay = site.phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");
export const waLink = (text?: string) => `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const addressLine = `${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postal}`;
// Page metadata that sets openGraph replaces the layout's, so pages reuse this image.
export const ogImage = { url: "/og.png", width: 1200, height: 630, alt: "Anzeyl Solutions: Tell us the problem. We'll build the AI." };
