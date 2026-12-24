---
name: spine-build
description: Implements agreed requirements one slice at a time, with tests first, the smallest diff, and a verified checkpoint per slice. Use when asked to implement, add, build, or change behavior and the expected behavior is stated, even for a small change. Use when the request lists requirements or test criteria, or asks to implement and commit. Use when resuming a build, fixing a defect whose cause is proven, or answering and fixing review findings. Not for diagnosing an unexplained failure.
---

# Spine Build

## Overview

Build the plan one slice at a time: tests, then code, then a verified
checkpoint. **Tests come from the written test criteria, not from finished code.**

## When to Use

- Requirements are agreed and a slice order exists, or the change is one
  slice.
- You are resuming a build at the next slice.
- A defect has a proven cause and a failing regression test, and needs its
  fix.
- A review returned findings to answer and fix.

**Not for:** work with no written expectations anywhere; a failing test whose
cause is unknown (find the cause first); a typo, comment, or formatting edit
that changes no behavior (just make it).

## Inputs

| Input | Where | If missing |
|---|---|---|
| Agreed requirements `R-*`, `TC-*`, non-goals `NG-*`, amendments `AM-*`, contracts | `.specs/<slug>/spec.md` and its change log, or the conversation | Restate the request as numbered `R-*` and `TC-*`, marked context-sourced, and get them confirmed before writing any test. Stop if no expectations exist anywhere, if the spec is Draft, or if an `AM-*` that touches this slice is PENDING. |
| Slice order `SL-*` and checkpoints | `.specs/<slug>/plan.md`, or the conversation | One slice: treat the change as `SL-1`. More: stop and get the order decided. |
| Defect record `D-*` | `.specs/<slug>/defects/D-<n>.md`, or the conversation | Proceed without it. If given, the fix is one slice, its regression test is the `TC-*`, and its expected behavior is an agreed `R-*`. No cause proven: stop. |
| Review findings | review report, PR comments, or the conversation | Proceed without them. If given, answer every one (step 2) before editing. |
| Quality bar `C-*` | `CONSTRAINTS.md` | Proceed with the repository's lint, type, test, and scan setup. |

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

1. **Read** the requirements, non-goals, contracts, slice order, and
   `CONSTRAINTS.md`. Confirm the requirements are agreed; where an approved
   `AM-*` changes an `R-*` or `TC-*`, build its After text. When resuming,
   start after the last `SL-<n>` in `git log`, the plan, or the working tree.
2. **Answer review findings,** if any, before editing. Give each one answer
   using the table in `references/output-templates.md`:
   - **Fix:** the finding is right. The fix is a slice, tested first like
     any other, and its record names the finding.
   - **Contest:** the finding is wrong, and you cite a `file:line`, test, or
     recorded decision the reviewer could have read. A finding that asks
     for the opposite of an agreed `R-*` is contested by citing it; only an
     amendment could change it.
   - **Escalate:** the finding is wrong, but the proof is outside anything
     the reviewer could read, such as a verbal decision. Ask the user.
   - **Decline:** Minor or Nit only, recorded with a reason.
3. **Pick the next slice.** Its dependencies must be done, with green
   checkpoints. If one is missing, stop and name it.
4. **Find the smallest change, before editing anything.**
   - Read the code path the slice touches, from entry to effect.
   - Take the first that works: code this repository already has (a
     function, component, or pattern, used the way nearby code uses it);
     the standard library or platform (a house component beats a native
     one); an installed dependency; only then new code. Never add a
     dependency for a few lines.
   - A bug fix goes in the shared code once, not in one caller.
   - List the files you expect to change, and every caller of anything
     whose signature or behavior will change.
   - If two approaches work, take the one that changes fewer lines and no
     existing contract.
   - Fill in every line of the Change checklist in
     `references/report-templates.md`, Out of scope included, for all slices.
5. **Show the checklist and pass the gate,** once, before the first edit.
   The gate is open only if both are true:
   - You can quote words that call these requirements confirmed, approved, or
     agreed, or a yes to this checklist. The request itself, such as "change
     X to Y", is never that, however clear it is.
   - The checklist adds nothing they do not name: no amount, rule, or name you
     chose yourself, extra behavior, dependency, contract change, or change to
     auth, permissions, data, crypto, or CI/CD.

   If not, edit nothing: end your turn with the full checklist and ask for a yes.
