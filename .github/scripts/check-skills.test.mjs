// Pins the observable behavior of check-skills.mjs — exit codes, stdout,
// and exact error messages — against fixture skill trees in temp dirs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const SCRIPT = join(import.meta.dirname, "check-skills.mjs");

// A minimal skill that passes every check, each section at its smallest
// budget (docs/skill-anatomy.md), so "a valid skill passes" pins every floor
// from above and the "below its floor" tests pin it from below.
const STEPS = ["1. Read.", "2. Plan.", "3. Do.", "4. Check.", "5. Write.", "6. Report."];
const FLOOR_STEPS = STEPS.slice(0, 4);
function validSkill(name, { process = FLOOR_STEPS } = {}) {
  return [
    "---",
    `name: ${name}`,
    "description: Does the thing. Use when the thing is needed.",
    "---",
    "",
    "## Overview",
    "",
    "Body.",
    "**It never does two.**",
    "",
    "## When to Use",
    "",
    "When.",
    "",
    "## Inputs",
    "",
    "| Input | Where | If missing |",
    "|---|---|---|",
    "| A | here | stop |",
    "| B | there | proceed |",
    "",
    "## Operating contract",
    "",
    "Be careful.",
    "",
    "## Process",
    "",
    ...process,
    "",
    "## Rules",
    "",
    "- one",
    "- two",
    "- three",
    "",
    "## Output",
    "",
    "The thing.",
    "",
    "## Verification",
    "",
    "- [ ] a",
    "- [ ] b",
    "- [ ] c",
    "- [ ] done",
  ].join("\n");
}

// Append blank lines until the text has exactly `total` lines as split by "\n".
function padTo(text, total) {
  const lines = text.split("\n");
  return lines.concat(Array.from({ length: total - lines.length }, () => "")).join("\n");
}

// Build a temp repo with the given skills (name -> SKILL.md text; null =
// directory without SKILL.md) and run the checker against it from there.
// `contract` writes docs/operating-contract.md; `reportTemplates` writes
// docs/report-templates.md; `refs` maps a skill name to filenames or filename
// -> contents in its references/; `args` are passed to the checker; `files`
// and `refFiles` return the files as they are after the run.
async function runChecker(
  skills,
  { contract, reportTemplates, refs = {}, args = [] } = {},
) {
  const root = await mkdtemp(join(tmpdir(), "check-skills-"));
  try {
    for (const [name, text] of Object.entries(skills)) {
      const dir = join(root, "skills", name);
      await mkdir(dir, { recursive: true });
      if (text !== null) await writeFile(join(dir, "SKILL.md"), text);
      const files = refs[name] ?? [];
      const entries = Array.isArray(files) ? files.map((file) => [file, "x"]) : Object.entries(files);
      for (const [file, content] of entries) {
        await mkdir(join(dir, "references"), { recursive: true });
        await writeFile(join(dir, "references", file), content);
      }
    }
    if (contract !== undefined || reportTemplates !== undefined) {
      await mkdir(join(root, "docs"), { recursive: true });
    }
    if (contract !== undefined) {
      await writeFile(join(root, "docs", "operating-contract.md"), contract);
    }
    if (reportTemplates !== undefined) {
      await writeFile(join(root, "docs", "report-templates.md"), reportTemplates);
    }
    let result;
    try {
      const { stdout, stderr } = await run(process.execPath, [SCRIPT, ...args], { cwd: root });
      result = { status: 0, stdout, stderr };
    } catch (err) {
      result = { status: err.code, stdout: err.stdout ?? "", stderr: err.stderr ?? "" };
    }
    const files = {};
    for (const [name, text] of Object.entries(skills)) {
      if (text !== null) files[name] = await readFile(join(root, "skills", name, "SKILL.md"), "utf8");
    }
    const refFiles = {};
    for (const [name, list] of Object.entries(refs)) {
      const entries = Array.isArray(list) ? list.map((file) => [file, "x"]) : Object.entries(list);
      refFiles[name] = {};
      for (const [file] of entries) {
        refFiles[name][file] = await readFile(join(root, "skills", name, "references", file), "utf8");
      }
    }
    return { ...result, files, refFiles };
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test("a valid skill passes", async () => {
  const { status, stdout } = await runChecker({ "spine-foo": validSkill("spine-foo") });
  assert.equal(status, 0);
  assert.equal(stdout, "✓ 1 skills valid.\n");
});

test("a directory without SKILL.md fails", async () => {
  const { status, stderr } = await runChecker({ "spine-foo": null });
  assert.equal(status, 1);
  assert.match(stderr, /skills\/spine-foo\/SKILL\.md: no SKILL\.md/);
});

test("missing frontmatter fails", async () => {
  const { status, stderr } = await runChecker({ "spine-foo": "# spine-foo\n\nNo frontmatter here.\n" });
  assert.equal(status, 1);
  assert.match(stderr, /missing or malformed frontmatter/);
});

test("frontmatter without a name fails", async () => {
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace("name: spine-foo\n", ""),
  });
  assert.equal(status, 1);
  assert.match(stderr, /frontmatter has no `name`/);
});

