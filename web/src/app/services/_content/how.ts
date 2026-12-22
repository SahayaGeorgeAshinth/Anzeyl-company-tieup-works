import { fact, has } from "@/lib/facts";

/** How a project runs, with only the promises in content/facts.json. */
export const howSteps = (): [string, string][] => [
  ["Discover", "We learn how the work is done today and find where software or AI is worth it."],
  ["Build", fact("buildSpeed") ?? "You try working versions as they are ready, on your own examples."],
  ["Launch", `We connect it to your tools${has("trainsTeam") ? " and train your team" : ""}.`],
  ...(has("monthlyImprovement") ? [["Run and improve", "We monitor it and make it better every month."] as [string, string]] : []),
];
