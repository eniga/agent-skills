# Spine: agent skills for the software lifecycle

AI coding agents are quick to write code and quick to guess. They fill in
requirements you never gave, skip the failing test, edit files you did not
mention, and say "done" without proof.

Spine is a pack of 21 skills that gives your agent a disciplined way of
working, from a vague request to a tested, reviewed pull request and a release
you can undo. With Spine, the agent is told to:

- **ask** when a missing detail would change the result;
- **show its plan** and wait for your yes before it edits;
- **write the tests first**, then the smallest change that passes them;
- **prove it** with command output, and say what it could not verify;
- **leave the decisions to you**: approving, committing, merging, releasing.

A skill is a folder of Markdown instructions that an agent loads when a task
calls for it. Spine works with Claude Code, GitHub Copilot, Cursor, Codex,
OpenCode, and other agents that support [agent skills](https://agentskills.io/).

The name comes from the **traceability spine**: short IDs that link each
requirement to its tests, its commits, and its line in the pull request.

## Quick start

**1. Install.** You need Node.js. From your project's directory, run the
[skills CLI](https://github.com/vercel-labs/skills) and choose your skills and
agents:

```bash
npx skills add eniga/agent-skills
```

**2. Tell your agent to look for skills.** Copy the short
[always-on instruction](docs/always-on.md) into your `CLAUDE.md` or
`AGENTS.md`. This is optional but recommended: smaller models often start work
without loading any skill.

**3. Ask for something, in plain words.** You do not need to know the skill
names. The agent matches your request to a skill's description. For example:

> Orders over $100 should get 10% off.

Instead of editing straight away, the agent should load `spine-build` and
restate what it understood. Shortened, the reply looks something like this:

```
R-1    An order total over $100.00 is reduced by 10%.
TC-U1  $100.01 is discounted.
TC-U2  $100.00 is not discounted.
Files  src/cart.js, test/cart.test.js
Out of scope: coupons, changes to tax

Do you confirm these requirements?
```

Say yes, and it writes the tests, watches them fail, makes the change, runs
the checks, and reports a result for each criterion. Nothing is committed
unless you ask.

## Where to start

| You want to | Start with |
|---|---|
| Make a small, clear change | `spine-build` |
| Have one change built, tested, and reviewed in one request | `spine-workflow` |
| Find out why something is broken | `spine-diagnose` |
| Check a branch or PR before merging | `spine-review` |
| Understand an unfamiliar codebase | `spine-context` |
| Turn a rough idea into something buildable | `spine-story` |
| Add tests to existing code | `spine-add-tests` |
| Clean up working code without changing what it does | `spine-simplify` |

To choose a skill yourself instead of letting the agent pick:

| Agent | Type |
|---|---|
| Claude Code, GitHub Copilot, Cursor | `/spine-build` |
| Codex | `$spine-build`, or `/skills` to pick from a list |
| OpenCode | `@spine-build` |
| Others | "use the spine-build skill" |

## The lifecycle

You rarely need every skill. Pick the path that fits your change, then use
the full table as a reference.

Run one skill at a time. Each one ends by showing its result and stops; you
decide when to move on. The exception is [`spine-workflow`](skills/spine-workflow),
which runs intake review, implementation, tests, and read-only code review
for one change in one request and delivers all three reports.

### Shortest path by type of change

| Change | Path |
|---|---|
| One request, end to end | `spine-workflow` (intake review → implement → test → code review → three reports) |
| New feature | `spine-story` → `spine-triage` → (`spine-refine`, `spine-design`, `spine-spec`) → `spine-plan` → `spine-build` → `spine-test` → `spine-review` + `spine-conform` → `spine-pr` → `spine-release` |
| Small feature, no spec files | `spine-story` → `spine-build` → `spine-test` → `spine-review` → `spine-pr` |
| Add or expand tests | `spine-add-tests` → `spine-test` → `spine-review` |
| Bug fix | `spine-diagnose` → `spine-build` (the `D-*` is the slice) → `spine-test` → `spine-review` → `spine-pr` |
| Requirement change mid-build | `spine-amend` → rebuild what it names → `spine-test` |
| Cleanup | `spine-simplify` → `spine-test` → `spine-review` |
| Large task with independent parts | `spine-orchestrate`, with cheaper workers for the parts |
| Unfamiliar codebase | `spine-context` first, then any path above |

### Every skill

| Stage | Skill | Give it | You get | Move on when |
|---|---|---|---|---|
| Whole run | [`spine-workflow`](skills/spine-workflow) | One change request, requirements, constraints | Test report, code review report, implementation report | Open blockers answered; merging stays yours |
| Any stage | [`spine-orchestrate`](skills/spine-orchestrate) *(if delegating)* | A task with independent parts, or a worker's result to check | Verified, integrated work and an orchestration report | Every subtask has a verdict and the lead ran the checks itself |
| Orient | [`spine-context`](skills/spine-context) | What you are about to do | A map of `CX-*` facts that cite files, with guesses labelled | Tests were run, every fact cites a file |
| Orient | [`spine-project`](skills/spine-project) `init` / `list` / `summary` | The repository | `README.md` + `docs/` (`PD-1` … `PD-10`), a drift report, or a brief | A person accepted the set |
| Orient | [`spine-constraints`](skills/spine-constraints) | Your lint, test, scan, and CI setup | `CONSTRAINTS.md`: `C-*` rules, commands, gates | A person approved it |
| Define | [`spine-story`](skills/spine-story) | A raw intent | A story: `AC-*` criteria, `NG-*` non-goals | It has a failure path and a non-goal |
| Define | [`spine-triage`](skills/spine-triage) | The story | Ready / Not ready / Blocked, with ranked gaps | The verdict is Ready |
| Define | [`spine-refine`](skills/spine-refine) | The ready story | Draft `R-*` and pointed `T-*` tasks | Every point has a reason |
| Define | [`spine-design`](skills/spine-design) *(if the approach is open)* | The problem and its constraints | A decision record `AD-*`: options, criteria, trade-offs | Someone other than the author accepted it, or a solo maintainer explicitly self-approved it |
| Define | [`spine-spec`](skills/spine-spec) *(if you keep specs)* | Story, sketch, design | `spec.md`: contracts, `R-*`, security, `TC-*`, rollback | **A person approved it** |
| Build | [`spine-plan`](skills/spine-plan) *(if multi-slice)* | Agreed requirements | `SL-*` slices, each with files, checkpoint, rollback position | Every slice delivers a requirement |
| Build | [`spine-add-tests`](skills/spine-add-tests) | Requested behaviors and target code | Tests at the appropriate level using the existing setup | Focused tests and relevant regressions have recorded results |
| Build | [`spine-build`](skills/spine-build) | Plan and requirements | Verified slices, tests written first, smallest diff. Commits only if you ask, one per slice | Checkpoints and the full suite are green |
| Prove | [`spine-test`](skills/spine-test) | The branch | Every `TC-*` as pass / fail / unverified, with command output | The verdict is Proven, or gaps are accepted |
| Prove | [`spine-review`](skills/spine-review) | The branch or PR | Findings by severity and a verdict | No open Blockers. Runs in a fresh subagent when the agent can start one |
| Prove | [`spine-conform`](skills/spine-conform) | Diff and requirements | One matrix row per requirement | Nothing is non-conformant |
| Ship | [`spine-pr`](skills/spine-pr) | Branch and evidence | A PR body with a requirement → commit → test → evidence table | The PR is open, if you asked for that. Merging is yours |
| Ship | [`spine-release`](skills/spine-release) | The merged change | Signals checked, rollback rehearsed and timed, go/no-go | The watch window was observed |

`spine-review` asks whether the code is good and safe. `spine-conform` asks
whether it is what was agreed. They answer different questions.

The IDs in the table, such as `AC-*` and `R-*`, are explained under
[Traceability IDs](#traceability-ids).

### Loops that can interrupt any step

| When | Use | Then |
|---|---|---|
| Something fails, is flaky, or a bug is reported | [`spine-diagnose`](skills/spine-diagnose) | A defect record `D-*` with a proven cause and a failing regression test. Fix it with `spine-build` as its own slice, then re-run `spine-test` |
| A review returns findings | [`spine-build`](skills/spine-build) | Each finding answered: fix, contest with a citation, escalate, or decline a nit. Fixes are slices. Then `spine-review` again: settled findings stay settled, fixed ones are rechecked |
| Requirements change after they were agreed | [`spine-amend`](skills/spine-amend) | An amendment `AM-*`, re-approved, naming the slices, tests, and evidence it invalidates |
| Code works but is hard to read | [`spine-simplify`](skills/spine-simplify) | Behavior pinned by tests, then simplified one concern at a time |

## With or without spec files

Spec files are optional. Each skill checks for `.specs/<slug>/` (or your own
spec tool) and adapts.

| | Project keeps specs | Project keeps none |
|---|---|---|
| Requirements come from | `story.md`, `spec.md`, `plan.md` | The conversation, tickets, the code |
| Output goes to | `.specs/<slug>/` | The conversation, commit messages, the PR body |
| "Agreed" means | `Status: Approved` with an approver | You confirmed a restated list |
| IDs | Resolve to files | Same IDs, marked *context-sourced* |

No skill creates `.specs/` unless you ask. Work without spec files lasts as
long as the session; use spec files when work spans days, people, or audits.

## What every skill enforces

Every skill carries the same nine-rule
[operating contract](docs/operating-contract.md), stamped in by CI so each
skill still installs on its own:

1. **Think, then act**: goal, evidence, assumptions, smallest plan, proof.
2. **Evidence, not belief**: cite `path:line` or command output.
3. **Smallest change that works**: reuse first, no drive-by changes.
4. **Keep contracts substitutable (Liskov)**: existing callers keep working.
5. **One source of truth (DRY)**: reference, do not copy.
6. **Secure by default**: no secrets, untrusted input, least privilege,
   pinned dependencies, flagged changes to auth, data, and CI/CD.
7. **Ask, do not guess**: no self-approval, no unapproved destructive action,
   no commit, push, or PR unless you ask for it.
8. **Specs are optional.**
9. **Finish by reporting**, then stop; a whole-workflow skill runs its named
   stages in one request and stops at every human gate.

Security is part of each stage, not a stage of its own: misuse cases in the
story, a security section in the spec, scan gates in the constraints and
checkpoints, a security and supply-chain pass in review, security impact in
the PR, and gate and rollback proof before release.

## Traceability IDs

Each stage labels what it produces, and later stages refer back to those
labels. An acceptance criterion (`AC-1`) leads to a requirement (`R-1`), a
test criterion (`TC-U1`), and a build slice (`SL-1`), so you can start from
any line in a pull request and find out why it is there.

| ID | Meaning | Created by |
|---|---|---|
| `S-<n>`, `AC-<n>`, `NG-<n>` | Story, acceptance criterion, non-goal | `spine-story` |
| `R-<n>` | Requirement | `spine-spec` (drafted by `spine-refine`) |
| `TC-U/I/E<n>` | Test criterion: unit, integration, end to end | `spine-spec` |
| `T-<n>` | Task with points | `spine-refine` |
| `SL-<n>` | Build slice | `spine-plan` |
| `C-<n>` | Quality-bar rule | `spine-constraints` |
| `CX-<n>` | Verified fact about the repository | `spine-context`, `spine-project` |
| `AD-<n>` | Architecture decision | `spine-design` |
| `PD-<n>` | Project document | `spine-project` |
| `AM-<n>` | Amendment | `spine-amend` |
| `D-<n>` | Defect with a proven cause | `spine-diagnose` |
| `RL-<n>` | Release check | `spine-release` |

IDs are never renumbered or reused. A dropped requirement is marked
`(dropped: reason)`, not deleted.

## Enforce the rules outside the prompt

A model can skip a written rule, and smaller models do. Three checks
are therefore shipped as scripts and CI jobs inside `spine-constraints`:

| Rule | Enforced by |
|---|---|
| Behavior-changing commits cite `SL-<n>`, `R-<n>`, `AD-<n>`, or `D-<n>` | `commit-msg` hook, and the same script in CI |
| No secret in the tree or the history | gitleaks job |
| No known-vulnerable dependency | osv-scanner job |

Install them in a repository where the skills are used (`spine-constraints`
offers to do this for you):

```bash
SK=.claude/skills/spine-constraints/references   # or .agents/skills/..., or ~/... for -g
mkdir -p .githooks .github/workflows
cp "$SK/commit-msg.sh" .githooks/commit-msg && chmod +x .githooks/commit-msg
cp "$SK/spine-gates.yml" .github/workflows/spine-gates.yml
git config core.hooksPath .githooks              # once per clone
```

Then make the three `spine-gates` jobs required status checks on the default
branch. The hook is a convenience that `--no-verify` skips; the required CI
check is the gate. Exempt from the commit rule: merges, reverts, `fixup!`
commits, and the types `docs`, `chore`, `ci`, `build`, `style`, `test`.

## Agent and model notes

### Codex: show skill descriptions

Since version 0.176.0, [Codex](https://learn.chatgpt.com/docs/build-skills)
shows the model only skill names by default, so it cannot match a request to a
description. To include the descriptions, set `omit_skill_descriptions = false`
under `[features]` in `~/.codex/config.toml` and restart Codex.

### GitHub Copilot: select a model

We recommend selecting a model yourself in Copilot instead of leaving it on
Auto. With Auto:

- Copilot chooses the model, so the same request can behave differently from
  one run to the next, and you may not notice which model did the work.
- Vague requests are the weak spot. In our tests Auto usually picked a small,
  fast model. It loaded the right skill and waited for approval on clear
  requests, but on vague ones it sometimes made up the missing details and
  committed code instead of asking. See the
  [Copilot results](docs/benchmarks.md#github-copilot-on-auto-december-2026).

If your plan or organization only offers Auto, add the
[always-on instruction](docs/always-on.md), say exactly what result you want,
including amounts and names, and read the diff before you accept it.

### Using smaller or local models

The skills are written as short, numbered, imperative steps so they work on
Claude, the models in GitHub Copilot, and smaller local models. With a
smaller model:

- Run **one skill per session** and paste its inputs in, instead of relying
  on a long conversation history.
- Prefer **spec files**. They carry state between sessions that a small
  context window cannot.
- Keep slices small: one requirement per `SL-*`.
- Run `spine-review` with a **different or stronger model** in a fresh
  session. The model that wrote the code is its weakest reviewer. When the
  agent can start subagents, `spine-review`, `spine-conform`, `spine-triage`,
  `spine-spec`, and `spine-workflow` hand the reading to one that never saw
  the conversation.
- Keep the human gates. Approval, merge, and release are never the agent's
  call.

### Delegating to cheaper models

[`spine-orchestrate`](skills/spine-orchestrate) keeps the model you selected
in charge and gives bounded subtasks to lower-cost workers. It names tiers,
not models. To choose the models, paste the
[Model tiers table](skills/spine-orchestrate/references/orchestration-templates.md#model-tiers)
into your `CLAUDE.md` or `AGENTS.md` and fill it in. Without the table, the
lead picks from the models its worker tool offers, or uses the current one.

- **Claude Code:** the lead can set a model alias on each worker it starts, or
  you can set `model` and `tools` in a file under `.claude/agents/` and put
  that agent's name in the table. See
  [subagents](https://code.claude.com/docs/en/sub-agents).
- **GitHub Copilot:** a [custom agent](https://docs.github.com/en/copilot/reference/custom-agents-configuration)
  can set `model` and `tools`. The documentation describes no fallback model,
  so check which model ran.

A skill is instructions, not a lock. To guarantee that a research worker
cannot edit, give it an agent file whose `tools` include no edit or shell
tool. Every worker also loads its own context, so delegating a small task
costs more than doing it.

## Install options

```bash
npx skills add eniga/agent-skills --list              # browse without installing
npx skills add eniga/agent-skills --all               # every skill, every detected agent
npx skills add eniga/agent-skills --skill spine-build # one skill
npx skills add eniga/agent-skills -g                  # global (all projects)
npx skills add eniga/agent-skills -a claude-code -a github-copilot
```

Every skill is self-contained, so you can install one or all of them.

| You use | Agent id | Skills land in |
|---|---|---|
| Claude Code | `claude-code` | `.claude/skills/` |
| VS Code with GitHub Copilot | `github-copilot` | `.agents/skills/` |
| Cursor, Codex, OpenCode, Zed, Gemini CLI, Cline, and others | `cursor`, `codex`, `opencode`, … | `.agents/skills/` |

### Update or remove

```bash
npx skills update
```

Remove only this pack (add `-g` for a global install):

```bash
npx skills remove spine-add-tests spine-amend spine-build spine-conform spine-constraints \
  spine-context spine-design spine-diagnose spine-orchestrate spine-plan \
  spine-pr spine-project spine-refine spine-release spine-review spine-simplify \
  spine-spec spine-story spine-test spine-triage spine-workflow -y
```

Remove **every** installed skill, from every pack:

```bash
npx skills remove --all        # this project
npx skills remove --all -g     # global
```

### Install from a local clone

Use a clone to try changes before they are published, or to install a fork.
Clone it once, then run the install from the project that will use the
skills. A project install lands in that project's directory, not the
clone's.

```bash
git clone https://github.com/eniga/agent-skills.git
cd path/to/your-project

npx skills add ../agent-skills --list                          # check the skills are found
npx skills add ../agent-skills --skill '*' -a claude-code --copy
npx skills add ../agent-skills --skill spine-build --copy      # one skill
npx skills add ../agent-skills --skill '*' -g --copy           # global (all projects)
```

Pass the path to your clone in place of `eniga/agent-skills`. Every other
flag works as above. `--copy` copies the files, so the install does not
depend on the clone staying where it is. After you pull or edit the clone,
run the same `add` command again to refresh the copy.

Without the CLI, copy the skill directories yourself. Each one is
self-contained, so copying a single skill works too:

```bash
mkdir -p .claude/skills .agents/skills
cp -R ../agent-skills/skills/spine-* .claude/skills/    # Claude Code
cp -R ../agent-skills/skills/spine-* .agents/skills/    # Copilot, Cursor, Codex, and others
```

For a global install, copy into `~/.claude/skills/` or `~/.agents/skills/`
instead.

Keep one copy of each skill. If the same skills are installed both globally
and in the project, which copy loads depends on the agent.
[Claude Code](https://code.claude.com/docs/en/skills) runs the global one, so
an old global install silently overrides a newer project install. Update or
remove the copy you are not using.

## Benchmark

Spine is tested with
[agent-skills-evalset](https://github.com/eniga/agent-skills-evalset): real
tasks in fresh git repositories, graded by code rather than by a model. These
results are from Claude Code:

| What was tested | Model | Without the skills | With the skills |
|---|---|---|---|
| Following a skill, November 2026 | Claude Sonnet 5.5 | 1 of 29 cases | 76 of 76 runs |
| | Claude Haiku 5.5 | 2 of 29 cases | 73 of 76 runs |
| Building a change, December 2026 | Claude Sonnet 5.5 | not run | 30 of 30 runs |
| | Claude Haiku 5.5 | not run | 29 of 30 runs |
| Delegating to workers, December 2026 | Claude Sonnet 5.6 | 2 of 8 runs | 12 of 12 runs |
| | Claude Haiku 5.5 | 2 of 8 runs | 12 of 12 runs |

**Read the "without" column with care.** Many of those failures are missing
report fields and IDs that an agent without the skills has no reason to
produce, not wrong code. The differences in behavior include writing code from
a requirement with no numbers in it, and fixing a bug with no regression test.

Installing the skills is not enough for a small model: Claude Haiku 5.5 chose
correctly in 51 of 81 runs with the skills alone, and in 81 of 81 with the
[always-on instruction](docs/always-on.md).

[docs/benchmarks.md](docs/benchmarks.md) has the method, the failures, the
GitHub Copilot results, what was not tested, and how to reproduce the runs.

## Repository and contributing

```
skills/                        the 21 skills, one directory each
docs/operating-contract.md     the shared rules, stamped into every skill
docs/report-templates.md       canonical report shapes, stamped into the skills that ship them
docs/skill-anatomy.md          the SKILL.md format
docs/always-on.md              optional instruction that makes agents look for a skill
docs/benchmarks.md             full benchmark results and how to reproduce them
CONTRIBUTING.md                pack conventions and how to add a skill
.github/                       CI: checkers, tests, pinned install, secret scan
```

To change or add a skill, see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT
