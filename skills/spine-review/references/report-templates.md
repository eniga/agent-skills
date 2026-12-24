# Report templates

Canonical templates for the reports skills produce. Edit only this file and
run `node .github/scripts/check-skills.mjs --fix` to stamp the copy into each
skill that ships `references/report-templates.md`. Load only the section the
report needs.

## Change checklist

```markdown
## Change checklist: <change>

- **Objective:** <what must be true when this is done>
- **Files in scope:** `<path>`: <why it must change>
- **Out of scope:** <NG-*, and areas that must stay unchanged>
- **Reuse:** `<path>`: <existing code used>, or "none found"
- **Approach:** <the smallest change that meets the requirements>
- **Risks:** <callers, compatibility, security, data>
- **Assumptions and questions:** <each with a recommended answer, or "none">

| Requirement | Accepted when | Checked by |
|---|---|---|
| R-1 | <TC-U1: observable result> | `<command>` |

**Gate:** open: "<words that say confirmed, approved, agreed, or yes>", nothing added | closed: only the request itself, or <what was added>. Shall I go ahead?
```

## Implementation report

`Status: Implemented` needs every in-scope criterion at Pass. Never write Pass
for a check that was not run.

```markdown
# Implementation report: <change>

> **Date:** <YYYY-MM-DD>
> **Change:** <branch / PR / range> at `<head sha>`, clean | with uncommitted changes
> **Requirements:** `<spec path>` | agreed in conversation <date> | stated intent
> **Gate:** open, confirmed by "<quoted words>" | approved by <name> <date>
> **Status:** Implemented | Partially implemented | Blocked | Not started

## Summary
<One or two sentences: what was built and how far.>

## Slices
| Slice | Requirement | Commit | Files changed | Tests written from | Failed first | Checkpoint | Deviations |
|---|---|---|---|---|---|---|---|
| SL-1 | R-1 | `<sha>` or uncommitted | `<paths>` | TC-U1, TC-I2 | fail -> pass | `<command>` -> pass | none |

## Criteria
| Criterion | Result | Evidence |
|---|---|---|
| TC-U1 (R-1) | Pass / Fail / Unverified | `<command>`: <result> |

## Plan vs actual
- **Planned files:** `<paths>`
- **Changed files:** `<path>`: <why>
- **Decisions:** <choice made and why, or "none">
- **Scope left out:** <NG-* or follow-up, or "none">

## Commands run
| Purpose | Command | Result |
|---|---|---|
| Checkpoint | `<command>` | <result> |

## Deviations and amendments
- <AM-* / approved change / "none">

## Open items and follow-ups
- <item> | owner: <name>, or "none"
```

## Test report

```markdown
# Test report: <change>

> **Date:** <YYYY-MM-DD>
> **Change:** <branch / PR / range> at `<head sha>`, clean | with uncommitted changes
> **Criteria from:** spec | agreed in conversation | derived from <source>

## Summary
- **Focused:** pass | fail: <n> tests, `<command>`
- **Full suite:** pass | fail | not run (<reason>): <n> tests, `<command>`
- **Gates:** <each gate: pass | fail | not run>
- **Verdict:** Proven | Partially proven | Not proven

## Failures and unverified
| # | Criterion | Result | Evidence | What would close it |
|---|---|---|---|---|
| 1 | TC-I2 (R-4) | Fail | `<command>`: <failure detail> | <what is needed> |
| 2 | TC-E1 (R-1) | Unverified | no automated test | <manual flow> |

## Per-criterion results
| Criterion | Result | Evidence |
|---|---|---|
| TC-U1 (R-1) | Pass | `<command>`: 12 passed |

## Gates
| Gate | Command | Result |
|---|---|---|
| C-3 secret scan | `<command>` | pass |

## Regressions
- <existing test now failing and the likely cause, "none", or "not run: stopped on a focused failure">

## Notes
<Flaky tests seen, suites skipped and why, environment.>
```

## Code review report

```markdown
# Review: <change>

> **Date:** <YYYY-MM-DD>
> **Change:** <branch / PR / range> at `<head sha>`, clean | with uncommitted changes
> **Requirements:** <spec path | agreed in conversation | stated intent only>
> **Reviewer:** fresh context | same session as the author (fresh review: not run, <reason>)
> **Round:** 1 | <n>, after <earlier review>
> **Load assumed:** <load>, from `<path>` | assumed

## Verdict
**Approve | Approve with notes | Request changes**
<One or two sentences: what the change delivers and its state.>

## What the diff does
<Two sentences, from the code. Matches the stated intent: yes | no, how.>

## Earlier findings
| # | Was | Now | Evidence |
|---|---|---|---|
| <n> | <severity: finding> | fixed | still open | settled | reopened | churn | `<file:line>` or reason |

## Findings
| # | Severity | ID | Location | Finding | Evidence | Suggested fix | If skipped |
|---|---|---|---|---|---|---|---|
| 1 | Blocker | R-4 | `<file:line>` | <what is wrong> | <input → wrong result / rule> | <smallest fix> | <what users or operators see> |
| 2 | Major | NG-2 | `<file:line>` | <builds a non-goal> | <reference> | <remove / defer> | <cost of keeping it> |

## Unnecessary change
- `<file:line>`: <hunk that serves no requirement, or duplicates `<path>`> or "none"

## Proof
- Changed behavior and failure paths tested: <yes / no, detail>
- Assertions weakened or skipped: <none / detail>
- Evidence covers latest commit and any uncommitted changes: <yes / no>
- Still Fail or Unverified: <TC-* list, or "none">

## Constraints
| ID | Rule | Met? |
|---|---|---|

## Notes
<Nits and context for whoever merges.>
```

## Conformance report

```markdown
# Conformance: <PR>

> **Date:** <YYYY-MM-DD>
> **Diff:** <PR / branch> at `<head sha>`, clean | with uncommitted changes
> **Measured against:** approved spec `<path>` | agreed in conversation <date> | <other>
> **Scope:** <SL-* in this diff, or "all requirements">
> **Reviewer:** fresh context | same session as the author (fresh pass: not run, <reason>)

## Verdict
**Conformant | Conformant with gaps | Non-conformant**
<One or two sentences.>

## Matrix
| Req | State | Location | Notes |
|---|---|---|---|
| R-1 | Implemented | `<file:lines>` | <one line> |
| R-2 | Partial | `<file:lines>` | <missing part> |
| R-5 | Deferred | n/a | <planned in SL-n> |

## Contracts
- Interfaces: <match | mismatch detail>
- Data: <match | mismatch detail>

## Test criteria
| TC | Matching test | Notes |
|---|---|---|
| TC-U1 | `<file:lines>` or missing | <one line> |

## Unrequested behavior
- `<file:lines>`: plumbing | unspecified: <detail>, or "none"

## Comments
| # | Maps to | Location | Comment | Conformance requires |
|---|---|---|---|---|

## Notes
<Quality observations and extra-coverage tests.>
```
