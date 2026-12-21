# Anzeyl Solutions website

See README.md for how the code fits together and HANDOFF.md for where the work stands.

## Two Claudes, one repo: handoff rules

Two sessions work here: the cloud Claude on branch `claude-cloud` and Claude Code on George's Mac on branch
`claude-code`. `main` is the shared branch that always builds. Only George merges into it.

- **Work on your own branch.** Never commit directly on the other side's branch.
- **When starting:** `git pull` main, merge main into your branch, and read HANDOFF.md first. Never redo work
  that HANDOFF.md marks done.
- **Before stopping, or when you're near a usage limit:** commit and push your branch (tests passing: `npm test`),
  update HANDOFF.md on your branch with who stopped, when (UTC and IST), the branch and commit, and the exact
  next step, and push again. Open a pull request from your branch to main, or update the one already open.
- **Never merge into main yourself.** Only George merges, through the pull request (his decision, 21 Dec 2026).
  A push to main runs the Deploy workflow, so main must only change when George says so.
- **Picking up:** read HANDOFF.md on main and on both Claude branches (`git show origin/claude-cloud:HANDOFF.md`,
  `git show origin/claude-code:HANDOFF.md`) and continue from the newest one. Merge the other branch into yours
  if you need its work.
- **Unfinished work** stays on your branch; say in HANDOFF.md which branch and commit to pick it up from.
- Deploying to a live host or domain, or touching Anzeyl's Hostinger, AWS or DNS, waits for George's yes.
