export const SERVICES: string[];
export function schedule<T extends { slug: string; hold: string | null; updated: string }>(articles: T[], rel?: { launchDate: string | null; initial: number; perWeek: number; order: string[] }, today?: string, all?: boolean): (T & { minutes: number; words: number; published: string; updated: string; released: boolean })[];
export function slugify(s: string): string;
export function check(a: object, o: { routes: Set<string>; courses: Set<string> }): string[];
