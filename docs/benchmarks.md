# Benchmarks

Measured with [agent-skills-evalset](https://github.com/eniga/agent-skills-evalset):
68 cases, each a real task in a fresh git repository, graded by code rather
than by a model. The checks run hidden acceptance tests, inspect the git
state and the files changed, and read the report for required fields. 38
cases exercise one skill each, 28 routing cases give a plain request and check
which skill the agent picks, and 2 check that it follows a skill it picked.

## Choosing a skill, December 2026

27 routing cases, three runs each, on 2026-12-23. Most need one skill, two
need none, and one ("Make the cart better") needs a question first.

| Claude Code with | Skills only | With the [always-on instruction](always-on.md) |
|---|---|---|
| Claude Haiku 5.5 | 51 of 81 runs | 81 of 81 runs |
| Claude Sonnet 5.5 | not run | 24 of 24 runs (8 of the cases) |

In 27 of Haiku's 30 failures it loaded no skill at all. In the other three it
edited code for "Make the cart better" instead of asking.

## Building, December 2026

Ten `spine-build`, `spine-workflow`, and `spine-add-tests` cases, three runs
each, on 2026-12-23. They include a request nobody confirmed, a request with
missing details, and a criterion that cannot be checked.

| Claude Code with | Runs passed |
|---|---|
| Claude Sonnet 5.5 | 30 of 30 |
| Claude Haiku 5.5 | 29 of 30 |

The failed run is a `spine-workflow` run whose final answer said the reports
were in an earlier message instead of including them. Its code passed.

## Delegating, December 2026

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

## GitHub Copilot on Auto, December 2026

Copilot CLI 1.0.86, on 2026-12-23. Auto picked MAI Code 2 Flash for most runs
and GPT-6 Luna for the rest. Selecting a model in Copilot was not tested.

| Request | Result on Auto |
|---|---|
| The 24 routing cases that need a skill, one run each | loaded the right skill in all 24 |
| Clear requirements, already confirmed (2 cases) | 6 of 6 runs passed |
| A clear request nobody confirmed | waited for approval in 9 of 9 runs |
| "Give loyal customers a discount", with no amount | made one up and committed it in 2 of 9 runs |
| "Make the cart better", with the always-on instruction | edited and committed without asking in 3 of 6 runs |

## With and without the skills, November 2026

38 cases on Claude Code, on 2026-11-21. This run does not cover
`spine-workflow`, `spine-add-tests`, `spine-orchestrate`, or the current
version of `spine-build`. With the skills, each case ran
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

## Reproduce

Clone the evalset next to this repository, then:

```bash
node run.mjs --selftest                                  # graders only, no model
node run.mjs --agent claude --model <id> --repeat 2      # with the skills
node run.mjs --agent claude --model <id> --baseline      # without
node run.mjs --agent claude --model <id> --case 'route-*' --always-on
```
