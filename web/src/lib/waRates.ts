// Meta's own list rates for messages to India, in rupees per delivered message.
// Read from the "INR list rates" card linked on `source`. That card is a dated file whose address changes, so link the page.
// To renew: open `source`, open INR list rates, copy the India row and set checkedOn to that day. Two things to know:
// Meta's card effective 1 January 2027 lists the same India figures, and GST is not on the card.
export const waRates = {
  marketing: 0.8631,
  utility: 0.115,
  authentication: 0.115,
  service: 0.115,
  freeServicePerNumber: 1000,
  // Meta charges less than the list rate above this many authentication messages a month (India volume tiers).
  authenticationTierFrom: 750_000,
  source: "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing#rate-cards-and-volume-tiers",
  effective: "2026-10-01",
  checkedOn: "2026-12-22",
};
export const GST_RATE = 0.18;
export const MAX_AGE_DAYS = 60;

/** Why these rates can't be published, or null when they are fine. */
export function ratesProblem(checkedOn: string, today: string): string | null {
  const age = (Date.parse(today) - Date.parse(checkedOn)) / 864e5;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkedOn) || Number.isNaN(age)) return "waRates.checkedOn must be a date (YYYY-MM-DD).";
  if (age < -1) return "waRates.checkedOn is in the future.";
  if (age > MAX_AGE_DAYS) return `WhatsApp rates were last checked on ${checkedOn}, more than ${MAX_AGE_DAYS} days ago. Check them on Meta's rate card and update web/src/lib/waRates.ts.`;
  return null;
}
