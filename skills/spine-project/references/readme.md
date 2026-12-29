# Template: front door (`README.md`)

Owns **the front door for someone who has never seen the project**. Write the
front door first only if it must be shipped alone; otherwise write the index
(`docs/README.md`, PD-2) last, so every row points at a document that exists.

```markdown
# <Project name>

> **Doc:** PD-1
> **Status:** Draft | Current | Stale
> **Owner:** <name or role>
> **Last verified:** <YYYY-MM-DD> against `<commit>` on `<branch>`
> **Reads:** `<manifest>`, `<ci config>`, `<entry point>`

<One paragraph: what this project is and what problem it solves, in plain
language, with no marketing. A reader should be able to say what it does after
reading only this.>

## Who it is for

- <user or system that depends on this>
- <what they get from it>

## Quick start

```bash
<install command>          # verified <YYYY-MM-DD>, <duration>
<configuration step>       # what must exist before the next command
<run command>              # verified: serves on http://localhost:<port>
```

## How to test

```bash
<focused test command>     # verified: <n> passed, <duration>
<full suite command>       # verified: <n> passed, <duration>
```

## Documentation

| Document | What it covers |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | How the system is built and where things live |
| [Design](docs/DESIGN.md) | Conventions, patterns, and why they were chosen |
| [Constraints](CONSTRAINTS.md) | The quality bar and the commands that enforce it |
| [Product requirements](docs/PRD.md) | What it does, for whom, and what it deliberately does not do |
| [Development](docs/DEVELOPMENT.md) | Setup, configuration, running, and testing locally |
| [Deployment](docs/DEPLOYMENT.md) | Build, environments, release, and rollback |
| [Plan](docs/PLAN.md) | Current state and what is being worked on next |
| [Roadmap](docs/ROADMAP.md) | Technical direction: now, next, later |

## Status

<What works today, what does not, and what a reader should not rely on yet.
Link to docs/PLAN.md rather than repeating it.>

## License

<license — cite the LICENSE file>
```

## Rules

- Every command block was executed; the comment records the observed result.
- No section here goes deeper than a paragraph or a table row. Depth belongs in
  the owning document, and this file links to it.
- An existing `README.md` is merged, never replaced: keep its badges, history,
  and prose unless you are explicitly deleting them, and show the diff.
