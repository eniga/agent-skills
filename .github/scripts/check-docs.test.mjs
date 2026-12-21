// Pins the observable behavior of check-docs.mjs against fixture repositories.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const SCRIPT = join(import.meta.dirname, "check-docs.mjs");

function validReadme() {
  return [
    "# Fixture",
    "",
    "Two skills live here: 2 skills in all.",
    "",
    "## Install",
    "",
    "```bash",
    "npx skills remove spine-alpha spine-beta -y",
    "```",
    "",
    "See the [guide](docs/guide.md).",
    "",
    "## The lifecycle",
    "",
    "| Stage | Skill |",
    "|---|---|",
    "| First | [`spine-alpha`](skills/spine-alpha) |",
    "| Second | [`spine-beta`](skills/spine-beta) |",
    "",
  ].join("\n");
}

async function runChecker(
  {
    readme = validReadme(),
    contributing,
    docs = { "guide.md": "# Guide\n" },
    skills = ["spine-alpha", "spine-beta"],
    skillFiles = {},
  } = {},
) {
  const root = await mkdtemp(join(tmpdir(), "check-docs-"));
  try {
    for (const skill of skills) await mkdir(join(root, "skills", skill), { recursive: true });
    await writeFile(join(root, "README.md"), readme);
    if (contributing !== undefined) await writeFile(join(root, "CONTRIBUTING.md"), contributing);
    await mkdir(join(root, "docs"), { recursive: true });
    for (const [file, content] of Object.entries(docs)) {
      await writeFile(join(root, "docs", file), content);
    }
    for (const [file, content] of Object.entries(skillFiles)) {
      const path = join(root, "skills", file);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, content);
    }
    try {
      const { stdout } = await run(process.execPath, [SCRIPT], { cwd: root });
      return { status: 0, stdout, stderr: "" };
    } catch (err) {
      return { status: err.code, stdout: err.stdout ?? "", stderr: err.stderr ?? "" };
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test("consistent docs pass", async () => {
  const { status, stdout } = await runChecker();
  assert.equal(status, 0);
  assert.equal(stdout, "✓ docs valid (2 skills checked).\n");
});

test("a wrong skill count fails", async () => {
  const { status, stderr } = await runChecker({
    readme: validReadme().replace("2 skills in all", "3 skills in all"),
  });
  assert.equal(status, 1);
  assert.match(stderr, /README\.md: says 3 skills, repository has 2/);
});

test("a remove command missing a skill fails", async () => {
  const { status, stderr } = await runChecker({
    readme: validReadme().replace(" spine-beta", ""),
  });
  assert.equal(status, 1);
  assert.match(stderr, /README\.md: remove command missing spine-beta/);
});

test("a remove command naming a non-skill fails", async () => {
  const { status, stderr } = await runChecker({
    readme: validReadme().replace(" spine-beta", " spine-beta spine-ghost"),
  });
  assert.equal(status, 1);
  assert.match(stderr, /README\.md: remove command names spine-ghost, which is not a skill/);
});

test("a skill missing from the lifecycle table fails", async () => {
  const { status, stderr } = await runChecker({
    readme: validReadme().replace("| Second | [`spine-beta`](skills/spine-beta) |\n", ""),
  });
  assert.equal(status, 1);
  assert.match(stderr, /README\.md: lifecycle table missing spine-beta/);
});

test("a broken local Markdown link fails", async () => {
  const { status, stderr } = await runChecker({
    readme: validReadme().replace("docs/guide.md", "docs/missing.md"),
  });
  assert.equal(status, 1);
  assert.match(stderr, /README\.md: broken link docs\/missing\.md/);
});

test("a broken link in CONTRIBUTING.md fails", async () => {
  const { status, stderr } = await runChecker({
    contributing: "See [missing](docs/nope.md).\n",
  });
  assert.equal(status, 1);
  assert.match(stderr, /CONTRIBUTING\.md: broken link docs\/nope\.md/);
});

test("links inside code fences are ignored", async () => {
  const { status } = await runChecker({
    readme: validReadme().replace("## The lifecycle", "```md\n[nope](docs/nope.md)\n```\n\n## The lifecycle"),
  });
  assert.equal(status, 0);
});

test("external links and anchors are ignored", async () => {
  const { status } = await runChecker({
    readme: validReadme().replace(
      "## The lifecycle",
      "See [site](https://example.com/x) and [top](#fixture).\n\n## The lifecycle",
    ),
  });
  assert.equal(status, 0);
});

test("a broken local Markdown link in a skill file fails", async () => {
  const { status, stderr } = await runChecker({
    skillFiles: {
      "spine-alpha/references/guide.md": "See [missing](missing.md).\n",
    },
  });
  assert.equal(status, 1);
  assert.match(stderr, /skills\/spine-alpha\/references\/guide\.md: broken link missing\.md/);
});

test("a valid local Markdown link in a skill file passes", async () => {
  const { status } = await runChecker({
    skillFiles: {
      "spine-alpha/SKILL.md": "See [guide](references/guide.md).\n",
      "spine-alpha/references/guide.md": "# Guide\n",
    },
  });
  assert.equal(status, 0);
});
