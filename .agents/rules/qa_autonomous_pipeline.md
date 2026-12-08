---
description: Permanent rule for autonomous QA issue fetching, resolving, auditing, and database cleanup inside web repository
always_on: true
---

# Autonomous QA Issue Resolution Rule (Local Web Repo)

When the user enters short instructions like "start fix that issue", "fix next issue", "qa fix", or similar:

1. **Never ask the user for details.** Fetch the issue directly from the database:
   ```bash
   node scripts/qaResolver.cjs --next
   # or
   npm run qa:next
   ```
2. **Review issue payload**:
   - Issue ID
   - Title & Description
   - Route & Screen Name
   - Target File (e.g. `src/screens/...`)
   - Console errors & User role
3. **Apply the fix** to the target file.
4. **Validate**:
   ```bash
   npm run build
   ```
5. **Audit Log & Database Erase**:
   Execute:
   ```bash
   node scripts/qaResolver.cjs --resolve-and-erase <issue_id> --notes "<resolution notes>"
   ```
   This writes to `QA_RESOLUTION_LOG.md` and deletes the ticket from the MongoDB queue.
6. **Deploy (Zero Actions Used)**:
   ```bash
   git add .
   git commit -m "fix(qa): <issue description>"
   git push origin main
   npm run deploy
   ```
7. **Confirm** completion and provide the updated staging link:
   `https://ayushgupta1777.github.io/nightbus-dev/`

---

## Scheduled QA Auto-Watcher Mode (5-Minute Poll, 3-Hour Limit)

Whenever the user asks to start a QA watcher with phrases like:
- `start watcher`
- `start watcher for 3 hours`
- `start qa watcher`
- `auto watch qa`
- `check qa every 5 minutes`

1. **Immediately call the `schedule` tool** (do not ask follow-up questions) with:
   - `CronExpression`: `"*/5 * * * *"` (every 5 minutes)
   - `MaxIterations`: `36` (3 hours limit = 36 runs × 5 min; auto-stops after 3 hours, or use the requested hour count × 12 if user specifies another duration)
   - `IsDaemon`: `true`
   - `ExactTiming`: `false`
   - `Prompt`: Run `node scripts/qaResolver.cjs --list` inside `e:\warrol\bus\web`. If 0 pending issues exist, skip edits/deploy and wait for the next check. If 1 or more pending issues exist, execute steps 1–7 above (fix, `npm.cmd run build`, `node scripts/qaResolver.cjs --resolve-and-erase`, commit, `git push origin main`, and `npm.cmd run deploy`).
2. **To stop early anytime**: When the user says `stop watcher`, `stop checking`, `stop qa watcher`, or `stop`, immediately call `manage_task` (`Action: "list"`) and kill the running schedule task (`Action: "kill"`).
