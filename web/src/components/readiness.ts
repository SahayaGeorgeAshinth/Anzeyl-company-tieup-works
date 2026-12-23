// The internship readiness check: what it asks and how it reads the answers. Pure functions, so they can be tested.
export interface ReadyQ { id: string; q: string; options: string[]; answer: number; explain: string }
export interface ReadyTrack { slug: string; title: string; questions: ReadyQ[]; lessons: { title: string; href: string }[]; practice: string; mock: string; guide: { title: string; href: string } | null }
export type SelfAnswer = "Yes" | "Partly" | "Not yet";
export const SELF_ANSWERS: SelfAnswer[] = ["Yes", "Partly", "Not yet"];
export const NOT_SURE = -1;
export const QUESTIONS = 8;

export const SELF: { id: string; q: string; area: string; good: string; next: string }[] = [
  { id: "project", q: "Can you show one finished project?", area: "A finished project", good: "You have something finished to show.", next: "Pick one small problem and finish it. A small finished project says more than three half-built ones." },
  { id: "online", q: "Is your work online, with a short note on what it does and how to run it?", area: "Work people can open", good: "Anyone can open your work and understand it.", next: "Put the code or file online and write five lines: the problem, what you built, how to run it, what went wrong and what is next." },
  { id: "explain", q: "Can you explain one choice you made in it, and why, in two minutes?", area: "Explaining your work", good: "You can explain your choices.", next: "Say it out loud to a friend. Cover the problem, one choice you made, and what you would change now." },
  { id: "time", q: "Do you know how many hours a week you can give, and until when?", area: "Your time", good: "You know what time you can promise.", next: "Check your class and exam dates, then write down the weekly hours you can really keep." },
];

export interface Area { name: string; good: boolean; text: string; links?: { title: string; href: string }[] }
export interface ReadyResult { right: number; total: number; strong: Area[]; weak: Area[]; missed: ReadyQ[]; headline: string }

export function readiness(t: ReadyTrack, quiz: Record<string, number>, self: Record<string, SelfAnswer>): ReadyResult {
  const missed = t.questions.filter((q) => quiz[q.id] !== q.answer);
  const total = t.questions.length, right = total - missed.length;
  const share = total ? right / total : 0;
  const links = [...t.lessons.slice(0, 1), { title: `${t.title} practice questions`, href: t.practice }, ...(t.guide ? [t.guide] : [])];
  const areas: Area[] = [
    share >= 0.7
      ? { name: `${t.title} basics`, good: true, text: `You got ${right} of ${total} right.`, links: [{ title: "Take the timed mock test", href: t.mock }] }
      : { name: `${t.title} basics`, good: false, text: `You got ${right} of ${total} right. Go back over these before you apply.`, links },
    ...SELF.map((s) => ({ name: s.area, good: self[s.id] === "Yes", text: self[s.id] === "Yes" ? s.good : s.next })),
  ];
  const strong = areas.filter((a) => a.good), weak = areas.filter((a) => !a.good);
  const headline = weak.length === 0 ? "You have the basics to apply with." : weak.length <= 2 && share >= 0.5 ? "You are close. Fix these first." : "Build a little more first.";
  return { right, total, strong, weak, missed, headline };
}

/** Four weeks that use only what is free on this site plus the student's own project. */
export const plan = (t: ReadyTrack): { h: string; p: string; href: string; link: string }[] => [
  { h: "Week 1", p: "Read the lessons for this course and redo every question you missed here.", href: t.lessons[0]?.href ?? "/study-materials/", link: "Start with the first lesson" },
  { h: "Week 2", p: "Work through the full practice set. Write down the reason for each answer you got wrong.", href: t.practice, link: "Open the practice set" },
  { h: "Week 3", p: "Build and finish one small project. Put it online with a short note on what it does.", href: t.guide?.href ?? "/guides/", link: t.guide ? "Read the study guide" : "Browse the study guides" },
  { h: "Week 4", p: "Take the timed test, then practise explaining your project in two minutes. Apply when you can.", href: t.mock, link: "Take the timed test" },
];
