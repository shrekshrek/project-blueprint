#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const yaml = require("./vendor/js-yaml.cjs");

const [directory = ".", ...options] = process.argv.slice(2);
const [flag, requested] = options;
if (directory === "--handoff" || (options.length && (options.length !== 2 || flag !== "--handoff" || !requested))) {
  console.error("Usage: node validate-blueprint.cjs <blueprint-directory> [--handoff <relative-yaml-path>]");
  process.exit(2);
}
const root = path.resolve(directory);
const errors = [];
const referencedIds = new Set();
const text = value => typeof value === "string" && value.trim().length > 0;
const record = value => value !== null && typeof value === "object" && !Array.isArray(value);

function parseYaml(source, file) {
  try {
    // load accepts one document and rejects duplicate keys. Only data types from
    // the core schema are needed, even when reading auxiliary YAML artifacts.
    return yaml.load(source, { schema: yaml.CORE_SCHEMA });
  } catch (e) {
    const reason = e.reason === "duplicated mapping key" ? "duplicate key" : e.reason;
    const location = e.mark ? `:${e.mark.line + 1}:${e.mark.column + 1}` : "";
    errors.push(`${file}${location}: invalid YAML: ${reason || e.message}`);
  }
}

function safeFile(relative, label) {
  const target = path.resolve(root, relative);
  if (path.isAbsolute(relative) || !target.startsWith(root + path.sep)) {
    errors.push(`${label}: file escapes blueprint root: ${relative}`);
    return null;
  }
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    errors.push(`${label}: file does not exist or is not a file: ${relative}`);
    return null;
  }
  if (!fs.realpathSync(target).startsWith(fs.realpathSync(root) + path.sep)) {
    errors.push(`${label}: file escapes blueprint root through symlink: ${relative}`);
    return null;
  }
  return target;
}

function fileList(entries, label) {
  if (!Array.isArray(entries) || !entries.length) {
    errors.push(label + " must be nonempty");
    return [];
  }
  const files = [];
  for (const entry of entries) {
    const relative = record(entry) ? entry.path : entry;
    if (!text(relative)) {
      errors.push(label + ": expected a path");
      continue;
    }
    const target = safeFile(relative, label);
    if (target) files.push({ relative, target });
  }
  return files;
}

function checkState(data, file) {
  if (!text(data.project_name)) errors.push(file + ": missing project_name");
  if (!text(data.blueprint_version)) errors.push(file + ': blueprint_version must be a string. Quote versions such as "0.10".');
  if (!["draft", "review", "approved"].includes(data.blueprint_status)) errors.push(file + ": invalid blueprint_status");
  if (!["not_granted", "granted"].includes(data.development_authorization)) errors.push(file + ": invalid development_authorization");
  if (data.development_authorization === "granted" && data.blueprint_status !== "approved") {
    errors.push(file + ": development authorization requires an approved blueprint");
  }
}

function checkViews(decisions = []) {
  if (!Array.isArray(decisions)) {
    errors.push("manifest.yaml: view_decisions must be a list");
    return;
  }
  const seen = new Set();
  for (const [index, item] of decisions.entries()) {
    if (!record(item) || !text(item.concern_id)) {
      errors.push(`view_decisions item ${index + 1}: missing concern_id`);
      continue;
    }
    const label = "view_decisions " + item.concern_id;
    if (seen.has(item.concern_id)) errors.push(label + ": duplicate concern_id");
    seen.add(item.concern_id);
    if (!["selected", "merged", "deferred", "not_applicable"].includes(item.disposition)) errors.push(label + ": invalid disposition");
    if (!text(item.rationale)) errors.push(label + ": missing rationale");
    if (item.disposition === "deferred" && !text(item.revisit_trigger)) errors.push(label + ": deferred item needs revisit_trigger");
  }
}

function checkReady(data, file, manifest) {
  if (data.blueprint_status !== "approved" || manifest.blueprint_status !== "approved") {
    errors.push(file + ": ready handoff requires an approved blueprint");
  }
  for (const [owner, source] of [["manifest.yaml", manifest], [file, data]]) {
    if (!Array.isArray(source.open_blockers) || source.open_blockers.length) {
      errors.push(owner + ": ready handoff requires an explicit empty open_blockers list");
    }
  }
  const validEvidence = item => text(item) || (record(item) && (text(item.command) || text(item.evidence) || text(item.path)));
  if (!Array.isArray(data.validation) || !data.validation.length || !data.validation.every(validEvidence)) {
    errors.push(file + ": ready handoff requires nonempty validation commands or evidence");
  }
  const recommendation = data.recommended_workflow;
  if (!record(recommendation) || !text(recommendation.next_system)) {
    errors.push(file + ": missing recommended_workflow.next_system");
    return;
  }
  const actions = ["project-init", "project-personalize", "feature-init", "spec-revise"];
  if (!text(recommendation.action) || (recommendation.next_system.trim() === "project-workflow" && !actions.includes(recommendation.action))) {
    errors.push(file + ": missing or invalid recommended_workflow.action");
  }
}

