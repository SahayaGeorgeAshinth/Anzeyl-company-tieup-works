import data from "../../../content/internships.json";

export interface Role {
  slug: string; title: string; open: boolean; datePosted: string; validThrough: string; location: string; remote: boolean;
  stipend: string; feeToApply: number; feeToJoin: number; hoursPerWeek: string; durationWeeks: number; places: number;
  tasks: string[]; skills: string[]; selection: string[]; mentor: string | null;
}
export const roles = data.roles as unknown as Role[];
const today = new Date().toISOString().slice(0, 10);
/** Roles people can apply for on the day the site is built. */
export const openRoles = roles.filter((r) => r.open && r.validThrough >= today);