test("name that does not match the directory fails", async () => {
  const { status, stderr } = await runChecker({ "spine-foo": validSkill("spine-bar") });
  assert.equal(status, 1);
  assert.match(stderr, /name "spine-bar" does not match directory "spine-foo"/);
});

test("name that is not lowercase-hyphenated fails", async () => {
  // The name must equal the directory (or the mismatch check fires first),
  // so the directory itself carries the bad name.
  const { status, stderr } = await runChecker({ "Foo-Bar": validSkill("Foo-Bar") });
  assert.equal(status, 1);
  assert.match(stderr, /name "Foo-Bar" is not lowercase-hyphenated/);
});

test("frontmatter without a description fails", async () => {
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace(/^description:.*\n/m, ""),
  });
  assert.equal(status, 1);
  assert.match(stderr, /frontmatter has no `description`/);
});

test("description over 1024 characters fails", async () => {
  const description = `Use when ${"x".repeat(1016)}`; // 1025 chars
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace(
      /description:.*\n/,
      `description: ${description}\n`,
    ),
  });
  assert.equal(status, 1);
  assert.match(stderr, /description is 1025 chars \(max 1024\)/);
});

test("description of exactly 1024 characters passes", async () => {
  const description = `Use when ${"x".repeat(1015)}`; // 1024 chars
  const { status } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace(
      /description:.*\n/,
      `description: ${description}\n`,
    ),
  });
  assert.equal(status, 0);
});

test("description without a Use-when trigger fails", async () => {
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace(
      /description:.*\n/,
      "description: Does the thing for everyone, always.\n",
    ),
  });
  assert.equal(status, 1);
  assert.match(stderr, /description states no `Use when` trigger/);
});

test("a backticked reference to a sibling skill fails", async () => {
  const { status, stderr } = await runChecker({
    "spine-alpha": validSkill("spine-alpha").replace("Body.", "See `spine-tool` for details."),
    "spine-tool": validSkill("spine-tool"),
  });
  assert.equal(status, 1);
  assert.match(stderr, /references another skill \(`spine-tool`\)/);
});

test("a reference to the skill's own name passes", async () => {
  const { status } = await runChecker({
    "spine-alpha": validSkill("spine-alpha").replace("Body.", "This is `spine-alpha`."),
  });
  assert.equal(status, 0);
});

test("an unbackticked mention of a sibling skill fails", async () => {
  const { status, stderr } = await runChecker({
    "spine-alpha": validSkill("spine-alpha").replace("Body.", "Run spine-tool first."),
    "spine-tool": validSkill("spine-tool"),
  });
  assert.equal(status, 1);
  assert.match(stderr, /references another skill \(`spine-tool`\)/);
});

test("a longer spine-* name fails as unknown, not as the sibling", async () => {
  const { status, stderr } = await runChecker({
    "spine-alpha": validSkill("spine-alpha").replace("Body.", "See spine-tool-kit and spine-tools."),
    "spine-tool": validSkill("spine-tool"),
  });
  assert.equal(status, 1);
  assert.match(stderr, /names unknown skill "spine-tool-kit"/);
  assert.match(stderr, /names unknown skill "spine-tools"/);
  assert.doesNotMatch(stderr, /references another skill/);
});

test("a named references file that does not exist fails", async () => {
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace("Body.", "Load `references/guide.md`."),
  });
  assert.equal(status, 1);
  assert.match(stderr, /names references\/guide\.md, which does not exist/);
});

test("a shipped references file that is never named fails", async () => {
  const { status, stderr } = await runChecker(
    { "spine-foo": validSkill("spine-foo") },
    { refs: { "spine-foo": ["orphan.md"] } },
  );
  assert.equal(status, 1);
  assert.match(stderr, /ships references\/orphan\.md but never names it/);
});

