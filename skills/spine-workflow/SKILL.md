---
name: spine-workflow
description: Runs one change request end to end through intake review, tests-first implementation, test proof, read-only code review, and three reports (test, code review, implementation). Use when one request asks for a change to be implemented, tested, and code-reviewed in one run, with reports. Not for a single stage (only implement, only test, or only review), finding the cause of an unexplained failure, release approval, or behavior-preserving cleanup.
---

# Spine Workflow

## Overview

Takes one change request through intake review, implementation, test proof,
and a read-only code review, then delivers the test report, code review
report, and implementation report. Tests come first from criteria,
implementation stays minimal per slice, and code review reads the finished
diff independently.
**Tests before code, proof before review, and no edit after review begins.**

## When to Use

- One request asks for a change to be implemented, tested, and code-reviewed
  in one run, with reports.
- A delivery needs one traceable report set from requirements to review.
- An existing diff or PR should be checked against its intent, then finished,
  proven, and reviewed.

**Not for:** a single stage, a defect whose cause is unknown, a release
go/no-go, or cleanup that must keep behavior unchanged.

## Inputs

| Input | Where | If missing |
|---|---|---|
| Change request and requirements `R-*`, `TC-*`, `NG-*`, `AM-*` | spec, story, ticket, conversation | Restate the request as numbered `R-*`, `TC-*`, `NG-*`, marked context-sourced, and get the user's confirmation before any test. Stop if no outcome is stated, the spec is Draft, or a touching `AM-*` is pending. |
| Optional existing change | diff, branch, PR, working tree | Proceed from the request and the current code. |
| Repository, quality bar `C-*`, and gates | codebase, `CONSTRAINTS.md`, test/lint/scan setup | Proceed with the repository's own commands and say so. Stop if nothing can run, unless the change is documentation only. |
| Accepted design decisions `AD-*` | `.specs/<slug>/design.md`, `docs/decisions/`, conversation | Proceed. Stop if an accepted `AD-*` contradicts the request. |
| Slice order `SL-*` | plan file, conversation | One slice: treat it as `SL-1`. More than one: stop and get the order decided. |
| Fresh reviewer | a subagent | Retry once. Then review in the same session, label it weaker, and reread the cited lines for every Blocker and Major. |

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

1. **Review the change request.** Read the request, requirements, touched
   code and callers, constraints, accepted `AD-*`, and any existing diff/PR.
   If requirements are not agreed, restate them as numbered `R-*`, `TC-*`,
   `NG-*`, marked context-sourced, and wait for the user's confirmation.
   Stop on a Draft spec, a pending `AM-*`, or a vague `TC-*`.
2. **Assess before editing.** State verified facts with `path:line` or
   commands, assumptions, the smallest plan, and how each criterion will be
   proven. For an existing diff, list missing or wrong hunks against intent.
   Show it by filling in every line of the Change checklist in
   `references/report-templates.md`, Out of scope included.
   The gate is open only if both are true:
   - You can quote words that call these requirements confirmed, approved, or
     agreed, or a yes to this checklist. The request itself, such as "change
     X to Y", is never that, however clear it is.
   - The checklist adds nothing they do not name: no amount, rule, or name you
     chose yourself, extra behavior, dependency, contract change, or change to
     auth, permissions, data, crypto, or CI/CD.

   If not, edit nothing: end your turn with the full checklist and ask for a yes.
3. **Take the slice order.** A single change is `SL-1`. For more than one
   slice, use the agreed order from the plan or conversation; if none exists,
   stop and ask for it. Pick the next slice whose dependencies are done
   and green.
4. **Write tests first.** Translate each in-scope `TC-*` into setup, action,
   and expected result, plus boundary rejection tests for untrusted input.
   For new behavior, run the tests and watch them fail for the right reason;
   for existing behavior, add passing characterization tests before a
   behavior-preserving change.
5. **Implement minimally.** Change only the files needed for the current
   slice. Satisfy its `R-*`, keep `NG-*` out, validate untrusted input at the
   boundary, and add no speculative plumbing. Run the slice checkpoint.
6. **Fix a red checkpoint within the plan.** Fix only behavior this slice
   needs, then rerun its tests. Never weaken, skip, or mock the code under
   test to turn it green. If it cannot go green within the plan, stop and
   report the slice Blocked.
