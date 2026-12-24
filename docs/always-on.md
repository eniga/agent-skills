# Always-on instruction

An agent chooses a skill from its description, but nothing makes it look.
Capable models usually do. Smaller ones often start work without loading any
skill, and then none of the pack's rules apply. This short instruction closes
that gap. It is optional, names no skill, and works with any set of skills.

Add it to the instructions file your agent always loads: `CLAUDE.md` for
Claude Code, `AGENTS.md` for most others. Put it in the project's file, or in
your user-level file to cover every project. Append it; do not replace what is
there.

```markdown
# Choosing a skill

Before the first tool call on a request, compare it with the descriptions of
the installed skills. If one covers the task, load it first and follow it,
even when you could do the task without it. Match what the user wants done,
not single words. Load the fewest skills that cover the request, usually one.
Load none for a question one file answers or a trivial edit such as a typo.

Before any edit, name the result the user asked for. A request such as "make X
better" names none: ask one question, end your turn, and edit nothing.

Never commit, push, or open a pull request unless the user asked for it.
Approving a plan or an edit is not asking. Leave the work uncommitted and say so.
```

To check that it works, make a plain request that names no skill and look for
the skill being loaded. An installed skill is not a loaded one.
