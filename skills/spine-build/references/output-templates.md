# Output templates

Records this skill produces beyond the final report. Load the one the step
needs.

## Commit message

Used at step 10, only when the user asked for commits:

```
<type>(<slug>): <slice name> (SL-<n>, R-<n>[, R-<m>][, T-<n>] | D-<n>)

<What this slice makes work, in one or two lines.>

Tests: <TC-* covered>
Checkpoint: <command> -> <result>
Review: <finding #s this fixes>   (only when fixing review findings)
```

## Answers to review findings

Used at step 2, in the conversation or the PR, before any fix:

```markdown
| # | Severity | Finding | Answer | Evidence or fix |
|---|---|---|---|---|
| 1 | Blocker | <as reported> | Fix | SL-<n> |
| 2 | Major | <as reported> | Contest | `<file:line>`: <why the finding is wrong> |
```

## Slice record

Used at step 10, appended to `.specs/<slug>/plan.md` when a plan file is kept.
Otherwise the record is the commit message if the user asked for commits, or
the Slices table of the final report if not.

```markdown
- [x] **SL-<n>: <slice name>**
      Requirements: R-<n>[, T-<n>]
      Tests written from: TC-U1, TC-I2
      Files changed: <paths> (planned: <paths>)
      Checkpoint: `<command>` -> <result>
      Deviations: none | <amendment, approved by <name>>
      Follow-ups (out of scope): none | <what, where>
```