6. **Write the tests first.** Translate each `TC-*` in the slice directly:
   its setup, action, and expected result. For new behavior, run the tests and
   watch them fail for the right reason; for existing behavior, add passing
   characterization tests before a behavior-preserving change. Input a person
   types or another system sends also gets a test that a bad value (negative,
   zero, fractional, non-numeric, missing) is rejected, even if no `TC-*`
   names it. If a `TC-*` is too vague to test without guessing, stop and ask.
   For a defect, the regression test already fails: remove its
   expected-failure mark and confirm it still does.
7. **Implement** the least code that makes those tests pass. Follow the
   agreed contracts exactly and the conventions of the surrounding code.
   Validate untrusted input at the boundary. If the diff grows past the
   checklist, stop, show the difference, and pass the gate again.
8. **Run the checkpoint.** A red one stops the build:
   - the slice's new tests;
   - the earlier slices' tests and the regression command;
   - format, lint, type, and security gates that apply;
   - the manual check, if the checkpoint names one.
9. **Review your own diff.** Every hunk traces to an `R-*` of this slice or
   to plumbing it needs, and none builds an `NG-*`. Revert anything else.
   Remove debug output. Confirm no secret, credential, or personal data is
   in the code or the tests.
10. **Close the slice.** When a plan file is kept, append the slice record
    from `references/output-templates.md`. Commit only if the user asked for
    commits, each slice alone with its record; otherwise leave it uncommitted.
11. **Repeat** from step 3 until every slice is done, then compare the diff
    with the checklist and fill in every part of the final report. Its status
    is Implemented only when every criterion is Pass. One Unverified or Fail,
    even one this repository cannot check, makes it Partially implemented.

## Rules

- A test for new behavior that passes before the code exists tests nothing.
  Characterization tests for existing behavior may pass before a
  behavior-preserving change.
- Never weaken an assertion, skip a test, or mock the thing under test to
  get green. If the requirements turn out wrong, stop: a draft is corrected,
  and agreed requirements change only by a recorded, re-approved amendment.
- Changing existing behavior that is live goes behind the agreed flag, or
  defaults to the old behavior.
- A new dependency, helper, abstraction, or config option needs a
  requirement that asks for it.
- A question you asked blocks the slice until the user answers, even
  unattended: never build on its recommended answer, edit source, or commit.
- "This is obviously needed too" is a question for the user, not a commit.
  Validating untrusted input (step 6) is never scope creep.
- You wrote the code under review: wanting to contest is not evidence. A
  contest without a citation is a fix or an escalation. Never change a
  finding's severity, and never contest "this is hard to follow".

## Output

Commit message, only when the user asked for commits:
```
<type>(<slug>): <slice name> (SL-<n>, R-<n>[, R-<m>] | D-<n>)

<What this slice makes work, in one or two lines.>

Tests: <TC-* covered>
Checkpoint: <command> -> <result>
Review: <finding #s this fixes>   (only when fixing review findings)
```
Final report: the Implementation report in `references/report-templates.md`,
returned in the conversation, or saved to
`.specs/<slug>/evidence/implementation-<YYYY-MM-DD>.md` (contract rule 8).

## Verification

Per slice:
- [ ] The checklist was shown, and the gate passed, before the first edit.
- [ ] Tests were written from `TC-*` first; new-behavior tests failed first,
      and characterization tests passed before the behavior-preserving change.
- [ ] No assertion was weakened, skipped, or mocked around.
- [ ] Existing callers work unchanged, or the contract change was approved.
- [ ] Every hunk traces to the slice's `R-*` or required plumbing, and none
      builds an `NG-*` or adds a secret or debug output.
- [ ] The checkpoint passed: new tests, regression, gates, manual check.
- [ ] Not committed, or committed as asked with its `SL-*` and `R-*`, or `D-*`.

Whole build:
- [ ] Every slice is done and the full suite passes.
- [ ] Amendments are recorded and re-approved. Follow-ups are listed.
      Every review finding has one answer, and every contest a citation.
- [ ] The report gives every criterion a result with evidence, and hands the
      feature off for full verification, which is separate work.
