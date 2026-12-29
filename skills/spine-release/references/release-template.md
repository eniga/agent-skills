# Release template

Template for `.specs/<slug>/evidence/release-<YYYY-MM-DD>.md`, or returned in
the conversation and deploy ticket. Load only when recording a go/no-go.

```markdown
# Release: <what is shipping>

> **Date:** <YYYY-MM-DD>
> **Version / commits:** <tag or range>
> **Requirements:** R-<n>
> **Decision:** GO | GO WITH CONDITIONS | NO-GO
> **Decided by:** <name>
> **Shipped despite NO-GO:** <name>, or none

## Scope
<What deploys, with migrations, flags, contract, permission, and
configuration changes called out.>

## Checks
| ID | Check | Blocker | Result | Evidence |
|---|---|---|---|---|
| RL-1 | Test evidence current for the merge commit | yes | Pass | <report or CI run> |
| RL-2 | CI and security gates green on the shipped commit | yes | Pass | <link> |
| RL-3 | Promised logs emit | yes | Pass | <line seen in staging> |
| RL-4 | Promised metrics report | yes | Pass | <query and value> |
| RL-5 | Alerts: condition, threshold, route | yes | Fail | <no route> |
| RL-6 | Rollback rehearsed and timed | yes | Pass | <mechanism, duration> |
| RL-7 | Data consequences of rollback known | yes | Pass | <summary> |
| RL-8 | Watch plan with thresholds | yes | Pass | below |

## Rollback
- **Mechanism:** <flag / revert / down migration>
- **Rehearsed:** <where, when>, took <duration>
- **Trigger:** <signal and threshold>
- **Data consequences:** <what happens to new-version data>
- **Cannot be undone:** <effects, or "none">

## Watch plan
| Signal | Normal | Roll back if | Window |
|---|---|---|---|

## Outcome
- **Deployed:** <timestamp>
- **Observed:** <each signal's readings>
- **Result:** held | rolled back (<trigger, duration, data outcome>)

## Conditions and follow-ups
- <gap> | owner: <name> | due: <date>, or "none"
```
