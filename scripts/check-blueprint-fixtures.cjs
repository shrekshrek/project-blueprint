#!/usr/bin/env node
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const validator = path.join(__dirname, "validate-blueprint.cjs");
const fixtures = path.join(root, "tests/fixtures");
const manifest = "manifest.yaml";
const handoff = "development-handoff.yaml";
const charter = "charter.md";
const failures = [];

// An expected diagnostic requires both exit code 1 and the matching message.
function check(name, dir, diagnostic = "") {
  const { status, stdout, stderr } = spawnSync(process.execPath, [validator, dir], { encoding: "utf8" });
  const expected = diagnostic ? 1 : 0;
  const output = stdout + stderr;
  if (status !== expected || !output.includes(diagnostic)) {
    failures.push(`${name}: expected exit ${expected} (${diagnostic || "success"}), got ${status}\n${output}`);
  }
}

const cases = [
  ["valid-minimal"],
  ["invalid-missing-reason", "missing rationale"],
  ["invalid-root-escape", "escapes blueprint root"],
  ["invalid-approval-mismatch", "requires an approved blueprint"],
];
for (const [name, diagnostic] of cases) check(name, path.join(fixtures, name), diagnostic);

// Validate the copyable example verbatim, with no fixture files to mask missing references.
const example = fs.mkdtempSync(path.join(os.tmpdir(), "blueprint-example-"));
try {
  const contract = fs.readFileSync(path.join(root, "docs/methodology/artifact-contract.md"), "utf8");
  const files = /^`([\w.-]+\.(?:md|ya?ml))`[\r\n]+```(?:markdown|yaml)\r?\n([\s\S]*?)^```/gm;
  let content = "";
  for (const [, file, body] of contract.matchAll(files)) {
    fs.writeFileSync(path.join(example, file), body, { flag: "wx" });
    if (file === manifest) content = body;
  }
  check("artifact-contract example", example);
  if (!/^blueprint_status:\s*["']?approved\b/m.test(content) || !/^development_authorization:\s*["']?not_granted\b/m.test(content)) {
    failures.push("artifact-contract example must show approved content without a development grant");
  }
} finally { fs.rmSync(example, { recursive: true, force: true }); }

let mutationCount = 0;
function probe(name, mutate, diagnostic) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "blueprint-fixture-"));
  try {
    fs.cpSync(path.join(fixtures, "valid-minimal"), temp, { recursive: true });
    const edit = (file, from, to) => {
      const target = path.join(temp, file);
      const text = fs.readFileSync(target, "utf8");
      const found = typeof from === "string" ? text.includes(from) : from.test(text);
      if (!found) throw new Error(`${name}: missing mutation target ${from}`);
      fs.writeFileSync(target, text.replace(from, to));
    };
    mutate(edit, temp);
    check(name, temp, diagnostic);
    mutationCount += 1;
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
}

function ready(name, mutate, diagnostic) {
  probe(name, (edit, dir) => {
    for (const file of [manifest, handoff]) edit(file, "blueprint_status: review", "blueprint_status: approved");
    edit(manifest, "open_blockers:", "open_blockers: []");
    edit(handoff, "handoff_status: draft", "handoff_status: ready");
    mutate?.(edit, dir);
  }, diagnostic);
}

const noGrant = "development_authorization: not_granted";
const grant = "development_authorization: granted";
ready("ready without development grant");
ready("preserved grant", edit => {
  for (const file of [manifest, handoff]) edit(file, noGrant, grant);
});
ready("unlisted blocked handoff after approval and grant", edit => {
  edit(manifest, noGrant, grant);
  edit(manifest, `  - ${handoff}\n`, "");
  edit(handoff, "open_blockers: []", "open_blockers: [pending]");
}, "exactly one current");
ready("Markdown example is not a handoff", (edit, dir) => {
  const example = fs.readFileSync(path.join(dir, handoff), "utf8");
  fs.writeFileSync(path.join(dir, "example.md"), "```yaml\n" + example + "\n```\n");
  edit(manifest, handoff, "example.md");
}, "exactly one current");
for (const [run, file] of [[probe, "next-step.yaml"], [ready, "next-step.yml"]]) {
  run(`handoff with a purpose-based filename ${file}`, (edit, dir) => {
    fs.renameSync(path.join(dir, handoff), path.join(dir, file));
    edit(manifest, handoff, file);
  });
}
ready("quoted keys cannot hide a second current handoff", (edit, dir) => {
  fs.copyFileSync(path.join(dir, handoff), path.join(dir, "next-step.yml"));
  edit(manifest, handoff, handoff + "\n  - next-step.yml");
  edit("next-step.yml", "handoff_status:", '"handoff_status":');
  edit("next-step.yml", "first_slice_id:", "'first_slice_id':");
  edit("next-step.yml", "open_blockers: []", "open_blockers: [pending]");
}, "exactly one current");
ready("quoted keys and path records", edit => {
  edit(manifest, "  - charter.md", '  - path: "charter.md"');
  edit(handoff, "  - charter.md", "  - path: charter.md");
  edit(handoff, "handoff_status:", '"handoff_status":');
});
ready("malformed canonical YAML", (edit, dir) => {
  fs.writeFileSync(path.join(dir, "next-step.yml"), "invalid: [\n");
  edit(manifest, handoff, handoff + "\n  - next-step.yml");
}, "next-step.yml");
for (const state of ["draft", "stale"]) {
  ready(`approved with only a ${state} handoff`, edit =>
    edit(handoff, "handoff_status: ready", `handoff_status: ${state}`), "ready handoff");
}
for (const state of ["ready", "draft", "stale"]) {
  ready(`ready alongside ${state}`, (edit, dir) => {
    fs.copyFileSync(path.join(dir, handoff), path.join(dir, "other.yaml"));
    edit("other.yaml", "handoff_status: ready", `handoff_status: ${state}`);
    edit(manifest, `  - ${handoff}`, `  - ${handoff}\n  - other.yaml`);
  }, state === "stale" ? "" : "exactly one current");
}

const validation = "validation:\n  - Check that the daily entry appears in the weekly review";
for (const [name, replacement] of [
  ["missing validation", ""],
  ["empty validation", "validation: []"],
  ["blank validation", 'validation: [""]'],
  ["null validation", "validation: [NULL]"],
  ["empty evidence", "validation:\n  - []"],
  ["boolean evidence", "validation: [false]"],
  ["missing command", "validation:\n  - command:"],
  ["blank command", 'validation: [{command: " "}]'],
  ["invalid evidence value", "validation: [{evidence: false}]"],
]) ready(name, edit => edit(handoff, validation, replacement), "validation");

const recommendation = "recommended_workflow:\n  next_system: project-workflow\n  action: project-init";
for (const [name, from, to, diagnostic] of [
  ["continued version", 'blueprint_version: "0.1.0"', "blueprint_version: 0.1.0\n  release-candidate", "blueprint_version differs"],
  ["continued project", "project_name: habit-tracker", "project_name: habit-tracker\n  prototype", "project_name differs"],
  ["undefined confirmed contract", "confirmed_contracts: []", "confirmed_contracts: [CT-404]", "unresolved confirmed_contracts"],
  ["wrong authorization type", "requires_development_authorization: true", 'requires_development_authorization: "true"', "requires_development_authorization"],
  ["invalid tag", validation, "validation: [!unknown evidence]", "invalid YAML"],
  ["multiple YAML documents", validation, validation + "\n---\nkey: true", "invalid YAML"],
  ["null blockers are not an empty list", "open_blockers: []", "open_blockers:", "empty open_blockers"],
  ["missing recommendation", recommendation, "", "recommended_workflow"],
  ["missing next system", "  next_system: project-workflow", "", "next_system"],
  ["padded workflow name", recommendation, 'recommended_workflow: {next_system: " project-workflow ", action: bad}', "recommended_workflow.action"],
  ["unknown action", "action: project-init", "action: unknown-action", "recommended_workflow.action"],
  ["quoted comment before unknown action", recommendation,
    'recommended_workflow:\n  next_system: "project-workflow" # "default"\n  action: unknown', "recommended_workflow.action"],
  ["action from sibling block", "  action: project-init", "other:\n  action: project-init", "recommended_workflow.action"],
  ["duplicate authorization", noGrant, noGrant + "\ndevelopment_authorization : granted", "duplicate key"],
  ["continued authorization", noGrant, noGrant + "\n  until tomorrow", "development_authorization"],
  ["duplicate action", "  action: project-init", "  action: unknown\n  action: project-init", "duplicate key"],
  ["quoted comma and structured validation", validation,
    'validation: ["Test load, save, and undo", {command: "node --test"}, {evidence: "Review complete"}, {path: charter.md}]'],
  ["other implementation workflow", recommendation, "recommended_workflow: {next_system: delivery, action: start}"],
]) ready(name, edit => edit(handoff, from, to), diagnostic);

ready("real confirmed contract", edit => {
  edit(handoff, "confirmed_contracts: []", "confirmed_contracts: [CT-001]");
  edit(charter, "The first slice", "CT-001. The first slice");
});
for (const action of ["project-personalize", "feature-init", "spec-revise"]) {
  ready(`ready recommending ${action}`, edit =>
    edit(handoff, "action: project-init", `action: "${action}" # target baseline`));
}
ready("documented YAML comments", edit => {
  edit(manifest, "disposition: selected", "disposition: selected # selected | merged | deferred | not_applicable");
  edit(handoff, "requires_development_authorization: true", "requires_development_authorization: true # required");
  edit(handoff, "handoff_status: ready", 'handoff_status: "ready" # "draft" | "ready" | "stale"');
});

for (const file of [manifest, handoff]) {
  ready(`ready with blockers in ${file}`, edit =>
    edit(file, "open_blockers: []", "open_blockers:\n  - Owner unresolved"), "empty open_blockers");
}
ready("YAML numbers cannot collapse distinct version strings", edit => {
  edit(manifest, 'blueprint_version: "0.1.0"', "blueprint_version: 0.10");
  edit(handoff, 'blueprint_version: "0.1.0"', "blueprint_version: 0.1");
}, "blueprint_version");

