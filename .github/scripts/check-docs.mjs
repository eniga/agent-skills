// Validates README counts and lists, lifecycle coverage, and local Markdown
// links in README.md, CONTRIBUTING.md, docs/, and skills/.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const errors = [];
const skills = readdirSync("skills", { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
const skillSet = new Set(skills);
const count = skills.length;

function readReadme() {
  if (!existsSync("README.md")) {
    errors.push("README.md: missing");
    return null;
  }
  return readFileSync("README.md", "utf8");
}

const readme = readReadme();
if (readme !== null) {
  const counts = [...readme.matchAll(/\b(\d+)\s+skills\b/g)];
  if (counts.length === 0) errors.push("README.md: states no skill count");
  for (const match of counts) {
    if (Number(match[1]) !== count) {
      errors.push(`README.md: says ${match[1]} skills, repository has ${count}`);
    }
  }

  const blocks = [...readme.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((match) => match[1]);
  const removeBlock = blocks.find((block) => /npx skills remove/.test(block) && /spine-/.test(block));
  if (!removeBlock) {
    errors.push("README.md: no remove command lists spine skills");
  } else {
    const listed = new Set(
      [...removeBlock.matchAll(/spine-[a-z0-9]+(?:-[a-z0-9]+)*/g)].map((match) => match[0]),
    );
    for (const skill of skills) {
      if (!listed.has(skill)) errors.push(`README.md: remove command missing ${skill}`);
    }
    for (const name of listed) {
      if (!skillSet.has(name)) {
        errors.push(`README.md: remove command names ${name}, which is not a skill`);
      }
    }
  }

  const lifecycleAt = readme.indexOf("## The lifecycle");
  if (lifecycleAt === -1) {
    errors.push("README.md: missing `## The lifecycle` section");
  } else {
    const rest = readme.slice(lifecycleAt + "## The lifecycle".length);
    const nextHeading = rest.search(/\n## /);
    const section = nextHeading === -1 ? rest : rest.slice(0, nextHeading);
    const listed = new Set(
      [...section.matchAll(/skills\/(spine-[a-z0-9]+(?:-[a-z0-9]+)*)/g)].map((match) => match[1]),
    );
    for (const skill of skills) {
      if (!listed.has(skill)) errors.push(`README.md: lifecycle table missing ${skill}`);
    }
    for (const name of listed) {
      if (!skillSet.has(name)) {
        errors.push(`README.md: lifecycle table names ${name}, which is not a skill`);
      }
    }
  }
}

function markdownFiles(dir) {
  const found = [];
  if (!existsSync(dir)) return found;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...markdownFiles(path));
    else if (entry.name.endsWith(".md")) found.push(path);
  }
  return found;
}

function textOutsideFences(text) {
  let fenced = false;
  return text
    .split("\n")
    .map((line) => {
      if (line.startsWith("```")) {
        fenced = !fenced;
        return "";
      }
      return fenced ? "" : line;
    })
    .join("\n");
}

const docs = [
  ...(existsSync("README.md") ? ["README.md"] : []),
  ...(existsSync("CONTRIBUTING.md") ? ["CONTRIBUTING.md"] : []),
  ...markdownFiles("docs"),
  ...markdownFiles("skills"),
];
for (const file of docs) {
  const text = textOutsideFences(readFileSync(file, "utf8"));
  for (const match of text.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
    let target = match[1].trim();
    if (target.startsWith("<") && target.endsWith(">")) target = target.slice(1, -1);
    target = target.split(/\s+/)[0];
    if (!target || /^(?:[a-z][a-z0-9+.-]*:|#)/i.test(target)) continue;
    const path = target.split(/[?#]/)[0];
    if (!path) continue;
    const resolved = join(dirname(file), path);
    if (!existsSync(resolved)) errors.push(`${file}: broken link ${target}`);
  }
}

if (errors.length > 0) {
  console.error("✗ docs invalid:");
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}
console.log(`✓ docs valid (${skills.length} skills checked).`);
