#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const skillRoot = process.argv[2];
if (!skillRoot) {
  require("node:child_process").execFileSync(process.execPath, [path.join(root, "scripts/build-skills.cjs"), "--check"], { stdio: "inherit" });
  process.exit(0);
}
const roles = ["architecture-reviewer", "consistency-auditor", "domain-data-reviewer", "evidence-researcher", "product-challenger"];
const rolesByAction = {
  "plan-project": roles,
  "frame-project": ["evidence-researcher", "product-challenger"],
  "define-product-scope": ["product-challenger"],
  "model-domain": ["domain-data-reviewer"],
  "design-architecture": ["architecture-reviewer"],
  "model-data": ["domain-data-reviewer"],
  "review-blueprint": roles,
};
const problems = [];
const owners = fs.readdirSync(skillRoot).filter(name => fs.existsSync(path.join(skillRoot, name, "resources")));
if (owners.length !== 1 || owners[0] !== "plan-project") problems.push("Expected one shared resource directory in plan-project");
const resources = path.join(skillRoot, "plan-project/resources");
const read = file => fs.readFileSync(path.join(resources, file), "utf8");
const shared = "docs/actions/README.md#shared-conventions";
const routing = "docs/methodology/interaction-and-routing.md";
const views = "docs/methodology/view-selection.md";
const artifacts = "docs/methodology/artifact-contract.md";
const handoff = artifacts + "#handoff";
const sectionsByAction = {
  "plan-project": [
    "docs/actions/README.md#planning-actions", "docs/actions/plan-delivery.md#method",
    routing + "#planning-state", routing + "#planning-economy",
    routing + "#next-action-selection", routing + "#stop-conditions", handoff, "scripts/validate-blueprint.cjs",
  ],
  "plan-delivery": [handoff],
  "model-data": [views + "#conditional-catalog"],
  "design-architecture": [views + "#minimum-evaluation", views + "#conditional-catalog", artifacts + "#view-decision-record"],
};

// Check the installed files. A whole-file link can hide a missing section reference.
function checkTarget(file, target) {
  const [doc, section] = target.split("#");
  if (!fs.existsSync(path.join(resources, doc))) {
    problems.push(`${file}: broken link ${target}`);
  } else if (section) {
    const headings = Array.from(read(doc).matchAll(/^#{1,6} +(.+)$/gm),
      m => m[1].trim().toLowerCase().replace(/[^a-z0-9 -]/g, "").replace(/ /g, "-"));
    if (!headings.includes(section)) problems.push(`${file}: missing section ${target}`);
  }
}
const index = read("docs/actions/README.md");
const planning = read("docs/actions/plan-project.md");
if (!/--handoff[^.]*\.\s*If it fails or cannot run,[^.]*withhold final readiness/i.test(planning)) {
  problems.push("plan-project: require a verified current handoff before declaring readiness");
}
const navigation = index.split(/^## Planning actions$/m)[1]?.split(/^## /m)[0] || "";
const conventions = index.split(/^## Shared conventions$/m)[1]?.split(/^## /m)[0] || "";
const actions = fs.readdirSync(skillRoot).sort();
const listed = Array.from(navigation.matchAll(/\]\(([\w-]+)\.md\)/g), m => m[1]).sort();
if (listed.join() !== actions.join()) problems.push("Planning actions must list each installed action once");
if (!conventions.trim() || actions.some(name => conventions.includes(`(${name}.md)`))) {
  problems.push("Shared conventions must be separate from the planning action index");
}

for (const directory of ["docs/actions", "docs/reviewers", "docs/methodology"]) {
  for (const name of fs.readdirSync(path.join(resources, directory)).filter(file => file.endsWith(".md"))) {
    const file = path.posix.join(directory, name);
    const content = read(file);
    if (/\{\{TODO|\[TODO|TODO:/.test(content)) problems.push(`${file}: unresolved placeholder`);
    for (const match of content.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^[a-z]+:/i.test(match[1])) continue;
      checkTarget(file, match[1].startsWith("#") ? file + match[1] : path.posix.join(directory, match[1]));
    }
    if (name === "README.md") continue;
    if (directory === "docs/actions" || directory === "docs/reviewers") {
      if (!/^## Outputs?\b/m.test(content)) problems.push(`${file}: missing output contract`);
    }
  }
}
for (const action of actions) {
  const file = `${action}/SKILL.md`;
  const name = action + ".md";
  const content = fs.readFileSync(path.join(skillRoot, file), "utf8");
  const targets = new Set(Array.from(content.matchAll(/\]\(([^)]+)\)/g), match =>
    path.posix.relative("plan-project/resources", path.posix.join(action, match[1]))));
  for (const target of targets) checkTarget(file, target);
  if (targets.has("docs/actions/README.md")) problems.push(`${file}: use the shared section, not the entire index`);
  const required = [shared, `docs/actions/${name}`, ...(sectionsByAction[action] || [])];
  for (const role of rolesByAction[action] || []) required.push(`docs/reviewers/${role}.md`);
  for (const target of required) {
    if (!targets.has(target)) problems.push(`${file}: missing direct reference to ${target}`);
  }
  if (!content.includes("Match the user's language") || content.trimEnd().split("\n").length > 80) {
    problems.push(`${file}: check entry length and user-language instruction`);
  }
  if (/CLAUDE_PLUGIN_ROOT|\.codex-plugin\/plugin\.json|\/project-blueprint:/.test(content)) {
    problems.push(`${file}: requires legacy plugin discovery or invocation`);
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Blueprint action, reviewer and reference contracts OK.");
}
