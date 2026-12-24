# Output templates

Two more records this skill produces beyond the commit message. Load the one the
step needs.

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
      Requirements: R-<n>
      Tests written from: TC-U1, TC-I2
      Files changed: <paths> (planned: <paths>)
      Checkpoint: `<command>` -> <result>
      Deviations: none | <amendment, approved by <name>>
      Follow-ups (out of scope): none | <what, where>
```