test("a named and shipped references file passes", async () => {
  const { status } = await runChecker(
    { "spine-foo": validSkill("spine-foo").replace("Body.", "Load `references/guide.md`.") },
    { refs: { "spine-foo": ["guide.md"] } },
  );
  assert.equal(status, 0);
});

test("a section over its budget fails", async () => {
  const text = validSkill("spine-foo").replace("- [ ] done", Array(8).fill("- [ ] more").join("\n"));
  const { status, stderr } = await runChecker({ "spine-foo": text });
  assert.equal(status, 1);
  assert.match(stderr, /Verification boxes is 11 \(budget 4 to 10\)/);
});

test("too few process steps fails", async () => {
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo", { process: STEPS.slice(0, 3) }),
  });
  assert.equal(status, 1);
  assert.match(stderr, /Process steps is 3 \(budget 4 to 12\)/);
});

for (const [section, drop, message] of [
  ["Overview", "**It never does two.**\n", /Overview length in lines is 1 \(budget 2 to 6\)/],
  ["Inputs", "| B | there | proceed |\n", /Inputs rows is 1 \(budget 2 to 6\)/],
  ["Rules", "- three\n", /Rules bullets is 2 \(budget 3 to 8\)/],
  ["Verification", "- [ ] c\n", /Verification boxes is 3 \(budget 4 to 10\)/],
]) {
  test(`${section} below its floor fails`, async () => {
    const { status, stderr } = await runChecker({ "spine-foo": validSkill("spine-foo").replace(drop, "") });
    assert.equal(status, 1);
    assert.match(stderr, message);
  });
}

test("a multi-mode skill is budgeted per mode", async () => {
  const modes = ["### Mode: a", "", ...STEPS, ...STEPS.slice(0, 6).map((s, i) => `${i + 7}.${s.slice(2)}`), "", "### Mode: b", "", "1. Read.", "2. Report."];
  const { status } = await runChecker({ "spine-foo": validSkill("spine-foo", { process: modes }) });
  assert.equal(status, 0);
});

test("more than 200 lines fails", async () => {
  const { status, stderr } = await runChecker({ "spine-foo": padTo(validSkill("spine-foo"), 201) });
  assert.equal(status, 1);
  assert.match(stderr, /201 lines \(max 200\)/);
});

test("exactly 200 lines passes", async () => {
  const { status } = await runChecker({ "spine-foo": padTo(validSkill("spine-foo"), 200) });
  assert.equal(status, 0);
});

test("headings inside code fences do not count", async () => {
  // The only `## Overview` in the file is inside a fenced block, so it must
  // not count as a section.
  const text = validSkill("spine-foo").replace("## Overview\n", "```text\n## Overview\n```\n");
  const { status, stderr } = await runChecker({ "spine-foo": text });
  assert.equal(status, 1);
  assert.match(stderr, /missing section "## Overview"/);
});

test("an unclosed code fence fails", async () => {
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace("Body.", "```\nBody."),
  });
  assert.equal(status, 1);
  assert.match(stderr, /unclosed code fence/);
});

test("errors from multiple skills are all reported", async () => {
  const { status, stderr } = await runChecker({
    "spine-bad-a": null,
    "spine-bad-b": validSkill("spine-bad-b").replace("## Rules\n", ""),
  });
  assert.equal(status, 1);
  assert.match(stderr, /no SKILL\.md/);
  assert.match(stderr, /missing section "## Rules"/);
});

test("an Operating contract matching the shared contract passes", async () => {
  const { status } = await runChecker({ "spine-foo": validSkill("spine-foo") }, { contract: "Be careful.\n" });
  assert.equal(status, 0);
});

test("an Operating contract that drifted from the shared contract fails", async () => {
  const { status, stderr } = await runChecker(
    { "spine-foo": validSkill("spine-foo") },
    { contract: "Be very careful.\n" },
  );
  assert.equal(status, 1);
  assert.match(stderr, /Operating contract differs from docs\/operating-contract\.md/);
});

test("--fix restamps a drifted Operating contract and nothing else", async () => {
  const { status, files } = await runChecker(
    { "spine-foo": validSkill("spine-foo") },
    { contract: "Be very careful.\n", args: ["--fix"] },
  );
  assert.equal(status, 0);
  assert.equal(files["spine-foo"], validSkill("spine-foo").replace("Be careful.", "Be very careful."));
});

test("an unquoted description containing ': ' fails", async () => {
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace("Does the thing.", "Does it: fast."),
  });
  assert.equal(status, 1);
  assert.match(stderr, /description contains ": " or " #"/);
});