7. **Close the slice.** Leave it uncommitted unless the user asked for
   commits; then make one per slice citing `SL-*` and `R-*`. Keep secrets and
   debug output out. Record commit or "uncommitted", files, tests written
   from, failed-first result (`fail -> pass` for new behavior, or
   `characterization: pass -> pass`), checkpoint, and deviations.
8. **Self-check the diff.** Read the complete diff and callers. Remove
   unnecessary or duplicate change and confirm scope matches requirements,
   constraints, and no stray files.
9. **Prove the change, fixing nothing.** Run focused tests first. A focused
   failure stops here: the full suite is "not run" and the verdict is Not
   proven. Otherwise run the full suite and each gate. Every criterion ends
   Pass, Fail, or Unverified with command and output, under the head SHA. If
   implementation was blocked before any diff, mark test and code review
   "not run (implementation blocked)".
10. **Code review read-only.** Run it even when the test verdict is Not
    proven; failing or unverified criteria go under Proof. Give a fresh
    reviewer the diff with any uncommitted changes, requirements, test
    report, and constraints, never the conversation. Check the full diff and
    callers for correctness, security, contracts, regressions, and unnecessary
    change. Findings carry severity, ID, location, and evidence. Make no edits.
11. **Write and deliver reports.** Write all three reports to the evidence
    paths or return them in the conversation. Deliver test report first, code
    review report second, implementation report third, or the order asked.
    Record reviewer independence and round. Stop at the merge, approval, or
    release human gate and list open blockers and follow-ups.

## Rules

- No test or code before requirements are agreed or the user confirmed a
  restated list; never confirm, approve, merge, or release on their behalf.
- Tests come first from `TC-*`. Never weaken, skip, or mock the code under
  test; a red checkpoint or focused failure stops the run forward.
- No edits once code review begins. Fix findings in a new tested and
  re-reviewed run, capped at two rounds when the user allows it.
- A fresh reviewer receives no conversation. If unavailable, label the review
  same-session and weaker; never hide independence.
- Reports bind to one head SHA plus any uncommitted diff. If code changes after
  proof or review, rerun the affected checks and reviews.
- Test verdict is Proven only when every criterion passes and the full suite
  and blocking gates are green; Partially proven when nothing fails but
  something is unverified or not run; Not proven on any failure.
- Review findings use Blocker, Major, Minor, or Nit. Never soften a Blocker
  or a Not proven verdict.
- Requirements changes stop implementation until an agreed amendment is
  recorded; do not start a new stage at a human gate.

## Output

Save to `.specs/<slug>/evidence/implementation-<YYYY-MM-DD>.md`,
`test-<YYYY-MM-DD>.md`, and `review-<YYYY-MM-DD>.md` when the project keeps
spec files; otherwise return all three in the conversation (contract rule 8).
Use the matching section of `references/report-templates.md`. Deliver test
report, code review report, then implementation report unless asked otherwise.

Severity and verdicts for the code review report:

| Severity | Meaning | Blocks merge |
|---|---|---|
| Blocker | Would ship a defect: wrong behavior, security hole, data loss, broken contract, missing required proof. | Yes |
| Major | A real problem with a workaround, or a serious risk such as an untested failure path. | Unless accepted |
| Minor | Cheap clarity or health fix. | No |
| Nit | A preference. | No |

**Approve:** no Blockers, no open Majors. **Approve with notes:** no
Blockers; each Major accepted with a recorded reason or scheduled.
**Request changes:** any Blocker, or a Major not accepted.

## Verification

- [ ] The checklist was shown and its gate was open before any test, or
      intake stopped with the missing item named.
- [ ] Slice table records `SL-*`, requirement, commit, files, tests written
      from, failed-first result labeled new-behavior or characterization,
      checkpoint, and deviations.
- [ ] New-behavior tests failed before code existed; characterization tests
      passed before a behavior-preserving change. Each criterion is Pass, Fail,
      or Unverified with command and output under the reported head SHA.
- [ ] Full suite and gates ran, or are "not run" after a focused failure
      with the verdict Not proven; no test was weakened, skipped, or mocked.
- [ ] Implementation is minimal, with no `NG-*` work or unnecessary change,
      and nothing was committed unless the user asked for commits.
- [ ] Code review read the complete diff and callers with fresh context, or
      labels a same-session review weaker; no edits began after review.
- [ ] Test and review verdicts match their rules; findings and reports follow
      the template sections.
- [ ] All three reports were written or delivered in the requested order,
      with reviewer independence and round recorded.
- [ ] No merge, approval, release, or hidden follow-on stage happened.
