#!/usr/bin/env node
// Replay a saved planning-to-delivery scenario with the packaged validator.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const validator = process.argv[2] || path.join(__dirname, "validate-blueprint.cjs");
const prior = path.join(__dirname, "../tests/scenarios/results/2026-10-23-planning-delivery-artifacts/docs/blueprint");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "blueprint-handoff-"));
const read = name => fs.readFileSync(path.join(root, name), "utf8");
const save = (name, content) => fs.writeFileSync(path.join(root, name), content);
const check = (name, expected) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [validator, root, "--handoff", name], { encoding: "utf8" });
  assert.equal(status, expected ? 0 : 1, `${name}: ${stderr || stdout}`);
  if (!expected) return assert.match(stderr, /current ready handoff/);
  assert.deepEqual(JSON.parse(stdout.trim().split("\n").at(-1)), { first_slice_id: "SLC-001", ...expected });
};

try {
  fs.cpSync(prior, root, { recursive: true });
  const approved = { blueprint_version: "0.2.0", development_authorization: "granted" };
  check("handoff.yaml", approved);

  // A file rename alone preserves the grant. The old copy still claims it is ready.
  const manifest = read("manifest.yaml").replace("handoff.yaml", "delivery.yml");
  const handoff = read("handoff.yaml");
  save("manifest.yaml", manifest);
  save("delivery.yml", handoff);
  check("delivery.yml", approved);
  check("handoff.yaml", null);

  // A new approved scope with no grant can coexist with an explicitly historical handoff.
  const revise = content => content.replace("0.2.0", "0.3.0").replace("development_authorization: granted", "development_authorization: not_granted");
  save("manifest.yaml", revise(manifest).replace("  - delivery.yml", "  - delivery.yml\n  - handoff.yaml"));
  save("handoff.yaml", handoff.replace("handoff_status: ready", "handoff_status: stale"));
  save("delivery.yml", revise(handoff));
  check("delivery.yml", { blueprint_version: "0.3.0", development_authorization: "not_granted" });
  check("handoff.yaml", null);
  check("../delivery.yml", null);
  fs.cpSync(path.join(__dirname, "../tests/fixtures/valid-minimal"), root, { recursive: true });
  check("development-handoff.yaml", null);
  console.log("Handoff replay OK: grant continuity, current version, stale, unlisted, outside and draft files.");
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
