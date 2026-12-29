---
name: spine-add-tests
description: Adds focused unit, integration, end-to-end, Playwright, and behavior-driven tests using the project's existing test setup. Use when asked to add or expand automated tests for a project or feature. Use when a test suite needs coverage for a specific behavior. Not for verifying an existing change without writing tests, diagnosing a failure, or changing production behavior.
---

# Spine Add Tests

## Overview

Add automated tests without changing production behavior. **Reuse the project's
runner, layout, helpers, and conventions; write tests only and prove them with commands.**

## When to Use

- A project or feature needs unit, integration, end-to-end, Playwright, or behavior-driven tests.
- A requested behavior has no automated coverage or needs boundary and failure cases.
- A test suite needs additional cases without changing the implementation.

**Not for:** verifying an existing change without adding tests; diagnosing an
unexplained failure; implementing production behavior; adding a new test framework
or CI pipeline without approval.

## Inputs

| Input | Where | If missing |
|---|---|---|
| Requested behaviors and scope | request, ticket, spec, or conversation | Stop if no behavior or scope is stated; ask for the expected observable result. |
| Target code and existing tests | repository files and test configuration | Proceed from the request; inspect the relevant code and tests before editing. |
| Test runner and conventions | manifests, lockfiles, test configs, CI, existing tests | Proceed with the repository's setup; stop before adding a dependency or config. |
| Quality bar `C-*` | `CONSTRAINTS.md` | Proceed with existing checks and report any unrun gate. |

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

1. **Read** the requested behaviors, target code, existing tests, manifests,
   test configs, CI, and `CONSTRAINTS.md`. Record the runner, commands, layout,
   and conventions with file citations.
2. **Run the baseline** focused tests and relevant existing suite. Record the
   command and output; if the baseline fails in the target area, stop and
   report rather than attributing the failure to new tests. If an unrelated
   suite fails, note it under Open items and proceed only if asked.
3. **Map each requested behavior** to a test case with setup, action, expected
   observable result, and level. Include invalid input, empty or boundary,
   failure, and authorization cases where applicable. Stop if the expected
   result is ambiguous. If behaviors were inferred rather than quoted from
   confirmed requirements, present this case list and wait for a yes before
   editing.
4. **Choose the lowest suitable level** using `references/test-patterns.md`.
   Reuse the existing runner and helpers. For Playwright or Gherkin, require
   existing setup; otherwise use behavior-driven cases in the current runner.
   Stop and ask before adding a dependency, browser, or configuration.
5. **Write only tests** in the existing test locations, following naming and
   assertion conventions. Do not edit production code, weaken assertions,
   skip tests, or mock the thing under test.
6. **Run the new focused tests** and record the command and output. If a test
   fails because the implementation does not meet the requested behavior,
   stop and report; do not change production code to make it pass. Leave
   that test uncommitted and report it as a suspected defect to diagnose,
   so its cause is proven before it is marked expected-failure or fixed.
7. **Run relevant regression tests and configured gates** after the focused
   tests pass. Record each command and result; list anything not run with its
   reason.
8. **Review the diff** for test-only scope, concrete assertions, no secrets or
   debug output, and a mapping from every case to a requested behavior.
9. **Report** using Output, listing files, levels, criteria, commands, results,
   and open items. Stop without implementing production behavior or changing CI.

## Rules

- Tests only; production behavior and public contracts stay unchanged.
- Reuse the existing runner, layout, helpers, and conventions; no new dependency,
  browser install, or CI change without approval.
- Each test has concrete setup, action, and expected observable result; cover
  relevant failure and boundary cases.
- Never weaken, skip, disable, or mark `todo` a test to get green (use
  runner-executed expected-failure only when proving a diagnosed defect);
  never mock the thing under test.
- Playwright and BDD use existing project setup; otherwise write behavior-driven
  tests in the current runner.
- No secrets, personal data, real credentials, or production side effects in
  tests or logs.
- A failing new test is evidence, not permission to change the implementation;
  report it.

## Output

Return the changed test files and this report in the conversation (contract
rule 8). Do not create a report file unless the project already has an evidence
convention. Verdict is **Proven** when every new test and required regression
check passes, **Partially proven** when nothing fails but a check is unrun,
and **Not proven** when a new or required regression test fails. An unrelated
baseline failure the user agreed to proceed past goes under Open items and
does not change the verdict.

```markdown
## Test authoring report: <scope>

> **Date:** <YYYY-MM-DD>
> **Change:** <branch / PR / range> at `<head sha>`, clean | with uncommitted changes
> **Scope:** <requested behaviors>
> **Test levels:** unit | integration | end to end | Playwright | BDD
> **Production changes:** none | <approved exception>
> **Verdict:** Proven | Partially proven | Not proven

## Tests added
| Criterion | File | Level | Case | Result |
|---|---|---|---|---|
| <TC-* or derived> | `<path>` | <level> | <setup, action, expected result> | <pass / fail / unrun> |

## Commands run
| Purpose | Command | Result |
|---|---|---|
| Baseline | `<command>` | <result> |
| Focused | `<command>` | <result> |
| Regression and gates | `<command>` | <result> |

## Open items
- <unrun or blocked case> | <reason and what would close it>
```

## Verification

- [ ] Existing runner, layout, helpers, and commands were identified from
      repository files.
- [ ] Baseline and new focused test commands and results were recorded.
- [ ] Requested behaviors map to tests at appropriate levels, including relevant
      failure and boundary cases.
- [ ] Only test files changed; no production code, dependency, browser, or CI
      change was made without approval.
- [ ] No assertion was weakened, test skipped, disabled, or marked `todo`, and
      the thing under test was not mocked.
- [ ] Playwright and BDD reused existing setup or used behavior-driven cases in
      the current runner.
- [ ] Relevant regression tests and gates ran, or are listed as unrun with a
      reason.
- [ ] The report lists files, criteria, commands, results, and open items; no
      secrets or debug output were added.
