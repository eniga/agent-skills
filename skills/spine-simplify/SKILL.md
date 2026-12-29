---
name: spine-simplify
description: Makes named code easier to read without changing its behavior, pinned by tests. Use when asked to clean up, refactor, tidy, or simplify working code, when code works but is hard to read and must keep doing exactly what it does, or when a review flagged complexity, duplication, dead code, or naming. Not for buggy code or a hunt for anything to improve.
---

# Spine Simplify

## Overview

Make code clearer without changing what it does. **Behavior is the
invariant: the same tests pass, unedited, before and after.** Simplify what
hurts, and leave clear code alone.

## When to Use

- Code works but is hard to read or change.
- A review flagged complexity, duplication, dead code, or naming.
- Code is too tangled to change safely: simplify first, then change.

**Not for:** buggy code (find and fix the bug first, or the bug is
preserved); clear code you would simply write differently; a hunt through
the repository for anything to improve.

## Inputs

| Input | Where | If missing |
|---|---|---|
| Code to simplify | a named file, function, module, or diff | Stop. Ask what to simplify. |
| Tests that pin its behavior | the test suite | Write characterization tests against current behavior first (step 1). |
| Thresholds `C-*` | `CONSTRAINTS.md` | Proceed with the checklist in step 3 and say so. |

## Operating contract

These rules apply to every step below and override habit.

1. **Think, then act.** Before the first edit or claim, write the goal, what
   you verified, your assumptions, the smallest plan, and the check that
   proves it done.
2. **Evidence, not belief.** Back every fact with `path:line` or a command
   and its output. Label the rest assumptions. Never report a check you did
   not run.
3. **Smallest change.** Change only what the task needs, reusing existing
   code first. No drive-by refactors, renames, reformatting, dependencies, or
   speculative abstractions. Report other problems as follow-ups.
4. **Keep contracts (Liskov).** Changed code accepts the same inputs and keeps
   its outputs, errors, side effects, and callers working. Breaking a
   contract is a human decision: stop and say so.
5. **One source of truth (DRY).** Reference a rule, fact, or piece of logic;
   do not copy it. Extract only on the third real duplicate.
6. **Secure by default.** No secrets in code, logs, commits, or output.
   Treat external input as untrusted. Grant least privilege. Add a dependency
   only when needed, pinned, from a known source. Flag changes to auth,
   permissions, personal data, crypto, or CI/CD for human review.
7. **Ask, do not guess.** If a missing detail would change the result, stop
   and ask one question with a recommended answer. Never approve your own
   work at a human gate. Never run a destructive action without approval.
   Never commit, push, or open a PR unasked; a yes to a plan is not asking.
8. **Specs are optional.** If the project keeps specs (`.specs/<slug>/` or
   its own tool), use them. If not, use the same IDs in the conversation,
   marked *context-sourced*, and carry them into any commit or PR. Never
   create `.specs/` unasked. Requirements are *agreed* only when the user
   confirmed a restated list, or at `Status: Approved` with an approver.
9. **Finish by reporting.** Show the result, evidence, open items, and
   follow-ups, then stop. Do not start the next stage, unless the skill is
   explicitly a whole workflow the user asked for in one run; then finish
   the stages it names, stopping at every human gate.

## Process

1. **Pin the behavior.** Confirm tests exercise the target code. If none do,
   write them against its current observable behavior and watch them pass.
2. **Record the baseline:** run the focused tests and keep the command and
   result.
3. **Name what is actually hard.** Simplify only these:

   | Problem | Sign |
   |---|---|
   | Depth | Nesting past three levels, or a function doing several things. |
   | Indirection | A wrapper or helper that adds a hop and no concept. |
   | Duplication | The same knowledge written in three or more places. |
   | Dead code | Unreachable branches, unused parameters, commented-out blocks. |
   | Cleverness | A line that needs a paragraph to explain. |
   | Naming | A name that makes the reader look the thing up. |

4. **Check every removal.** Before deleting a check, branch, or step you did
   not write, find what it protects: `git blame`, its tests, its callers. If
   you cannot name the reason it exists, leave it and report the question.
5. **Change one concern at a time:** rename, then flatten, then extract.
   Re-run the focused tests after each step.
6. **Prove nothing changed.** The focused tests pass with no test edited.
   Then run the wider suite and configured lint or type checks for the area.
7. **Write the note** using Output, then report.

## Rules

- An edit that changes behavior is not simplification. Stop and report it as
  a defect or a new requirement.
- Prefer the boring version a new reader understands in one pass. Shorter is
  not clearer.
- Rename before you restructure. A better name is often the whole fix.
- Stay inside the target the user named. Similar code elsewhere is a
  follow-up.
- If the target is too large for one session, simplify the worst part and
  leave the rest whole. Never stop mid-refactor.
- If committing under a `refactor:` hook that requires an ID, cite the
  governing `SL-*`, `R-*`, or `D-*`, or ask first.

## Output

The simplified code, plus this note in the conversation, commit, or PR:

```markdown
## Simplification: <target>

- **Change:** <branch> at `<head sha>`, clean | with uncommitted changes
- **Was hard because:** <depth / indirection / duplication / dead code / cleverness / naming>
- **Changed:** <one line per concern, in order>
- **Left in place:** <code whose purpose is unknown, and the open question>
- **Baseline:** `<command>` -> <result>
- **After:** `<command>` -> <same result, no test edited>
- **Wider suite and gates:** `<command>` -> <result>
- **Found, not fixed:** <bugs or missing requirements, or "none">
- **Follow-ups:** <similar code elsewhere, or "none">
```

## Verification

- [ ] Tests covered the target before the first edit.
- [ ] The baseline run is recorded.
- [ ] Each edit is one concern, inside the named target.
- [ ] No public signature, output, error, or side effect changed.
- [ ] Everything removed was dead or explained; unexplained code was left
      and reported.
- [ ] The focused tests pass with no test edited, and the wider suite passes.
- [ ] Bugs found were reported, not fixed.
