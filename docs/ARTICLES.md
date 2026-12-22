# Writing articles

One JSON file per article in `content/articles/<slug>.json`. `content/topics.json` lists the planned ones.
`node scripts/articles.mjs` checks them all; `npm run content` runs the same check and fails the build on any problem.

## Fields

```json
{
  "slug": "lowercase-hyphen", "audience": "business | student", "cluster": "group name from topics.json",
  "title": "the H1, 65 characters or fewer", "seo": "51 characters or fewer (the layout adds ' | Anzeyl')",
  "description": "70 to 155 characters, says what the reader gets", "query": "the search it answers",
  "course": "course slug or null", "service": "service slug or null", "topic": "short enquiry topic for business articles, else null",
  "hold": null, "updated": "YYYY-MM-DD",
  "intro": ["first paragraph answers the question straight away", "..."],
  "takeaways": ["3 to 6 short, specific points"],
  "sections": [{ "h": "Heading", "blocks": [ ... ] }],
  "faq": [["Question?", "Answer."]],
  "sources": [{ "title": "Page title, publisher (checked 22 Dec 2026)", "url": "https://..." }],
  "related": ["slug", "slug"]
}
```

Blocks: `{"t":"p","x":"text"}`, `h3`, `note` (same shape as p), `{"t":"ul","items":[]}`, `ol`,
`{"t":"table","head":[],"rows":[[]],"caption":"..."}`, `{"t":"code","lang":"python","x":"...","caption":"..."}`,
`{"t":"copy","label":"Email template","x":"text to copy"}` for prompts, templates and checklists.
Inline: `[text](/path/)`, `**bold**`, `` `code` ``. No other markup.

## Quality bar

- The first paragraph answers the search. No throat-clearing, no "in today's world".
- At least one thing the reader can use at once that the pages ranking now do not have: a worked example, a filled template,
  a table, a tested script, a calculation with its assumptions.
- As long as the question needs. Most land between 900 and 1,800 words. Never pad.
- Plain English for a reader in India whose first language may not be English. Short sentences, rupees, Indian examples.
- Every number, price, date, rule and product claim comes from a source that was opened, listed in `sources` with the date checked.
  If it can't be sourced, leave it out or say it isn't known. Link the source inline next to the claim that matters most.
- Example businesses, people and figures are invented and must say so ("Example").
- Never claim experience, clients, results, tests or students Anzeyl does not have. "We tested" only if it was really run.
- Code and SQL must be run, and the output shown must be the real output.
- Be fair about when the reader does not need Anzeyl. No guarantees of jobs, marks, rankings or savings. No invented urgency.
- No em or en dashes, no emoji, no exclamation marks, no filler triplets, no "unlock", "leverage", "game-changer", "delve".
- Set `hold` to the reason when a lawyer, chartered accountant or Anzeyl must confirm something before it can be public.

## Going live

`content/release.json` releases them in stages. Links to an article that isn't live yet show as plain words.
