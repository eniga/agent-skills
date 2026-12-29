# Stage checks

Detailed checks for the implementation, proof, and read-only review stages.
Kept inline here so this skill stays self-contained when installed alone;
update alongside the standalone build and review skills when changing them.
Load at step 4 (tests), step 10 (code review), or when verifying final reports.

## Untrusted input tests (step 4)

For any input a person types or another system sends, add a test that bad
values are rejected even when no `TC-*` names them:

- negative
- zero
- fractional
- non-numeric
- missing or empty

## Review areas (step 10)

Read every changed line, the callers of what it changes, and the code it calls:

| Area | Look for |
|---|---|
| Correctness | Does what the requirement says, including failure paths and edge values (empty, zero, last item, rounding, time zones). A fix made in one caller while shared code stays broken. |
| Security | Unvalidated input, injection, missing or wrong authorization, secrets in code or logs, unsafe deserialization, weak crypto, sensitive data exposed. Untrusted data written into another format without encoding: HTML, SQL, shell, and CSV opened in a spreadsheet (formula injection when starting with `=`, `+`, `-`, or `@` unless prefixed or quoted). |
| Supply chain | New or upgraded dependencies: needed, pinned, maintained, licence. CI, build, or infrastructure changes: permissions and secrets. |
| Contracts | Callers of every changed function, type, endpoint, or schema still work. Flag narrower inputs, changed outputs, new errors, new side effects. |
| Regressions and data | Existing behavior broken; migrations reversible; schema changes coordinated. |
| Scale and operations | Judged against the load the project expects (README, deploy config; state `Load assumed:` if neither says): check-then-write races, duplicate work across processes, unbounded lists or memory, query per item, quadratic work on large input, per-process state that must be shared. Idempotency, timeouts, retries, partial failure, logging and metrics for the new path. |

## Earlier findings and round limits

When reviewing a later round, give every earlier finding a status:
- **Settled:** contested with evidence, or a Major accepted with a reason; do not reopen it at the same place.
- **Fixed:** recheck it; if it is back, reopen it.
- **Churn:** a new finding that undoing an earlier fix would resolve; report both and ask which way.

For a single-request workflow, automated fix-and-re-review loops are capped at
two rounds when the user allows them. For human-paced PR reviews, stop and
ask at round 5 if a Blocker or Major remains open.

## Answering review findings (follow-on fix runs)

When fixing findings in a new run, answer each one before editing:
- **Fix:** the finding is right; implement it as a slice tested first.
- **Contest:** wrong, backed by a `file:line`, test, or recorded decision.
- **Escalate:** wrong, but proof is outside anything the reviewer could read; ask the user.
- **Decline:** Minor or Nit only, recorded with a reason.

## Severity and verdicts

| Severity | Meaning | Blocks merge |
|---|---|---|
| Blocker | Would ship a defect: wrong behavior, security hole, data loss, broken contract, missing required proof. | Yes |
| Major | A real problem with a workaround, or a serious risk such as an untested failure path. | Unless accepted |
| Minor | Cheap clarity or health fix. | No |
| Nit | A preference. | No |

**Approve:** no Blockers, no open Majors. **Approve with notes:** no
Blockers; each Major accepted with a recorded reason or scheduled.
**Request changes:** any Blocker, or a Major not accepted.
