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
export const LESSON_MIN_WORDS = 350;
export const lessonWords = (l: Lesson) => l.body.join(" ").split(/\s+/).filter(Boolean).length;
/** Reading time from the real text, at 200 words a minute. */
export const lessonMinutes = (l: Lesson) => Math.max(1, Math.round(lessonWords(l) / 200));
/** Short sample lessons stay out of search until they are written in full. */
export const isFullLesson = (l: Lesson) => lessonWords(l) >= LESSON_MIN_WORDS;
