// One place for the business details. Values come from build-time env (see .env.example).
const env = (v: string | undefined, d: string) => (v && v.trim()) || d;

export const site = {
  name: "Anzeyl Solutions",
  short: "anzeyl",
  url: env(process.env.NEXT_PUBLIC_SITE_URL, "https://anzeylsolutions.in").replace(/\/$/, ""),
  tagline: "Tell us the problem. We'll build the AI.",
  description: "Anzeyl Solutions builds AI software, custom software, websites and apps for businesses in every industry, and trains students to solve real problems with AI. Based in HSR Layout, Bengaluru.",
  phone: env(process.env.NEXT_PUBLIC_PHONE, "+910000000000"),
  whatsapp: env(process.env.NEXT_PUBLIC_WHATSAPP, "910000000000"),
  email: env(process.env.NEXT_PUBLIC_EMAIL, "info@anzeylsolutions.in"),
  gaId: env(process.env.NEXT_PUBLIC_GA_ID, ""),
  address: { street: "Sector 6, HSR Layout", city: "Bengaluru", region: "Karnataka", postal: "560102", country: "IN" },
  founders: ["Nagoor Meeran I", "Afsal Rahuman R"],
};
// Shown until Anzeyl confirms the real numbers.
export const phoneIsPlaceholder = /0{8,}/.test(site.phone);
export const phoneDisplay = site.phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");
export const waLink = (text?: string) => `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
