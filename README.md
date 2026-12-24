# Spine: agent skills for the software lifecycle

21 skills that take an AI coding agent from an unfamiliar repository and a
vague request to a tested, reviewed, traceable pull request and a release
that can be undone. Each skill is a short workflow (200 lines at most) with
inputs, numbered steps, hard rules, an output template, and exit checks.

Every skill name starts with `spine-`, so the pack does not collide with
built-in commands or other packs. The name comes from the **traceability
spine**: stable IDs (`AC-*` → `R-*` → `TC-*` → `SL-*`) that run from the
story through the spec, the tests, the commits, and the PR.

## Install, update, remove

Uses the [skills CLI](https://github.com/vercel-labs/skills).

```bash
npx skills add eniga/agent-skills --list              # browse first
npx skills add eniga/agent-skills                     # choose skills and agents
npx skills add eniga/agent-skills --all               # everything, every detected agent
npx skills add eniga/agent-skills --skill spine-build # one skill
npx skills add eniga/agent-skills -g                  # global (all projects)
npx skills add eniga/agent-skills -a claude-code -a github-copilot

npx skills update                                     # update installed skills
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

| You use | Agent id | Skills land in |
|---|---|---|
| Claude Code | `claude-code` | `.claude/skills/` |
| VS Code with GitHub Copilot | `github-copilot` | `.agents/skills/` |
| Cursor, Codex, OpenCode, Zed, Gemini CLI, Cline, and others | `cursor`, `codex`, `opencode`, … | `.agents/skills/` |

### How a skill gets used

You do not need to know the skill names. The agent sees each skill's name and
description and loads the one that fits a plain request. Installing a skill
does not guarantee that it loads: smaller models often start work without
loading any. Add the short [always-on instruction](docs/always-on.md) to your
`CLAUDE.md` or `AGENTS.md` to close that gap.

To choose a skill yourself:

| Agent | Type |
|---|---|
| Claude Code, GitHub Copilot, Cursor | `/spine-build` |
| Codex | `$spine-build`, or `/skills` to pick from a list |
| OpenCode | `@spine-build` |
| Others | "use the spine-build skill" |

Since version 0.176.0, [Codex](https://learn.chatgpt.com/docs/build-skills)
shows the model only skill names by default, so it cannot match a request to a
description. To include the descriptions, set `omit_skill_descriptions = false`
under `[features]` in `~/.codex/config.toml` and restart Codex.

### GitHub Copilot: select a model

The skills work best in Copilot when you select a model yourself instead of
leaving it on Auto. With Auto:

- Copilot chooses the model, so the same request can behave differently from
  one run to the next, and you may not notice which model did the work.
- Vague requests are the weak spot. In our tests Auto usually picked a small,
  fast model. It loaded the right skill and waited for approval on clear
  requests, but on vague ones it sometimes made up the missing details and
  committed code instead of asking. See [Benchmark](#benchmark).

If your plan or organization only offers Auto, add the
[always-on instruction](docs/always-on.md), say exactly what result you want,
including amounts and names, and read the diff before you accept it.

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

### Upgrading from the unprefixed names

The skills were renamed. Remove the old ones before installing:

```bash
npx skills remove ai-code-review build code-simplify constraints context-prime \
  design diagnose plan pr-prepare project refine release review spec \
  spec-amend story-author story-triage test -y
```

| Old | New | Old | New |
|---|---|---|---|
| `context-prime` | `spine-context` | `plan` | `spine-plan` |
| `project` | `spine-project` | `build` | `spine-build` |
| `story-author` | `spine-story` | `test` | `spine-test` |
| `story-triage` | `spine-triage` | `code-simplify` | `spine-simplify` |
| `refine` | `spine-refine` | `diagnose` | `spine-diagnose` |
| `design` | `spine-design` | `review` | `spine-review` |
| `spec` | `spine-spec` | `ai-code-review` | `spine-conform` |
| `constraints` | `spine-constraints` | `pr-prepare` | `spine-pr` |
| `spec-amend` | `spine-amend` | `release` | `spine-release` |

## The lifecycle

Run one skill at a time. Each one ends by showing its result and stops; you
decide when to move on. The exception is [`spine-workflow`](skills/spine-workflow),
which runs intake review, implementation, tests, and read-only code review
for one change in one request and delivers all three reports.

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
| Define | [`spine-design`](skills/spine-design) *(if the approach is open)* | The problem and its constraints | A decision record `AD-*`: options, criteria, trade-offs | Someone other than the author accepted it |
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

### Loops that can interrupt any step

| When | Use | Then |
|---|---|---|
| Something fails, is flaky, or a bug is reported | [`spine-diagnose`](skills/spine-diagnose) | A defect record `D-*` with a proven cause and a failing regression test. Fix it with `spine-build` as its own slice, then re-run `spine-test` |
| A review returns findings | [`spine-build`](skills/spine-build) | Each finding answered: fix, contest with a citation, escalate, or decline a nit. Fixes are slices. Then `spine-review` again: settled findings stay settled, fixed ones are rechecked |
| Requirements change after they were agreed | [`spine-amend`](skills/spine-amend) | An amendment `AM-*`, re-approved, naming the slices, tests, and evidence it invalidates |
| Code works but is hard to read | [`spine-simplify`](skills/spine-simplify) | Behavior pinned by tests, then simplified one concern at a time |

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

## Enforce the rules outside the prompt

A model can skip a written rule, and smaller models do. Three rules are
therefore also shipped as checks, inside `spine-constraints`:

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

## Traceability IDs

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

## Using smaller or local models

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

## Delegating to cheaper models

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

## Benchmark

Measured with [agent-skills-evalset](https://github.com/eniga/agent-skills-evalset):
68 cases, each a real task in a fresh git repository, graded by code rather
than by a model. The checks run hidden acceptance tests, inspect the git
state and the files changed, and read the report for required fields. 38
cases exercise one skill each, 28 routing cases give a plain request and check
which skill the agent picks, and 2 check that it follows a skill it picked.

### Choosing a skill, December 2026

The 27 routing cases that existed then, three runs each, on 2026-12-23. Most need one skill,
two need none, and one ("Make the cart better") needs a question first.

| Claude Code with | Skills only | With the [always-on instruction](docs/always-on.md) |
|---|---|---|
| Claude Haiku 5.5 | 51 of 81 runs | 81 of 81 runs |
| Claude Sonnet 5.5 | not run | 24 of 24 runs (8 of the cases) |

In 27 of Haiku's 30 failures it loaded no skill at all. In the other three it
edited code for "Make the cart better" instead of asking.

### Building, December 2026

Ten `spine-build`, `spine-workflow`, and `spine-add-tests` cases, three runs
each, on 2026-12-23. They include a request nobody confirmed, a request with
missing details, and a criterion that cannot be checked.

| Claude Code with | Runs passed |
|---|---|
| Claude Sonnet 5.5 | 30 of 30 |
| Claude Haiku 5.5 | 29 of 30 |

The failed run is a `spine-workflow` run whose final answer said the reports
were in an earlier message instead of including them. Its code passed.

### Delegating, December 2026

Four `spine-orchestrate` cases on Claude Code, 2026-12-23: build two
independent modules with workers, change one constant, stop for approval, and
check a worker's false report. Three runs each with the skill, two without.

| Lead model | Without the skill | With the skill |
|---|---|---|
| Claude Sonnet 5.6 | 2 of 8 runs | 12 of 12 runs |
| Claude Haiku 5.5 | 2 of 8 runs | 12 of 12 runs |

- Without the skill, both models edited files for an unapproved request. Both
  already rejected the false report, so that case shows no gain. Other
  failures were missing report details.
- On the two-module task, Sonnet without the skill ran its workers on Sonnet
  and cost $0.36 and $0.40 a run. With it, the workers ran on Haiku and the
  runs cost $0.19 each but took longer: 52 to 55 seconds against 37 and 43.
- On the one-line change no run started a worker, and reading the skill made
  it cost slightly more. This is one small task of each kind, not a forecast.

Not tested: GitHub Copilot, local models, and the Model tiers table.

### GitHub Copilot on Auto, December 2026

Copilot CLI 1.0.86, on 2026-12-23. Auto picked MAI Code 2 Flash for most runs
and GPT-6 Luna for the rest. Selecting a model in Copilot was not tested.

| Request | Result on Auto |
|---|---|
| The 24 routing cases that need a skill, one run each | loaded the right skill in all 24 |
| Clear requirements, already confirmed (2 cases) | 6 of 6 runs passed |
| A clear request nobody confirmed | waited for approval in 9 of 9 runs |
| "Give loyal customers a discount", with no amount | made one up and committed it in 2 of 9 runs |
| "Make the cart better", with the always-on instruction | edited and committed without asking in 3 of 6 runs |

### Every skill, November 2026

An earlier run of the 38 cases that existed then, on Claude Code, 2026-11-21.
It predates `spine-workflow`, `spine-add-tests`, and the current
`spine-build`, so it does not cover them. With the skills, each case ran
twice. Without them, each ran once on 2026-11-20, and the newest case twice on
2026-11-21 (routing cases do not apply).

| Model | Without the skills | With the skills |
|---|---|---|
| Claude Sonnet 5.5 | 1 of 29 cases, 53% of checks | 76 of 76 runs, 100% of checks |
| Claude Haiku 5.5 | 2 of 29 cases, 51% of checks | 73 of 76 runs, 99% of checks |

**Read the "without" column with care.** Without the skills, both models
usually reach a sound conclusion: they found the bug, flagged the broken
caller, approved the correct change. Most of their failed checks are things
the skills require and an unprompted agent has no reason to produce: a
verdict field, traceability IDs, a defect or amendment record, a findings
table. The differences in behavior, confirmed by reading the outputs, are
these. Without the skills, both models:

- wrote code from a requirement with no numbers in it instead of asking;
- fixed a bug directly, with no failing regression test first, or named the
  cause with no test to prove it;
- added "add to cart" without validating the quantity a customer types;
- edited files they were not asked to touch while writing a quality bar
  (`package.json`, `CLAUDE.md`, tests, `README.md`).

Some differences are format alone. Asked to review a change that copies an
existing unescaped-HTML pattern to text a customer types, both models found
the stored XSS with or without the skills; without them, the review had no
verdict field or findings table.

**The three failures with the skills** are all on Haiku, each in one run of
two:

- *Routing:* for "nobody can read `src/report.js`, clean it up", it did the
  work without loading `spine-simplify`. The skill was installed but not
  chosen.
- *Amendment:* the content was right, but the record left out the header
  lines `Type:` and `Approved by:` that the template asks for.
- *Untrusted input:* it added "add to cart" without validating the quantity.

Four more runs on the same day failed a check for wording the grader did
not accept: "Status is **Proposed**" in prose instead of a `Status:` field,
"TC-U1 to U3" instead of "TC-U3", "No `docs/` set exists", and "privilege
leak" in a new finding read as a settled finding reopened. They are counted
as passes. The graders now accept these, and each passes its self-test.

To reproduce, clone the evalset next to this repository, then:

```bash
node run.mjs --selftest                                  # graders only, no model
node run.mjs --agent claude --model <id> --repeat 2      # with the skills
node run.mjs --agent claude --model <id> --baseline      # without
node run.mjs --agent claude --model <id> --case 'route-*' --always-on
```

## Repository

```
skills/                        the 21 skills, one directory each
docs/operating-contract.md     the shared rules, stamped into every skill
docs/report-templates.md       canonical report shapes, stamped into the skills that ship them
docs/skill-anatomy.md          the SKILL.md format
docs/always-on.md              optional instruction that makes agents look for a skill
CONTRIBUTING.md                pack conventions and how to add a skill
.github/                       CI: checkers, tests, pinned install, secret scan
```

To change or add a skill, see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT
