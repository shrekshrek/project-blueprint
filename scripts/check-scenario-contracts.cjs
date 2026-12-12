#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const inputRoot = path.join(root, "tests/scenarios/inputs");
const oracleRoot = path.join(root, "tests/scenarios/oracles");
const expected = Array.from({ length: 11 }, (_, index) => `EVAL-${String(index + 1).padStart(2, "0")}`);
const actions = new Set(fs.readdirSync(path.join(root, "docs/actions")).filter((name) => name.endsWith(".md") && name !== "README.md").map((name) => name.slice(0, -3)));
const roles = new Set(fs.readdirSync(path.join(root, "docs/reviewers")).filter((name) => name.endsWith(".md") && name !== "README.md").map((name) => name.slice(0, -3)));
const errors = [];

for (const id of expected) {
  const input = path.join(inputRoot, `${id}.md`);
  const oracle = path.join(oracleRoot, `${id}.json`);
  if (!fs.existsSync(input) || fs.readFileSync(input, "utf8").trim().length < 60) errors.push(`${id}: missing or trivial input`);
  if (!fs.existsSync(oracle)) {
    errors.push(`${id}: missing oracle`);
    continue;
  }
  let value;
  try { value = JSON.parse(fs.readFileSync(oracle, "utf8")); } catch (error) {
    errors.push(`${id}: invalid JSON: ${error.message}`);
    continue;
  }
  if (value.id !== id) errors.push(`${id}: oracle id mismatch`);
  for (const key of ["archetype", "expected_actions", "conditional_roles", "required_concerns", "forbidden_outputs"]) {
    if (value[key] === undefined || (Array.isArray(value[key]) && value[key].length === 0)) errors.push(`${id}: missing ${key}`);
  }
  for (const action of value.expected_actions || []) if (!actions.has(action)) errors.push(`${id}: unknown action ${action}`);
  if ((value.expected_actions || []).includes("plan-project")) errors.push(`${id}: expected_actions must omit the implied plan-project manager`);
  for (const role of value.conditional_roles || []) if (!roles.has(role)) errors.push(`${id}: unknown role ${role}`);
}
const extraInputs = fs.readdirSync(inputRoot).filter((name) => name.endsWith(".md") && !expected.includes(name.slice(0, -3)));
const extraOracles = fs.readdirSync(oracleRoot).filter((name) => name.endsWith(".json") && !expected.includes(name.slice(0, -5)));
if (extraInputs.length || extraOracles.length) errors.push("unexpected scenario files");

// Exercise the decision tables that the specialists actually read. Match the
// concern, representation and trigger on the same row, independent of row order.
const method = file => fs.readFileSync(path.join(root, "docs/methodology", file + ".md"), "utf8");
const views = method("view-selection");
const catalog = views.split(/^## Conditional catalog$/m)[1]?.split(/^## /m)[0] || "";
const rows = catalog.split(/\r?\n/).filter(line => line.startsWith("|")).map(line => line.split("|").slice(1, 4));
const cases = [
  ["EVAL-01", /relational/i, /logical ER/i, /cardinality/i],
  ["EVAL-02", /lifecycle/i, /state model/i, /approval/i],
  ["EVAL-03", /runtime behavior/i, /sequence|runtime/i, /external integration/i],
  ["EVAL-03", /event/i, /event schema.*state/i, /transition/i],
  ["EVAL-04", /data movement/i, /flow.*lineage/i, /ingestion|ETL/i],
  ["EVAL-05", /knowledge/i, /ontology.*graph/i, /relationship|traversal/i],
  ["EVAL-05", /RAG/i, /document.*chunk.*embedding.*index/i, /retrieval/i],
  ["EVAL-06", /multiple systems/i, /system landscape/i, /subsystem/i],
  ["EVAL-07", /security/i, /trust.boundary.*identity flow/i, /tenan/i],
  ["EVAL-07", /recovery/i, /resilience|failover/i, /RTO|RPO/i],
];
for (const [id, concern, model, trigger] of cases) {
  if (!rows.some(([c, m, t]) => concern.test(c) && model.test(m) && trigger.test(t))) {
    errors.push(`${id}: no catalog match for ${concern} → ${model} when ${trigger}`);
  }
}
const minimum = views.split(/^## Minimum evaluation$/m)[1]?.split(/^## /m)[0] || "";
if (!/System Context/i.test(minimum) || !/Container|Building Block/i.test(minimum) || !/lean project may merge/i.test(minimum)) {
  errors.push("EVAL-01: a lean project must be able to cover boundary and responsibilities in one view");
}
const handoff = method("artifact-contract").split(/^## Handoff$/m)[1] || "";
const delivery = fs.readFileSync(path.join(root, "docs/actions/plan-delivery.md"), "utf8").replace(/\s+/g, " ");
if (!/source record.*initial setup.*maintenance.*visible result/i.test(delivery) ||
    !/ambiguous matches.*manual edits.*downstream.*revocation/i.test(delivery)) {
  errors.push("EVAL-10: cover source maintenance, conflicts and observable downstream changes");
}
for (const [action, condition] of [
  ["project-init", /no baseline or project evidence/i],
  ["project-personalize", /repair or adaptation.*partial.*custom.*occupied/i],
  ["feature-init", /applicable working baseline.*reuse.*active record/i],
  ["spec-revise", /accepted active feature contract must change/i],
]) {
  const rule = handoff.split("\n").find(line => line.startsWith("- `" + action + "`:"));
  if (!rule || !condition.test(rule)) errors.push("EVAL-10: missing target-specific route for " + action);
}
if (errors.length) {
  console.error("Scenario contract check failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Scenario contracts OK: 11 inputs and oracles, ${cases.length} conditional views, lean merging and 4 handoff routes (no model executed).`);
