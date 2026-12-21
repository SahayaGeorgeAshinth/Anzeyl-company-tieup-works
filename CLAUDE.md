# Anzeyl Solutions website

See README.md for how the code fits together and HANDOFF.md for where the work stands.

## Two Claudes, one repo: handoff rules

Two sessions work here: the cloud Claude on branch `claude-cloud` and Claude Code on George's Mac on branch
`claude-code`. `main` is the shared branch that always builds.

- **Work on your own branch.** Never commit directly on the other side's branch.
- **When starting:** `git pull` main, merge main into your branch, and read HANDOFF.md first. Never redo work
  that HANDOFF.md marks done.
- **Before stopping, or when you're near a usage limit:** commit and push your branch, merge finished work into
  main (tests passing: `npm test`), and update HANDOFF.md on main with who stopped, when (UTC and IST), the branch
  and commit, and the exact next step. Push main.
- **Unfinished work** stays on your branch; say in HANDOFF.md which branch and commit to pick it up from.
- Deploying to a live host or domain, or touching Anzeyl's Hostinger, AWS or DNS, waits for George's yes.
