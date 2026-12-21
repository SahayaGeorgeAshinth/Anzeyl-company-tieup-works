import data from "@/generated/content.json";

export interface Question { id: string; q: string; options: string[]; answer: number; explain: string }
export interface MockQuestion { id: string; q: string; options: string[] }
export interface Lesson { slug: string; title: string; minutes: number; body: string[] }
export interface Course {
  slug: string; title: string; weeks: number; level: string; summary: string; outcomes: string[];
  lessons: Lesson[]; practice: Question[];
  mock: { slug: string; title: string; minutes: number; questions: MockQuestion[] };
}
export const courses = (data as { courses: Course[] }).courses;
export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);
export const getMock = (slug: string) => courses.find((c) => c.mock.slug === slug);
