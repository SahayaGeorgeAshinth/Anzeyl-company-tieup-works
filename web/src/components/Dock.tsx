import { site, waLink } from "@/site";
// Sticky Call and WhatsApp buttons on phones, on every page (plan: lead capture everywhere).
export function Dock() {
  return (
    <div className="dock" role="complementary" aria-label="Quick contact">
      <a href={`tel:${site.phone}`} data-ev="click_call">Call us</a>
      <a href={waLink("Hi Anzeyl, I have a question.")} data-ev="click_whatsapp" rel="noopener">WhatsApp</a>
    </div>
  );
}
