#!/usr/bin/env node
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const actions = [
  "define-product-scope",
  "design-architecture",
  "frame-project",
  "model-data",
  "model-domain",
  "model-users-and-journeys",
  "plan-delivery",
  "plan-project",
  "review-blueprint"
];
const resourceOwner = "plan-project";
const resources = [
  "docs/actions",
  "docs/reviewers",
  "docs/methodology",
  "scripts/validate-blueprint.cjs"
];

function localReferences(file, content) {
  return Array.from(content.matchAll(/\]\(([^)]+)\)/g), match => match[1])
    .filter(target => !/^(?:[a-z]+:|#|\/)/i.test(target))
    .map(target => path.posix.join(path.posix.dirname(file), target));
}

function renderAction(name, version) {
  const file = `docs/actions/${name}.md`;
  const source = fs.readFileSync(path.join(root, file), "utf8");
  const metadata = source.match(/^---\nname: ([\w-]+)\ndescription: ("[^\n]+")\n---\n/);
  if (!metadata || metadata[1] !== name) throw new Error("Invalid skill metadata: " + file);

  const resourcePath = path.posix.relative(name, resourceOwner + "/resources");
  const shared = "docs/actions/README.md#shared-conventions";
  const refs = new Set(localReferences(file, source));
  if ([...refs].some(ref => ref.startsWith("docs/reviewers/"))) refs.add("docs/reviewers/README.md");
  refs.add("docs/methodology/");
  refs.delete(file);
  refs.delete(shared);
  const lines = [
    "---", "name: " + name, "description: " + metadata[2], "metadata:", `  version: "${version}"`, "---",
    "", "# " + name, "",
    `Match the user's language and preserve file language. Read and follow [the full action](${resourcePath}/${file}) and the [shared conventions section](${resourcePath}/${shared}).`,
    "", "References as needed by the action or reviewer", "",
  ];
  for (const ref of refs) lines.push(`- [${path.posix.basename(ref)}](${resourcePath}/${ref})`);
  return { entry: lines.join("\n") + "\n", body: source.slice(metadata[0].length).trimStart() };
}

function build(output) {
  fs.mkdirSync(output, { recursive: true });
  if (fs.readdirSync(output).length) throw new Error("Output directory must be empty");
  const actionDir = path.join(root, "docs/actions");
  const declared = fs.readdirSync(actionDir).filter(file => file.endsWith(".md") &&
    fs.readFileSync(path.join(actionDir, file), "utf8").startsWith("---\n")).sort();
  if (declared.join() !== actions.map(name => name + ".md").join()) {
    throw new Error("Action metadata differs from the public skill set");
  }
  const version = fs.readFileSync(path.join(root, "VERSION"), "utf8").trim();
  if (!/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)) throw new Error("Invalid VERSION");

  // Discover documentation from Git. Copy the parser and its license as an explicit pair.
  const files = execFileSync("git", ["ls-files", "-z", "--", ...resources], { cwd: root, encoding: "utf8" })
    .split("\0").filter(Boolean);
  files.push("scripts/vendor/js-yaml.cjs", "scripts/vendor/js-yaml.LICENSE");
  for (const resource of resources) {
    if (!files.some(file => file === resource || file.startsWith(resource + "/"))) {
      throw new Error("Missing runtime asset: " + resource);
    }
  }
  const ownerDir = path.join(output, "skills", resourceOwner);
  const resourceDir = path.join(ownerDir, "resources");
  fs.mkdirSync(ownerDir, { recursive: true });
  fs.copyFileSync(path.join(root, "LICENSE"), path.join(ownerDir, "LICENSE"));
  const entries = new Map();
  for (const file of files) {
    const target = path.join(resourceDir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const action = actions.find(name => file === `docs/actions/${name}.md`);
    if (action) {
      const { entry, body } = renderAction(action, version);
      entries.set(action, entry);
      fs.writeFileSync(target, body);
    } else {
      fs.copyFileSync(path.join(root, file), target);
    }
  }
  for (const name of actions) {
    const skill = path.join(output, "skills", name);
    const entry = entries.get(name);
    if (!entry) throw new Error("Missing tracked action: " + name);
    fs.mkdirSync(skill, { recursive: true });
    fs.writeFileSync(path.join(skill, "SKILL.md"), entry);
    for (const link of entry.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
      if (!fs.existsSync(path.join(skill, link[1]))) throw new Error(name + ": missing " + link[1]);
    }
  }
  const validator = path.join(resourceDir, "scripts/validate-blueprint.cjs");
  execFileSync(process.execPath, [validator, path.join(root, "tests/fixtures/valid-minimal")], { stdio: "inherit" });
  execFileSync(process.execPath, [path.join(root, "scripts/check-handoff.cjs"), validator], { stdio: "inherit" });
  execFileSync(process.execPath, [path.join(root, "scripts/check-skill-contracts.cjs"), path.join(output, "skills")], { stdio: "inherit" });
  console.log("Built " + actions.length + " skills with shared resources, version " + version);
}

const args = process.argv.slice(2);
if (args.length === 2 && args[0] === "--out") {
  build(path.resolve(args[1]));
} else if (args.length === 1 && args[0] === "--check") {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "skills-check-"));
  try {
    build(temp);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
} else {
  throw new Error("Usage: node scripts/build-skills.cjs --check | --out <empty-directory>");
}