const views = /view_decisions:[\s\S]*?(?=open_blockers:)/;
ready("one plan owns the rule and slice, handoff only references them", edit => {
  edit(manifest, views, "");
  edit(charter, "The first slice", "DEC-001. Past entries are read-only.\n\nThe first slice");
  edit(handoff, "decision_refs: []", "decision_refs: [DEC-001]");
});
ready("a suggestion in the handoff cannot supply a missing plan decision", edit => {
  edit(handoff, "decision_refs: []", "decision_refs: [DEC-001]");
  edit(handoff, "decision_candidates: []", "decision_candidates: [DEC-001]");
}, "unresolved decision_refs");
ready("minimal plan still needs a resolvable slice", edit => {
  edit(manifest, views, "");
  edit(charter, "SLC-001", "SLC-002");
}, "unresolved slice_refs");
for (const [name, file, from, to, diagnostic] of [
  ["omitted view decisions", manifest, views, ""],
  ["empty view decisions", manifest, views, "view_decisions: []\n"],
  ["planning before handoff", manifest, `  - ${handoff}\n`, ""],
  ["duplicate quoted key in manifest", manifest, "blueprint_status: review",
    'blueprint_status: review\n"blueprint_status": approved', "duplicate key"],
  ["comment is not a reason", manifest, "rationale: One deployable unit and no external systems beyond the user",
    "rationale: # missing", "missing rationale"],
  ["inline decisions cannot silently bypass review", manifest, "view_decisions:",
    "view_decisions: [{concern_id: CON-003, disposition: deferred}]\nother:", "view_decisions"],
  ["missing read-first", handoff, "  - charter.md", "  - missing.md", "read_first: file does not exist"],
  ["empty read-first", handoff, "read_first:\n  - charter.md", "read_first: []", "read_first must be nonempty"],
  ["read-first escape", handoff, "  - charter.md", "  - ../outside.md", "escapes blueprint root"],
  ["read-first directory", handoff, "  - charter.md", "  - .", "read_first:"],
  ["approval mismatch", handoff, "blueprint_status: review", "blueprint_status: approved", "blueprint_status differs"],
  ["version mismatch", handoff, 'blueprint_version: "0.1.0"', 'blueprint_version: "0.2.0"', "blueprint_version differs"],
  ["project mismatch", handoff, "project_name: habit-tracker", "project_name: other", "project_name differs"],
  ["authorization mismatch", handoff, noGrant, grant, "development_authorization differs"],
  ["empty scalar", handoff, "project_name: habit-tracker", "project_name:", "missing project_name"],
  ["inline reference lists", handoff, "slice_refs:\n  - SLC-001", "slice_refs: [SLC-001]"],
  ["first slice absent from references", handoff, "first_slice_id: SLC-001", "first_slice_id: SLC-002", "must belong to slice_refs"],
  ["undefined slice", charter, "SLC-001", "SLC-002", "unresolved slice_refs ID SLC-001"],
  ["prose layout", charter, "## SLC-001", "Slice SLC-001"],
  ["table definition", charter, "## SLC-001 Record and review a daily habit", "| SLC-001 | Record and review a daily habit |"],
  ["heading punctuation", charter, "## SLC-001 Record", "## SLC-001: Record"],
  ["list layout", charter, "## SLC-001", "- **SLC-001**"],
]) probe(name, edit => edit(file, from, to), diagnostic);

for (const kind of ["decision", "contract"]) {
  probe(`undefined ${kind}`, edit => edit(handoff, `${kind}_refs: []`, `${kind}_refs:\n  - REF-404`), `unresolved ${kind}_refs`);
}
probe("repeated ID mention", (edit, dir) => fs.appendFileSync(path.join(dir, charter), "\n## SLC-001 Duplicate\n"));
probe("YAML definition", (edit, dir) => {
  edit(charter, "## SLC-001", "See slices.yaml");
  fs.writeFileSync(path.join(dir, "slices.yaml"), "slices:\n  - id: SLC-001\n    name: Record habit\n");
  edit(manifest, "  - charter.md", "  - charter.md\n  - slices.yaml");
});
probe("duplicate status", (edit, dir) => fs.appendFileSync(path.join(dir, handoff), "\nhandoff_status: ready\n"), "duplicate key");
probe("symlink escape", (edit, dir) => {
  fs.symlinkSync(path.join(root, "README.md"), path.join(dir, "outside.md"));
  edit(handoff, "  - charter.md", "  - outside.md");
}, "through symlink");
probe("historical stale handoff", edit => {
  edit(manifest, 'blueprint_version: "0.1.0"', 'blueprint_version: "0.2.0"');
  edit(handoff, "handoff_status: draft", "handoff_status: stale");
  edit(charter, "SLC-001", "SLC-002");
});
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Blueprint validator fixtures OK: ${cases.length} baselines + ${mutationCount} mutation cases + documented example.`);