test("a quoted description containing ': ' passes", async () => {
  const { status } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace(
      /description: (.*)\n/,
      'description: "Does it: fast. Use when the thing is needed."\n',
    ),
  });
  assert.equal(status, 0);
});

test("a name without the pack prefix fails", async () => {
  const { status, stderr } = await runChecker({ foo: validSkill("foo") });
  assert.equal(status, 1);
  assert.match(stderr, /name "foo" does not start with "spine-"/);
});

test("sections out of order fail", async () => {
  const overview = "## Overview\n\nBody.\n**It never does two.**\n";
  const when = "## When to Use\n\nWhen.\n";
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace(`${overview}\n${when}`, `${when}\n${overview}`),
  });
  assert.equal(status, 1);
  assert.match(stderr, /is out of order/);
});

test("duplicate required headings fail", async () => {
  const { status, stderr } = await runChecker({
    "spine-foo": validSkill("spine-foo").replace("## Rules\n", "## Rules\n\n## Rules\n"),
  });
  assert.equal(status, 1);
  assert.match(stderr, /duplicate section "## Rules"/);
});

test("a cross-skill reference inside references/ fails", async () => {
  const { status, stderr } = await runChecker(
    {
      "spine-alpha": validSkill("spine-alpha").replace("Body.", "Load `references/guide.md`."),
      "spine-tool": validSkill("spine-tool"),
    },
    { refs: { "spine-alpha": { "guide.md": "Run spine-tool first.\n" } } },
  );
  assert.equal(status, 1);
  assert.match(stderr, /references\/guide\.md: references another skill \(`spine-tool`\)/);
});

test("an unknown spine-* name inside references/ fails", async () => {
  const { status, stderr } = await runChecker(
    { "spine-alpha": validSkill("spine-alpha").replace("Body.", "Load `references/guide.md`.") },
    { refs: { "spine-alpha": { "guide.md": "Run spine-missing first.\n" } } },
  );
  assert.equal(status, 1);
  assert.match(stderr, /references\/guide\.md: names unknown skill "spine-missing"/);
});

test("a report template that drifted fails", async () => {
  const { status, stderr } = await runChecker(
    {
      "spine-foo": validSkill("spine-foo").replace("Body.", "Load `references/report-templates.md`."),
    },
    { reportTemplates: "# Canonical\n", refs: { "spine-foo": ["report-templates.md"] } },
  );
  assert.equal(status, 1);
  assert.match(stderr, /references\/report-templates\.md: differs from docs\/report-templates\.md/);
});

test("--fix restamps a drifted report template and nothing else", async () => {
  const skill = validSkill("spine-foo").replace("Body.", "Load `references/report-templates.md`.");
  const { status, files, refFiles } = await runChecker(
    { "spine-foo": skill },
    {
      reportTemplates: "# Canonical\n",
      refs: { "spine-foo": ["report-templates.md"] },
      args: ["--fix"],
    },
  );
  assert.equal(status, 0);
  assert.equal(files["spine-foo"], skill);
  assert.equal(refFiles["spine-foo"]["report-templates.md"], "# Canonical\n");
});

test("near-max line count emits a warning without failing", async () => {
  const { status, stderr } = await runChecker({ "spine-foo": padTo(validSkill("spine-foo"), 195) });
  assert.equal(status, 0);
  assert.match(stderr, /195 lines \(near max 200\)/);
});

test("missing Not for emits a warning without failing", async () => {
  const { status, stderr } = await runChecker({ "spine-foo": validSkill("spine-foo") });
  assert.equal(status, 0);
  assert.match(stderr, /description has no `Not for` exclusion/);
});

test("non-canonical conformance verdict fails", async () => {
  const text = validSkill("spine-foo").replace(
    "The thing.",
    "- **Conformance:** Conformant | With gaps | Non-conformant",
  );
  const { status, stderr } = await runChecker({ "spine-foo": text });
  assert.equal(status, 1);
  assert.match(stderr, /non-canonical conformance verdict "With gaps"/);
});

test("non-canonical conformance verdict inside references/ fails", async () => {
  const { status, stderr } = await runChecker(
    { "spine-foo": validSkill("spine-foo").replace("Body.", "Load `references/guide.md`.") },
    {
      refs: {
        "spine-foo": {
          "guide.md": "- **Conformance:** Conformant | With gaps | Non-conformant\n",
        },
      },
    },
  );
  assert.equal(status, 1);
  assert.match(stderr, /references\/guide\.md: uses non-canonical conformance verdict "With gaps"/);
});