function checkHandoff({ relative: file, data }, manifest) {
  checkState(data, file);
  if (!["draft", "ready", "stale"].includes(data.handoff_status)) errors.push(file + ": invalid handoff_status");
  const stale = data.handoff_status === "stale";
  for (const key of ["project_name", "blueprint_version", "development_authorization", "blueprint_status"]) {
    if ((!stale || key === "project_name") && data[key] !== manifest[key]) errors.push(`${file}: ${key} differs from manifest.yaml`);
  }
  if (data.requires_development_authorization !== true) errors.push(file + ": requires_development_authorization must be true");
  if (data.handoff_status === "ready") checkReady(data, file, manifest);
  fileList(data.read_first, file + ": read_first");
  if (!text(data.first_slice_id) || !Array.isArray(data.slice_refs) || !data.slice_refs.includes(data.first_slice_id)) {
    errors.push(file + ": first_slice_id must belong to slice_refs");
  }
  for (const key of ["slice_refs", "decision_refs", "contract_refs", "confirmed_contracts"]) {
    const refs = data[key];
    if (key === "confirmed_contracts" && refs === undefined) continue;
    if (!Array.isArray(refs) || !refs.every(text)) {
      errors.push(`${file}: missing or invalid ${key}`);
      continue;
    }
    for (const id of refs) {
      if (!stale && !referencedIds.has(id)) errors.push(`${file}: unresolved ${key} ID ${id}`);
    }
  }
}

function validate(manifest) {
  if (!record(manifest)) {
    errors.push("manifest.yaml: expected a mapping");
    return;
  }
  checkState(manifest, "manifest.yaml");
  if (!text(manifest.schema_version) && !Number.isFinite(manifest.schema_version)) errors.push("manifest.yaml: missing schema_version");
  checkViews(manifest.view_decisions);
  const handoffs = [];
  for (const { relative, target } of fileList(manifest.canonical_files, "manifest.yaml: canonical_files")) {
    const source = fs.readFileSync(target, "utf8");
    if (/\.ya?ml$/i.test(relative)) {
      const data = parseYaml(source, relative);
      if (/handoff/i.test(path.basename(relative)) || (record(data) && ("handoff_status" in data || "first_slice_id" in data))) {
        if (!record(data)) errors.push(relative + ": expected a handoff mapping");
        else handoffs.push({ relative, data });
        continue;
      }
    }
    // Semantic authority is a review concern. An ID cannot prove itself in a handoff.
    for (const match of source.matchAll(/\b[A-Z][A-Z0-9]*-[A-Za-z0-9_-]+\b/g)) referencedIds.add(match[0]);
  }
  for (const handoff of handoffs) checkHandoff(handoff, manifest);
  const current = handoffs.filter(({ data }) => data.handoff_status !== "stale");
  const ready = current.length === 1 && current[0].data.handoff_status === "ready";
  const approved = manifest.blueprint_status === "approved";
  if (approved && !ready) {
    errors.push("manifest.yaml: approved canonical_files must include exactly one current, ready handoff");
  }
  if (requested && (!approved || !ready || path.normalize(requested) !== path.normalize(current[0].relative))) {
    errors.push("--handoff must name the current ready handoff listed in manifest.yaml");
  }
  return current[0]?.data;
}

const manifest = safeFile("manifest.yaml", "manifest.yaml");
const selected = manifest && validate(parseYaml(fs.readFileSync(manifest, "utf8"), "manifest.yaml"));
if (errors.length) {
  console.error(`Blueprint validation failed (${errors.length}):`);
  for (const item of errors) console.error(`- ${item}`);
  process.exit(1);
}
console.log(`Blueprint validation OK: ${root}`);
if (requested) {
  const { blueprint_version, development_authorization, first_slice_id } = selected;
  console.log(JSON.stringify({ blueprint_version, development_authorization, first_slice_id }));
}
