import values from "@/generated/facts.json";

// What Anzeyl has told us about itself (content/facts.json). A null fact means "not known": leave the line out, never guess.
// Unconfirmed values show in previews; scripts/check-launch.mjs blocks the live deploy until they are confirmed.
export type FactKey = keyof typeof values;
const facts: Record<FactKey, unknown> = values;
export const fact = <T = string>(k: FactKey): T | null => (facts[k] as T | null) ?? null;
export const has = (k: FactKey) => facts[k] !== null && facts[k] !== false;
