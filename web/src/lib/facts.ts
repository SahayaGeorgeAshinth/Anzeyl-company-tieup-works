import raw from "../../../content/facts.json";

// What Anzeyl has told us about itself. A null fact means "not known": leave the line out, never guess.
// Unconfirmed values show in previews; scripts/check-launch.mjs blocks the live deploy until they are confirmed.
type Entry = { value: unknown; confirmed: boolean; requiredForLaunch?: boolean };
type Facts = Omit<typeof raw, "_note">;
export type FactKey = keyof Facts;
const facts = raw as unknown as Record<FactKey, Entry>;
export const fact = <T = string>(k: FactKey): T | null => (facts[k].value as T | null) ?? null;
export const has = (k: FactKey) => facts[k].value !== null && facts[k].value !== false;
