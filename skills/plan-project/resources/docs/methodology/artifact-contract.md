# Composable blueprint contract

## Principles

Canonical artifacts are Markdown, YAML, and Mermaid. Optional decision aids may use HTML, images or PDF; they support communication, while accepted behavior remains in the canonical source. They are not production deliverables or proof of implementation.

Use one conceptual contract at all depths. Lean projects may merge Markdown sections; standard projects may use separate files; enterprise and subsystem work may add focused packages. Do not maintain three divergent template sets.

## Storage convention

When the blueprint belongs to an implementation repository, place its canonical root at
`<project-root>/docs/blueprint/`. Keep `manifest.yaml`, canonical planning artifacts, and the development
handoff in that directory; subsystem packages may live below it. A standalone blueprint may use its own
directory with the same root layout. Existing projects may retain another location when `manifest.yaml` and
its `canonical_files` make the root unambiguous; do not migrate files only to satisfy this convention.

Link to an existing diagram when it already explains the decision. Embed a new diagram when possible in the Blueprint document that owns the decision. If installed, Archify can generate interactive HTML for exploring nodes or tracing paths. Generate and validate standalone diagrams in a temporary directory outside the project, then copy the final HTML and its editable source beside that document and link to the HTML with a relative path.

Organize content by project risk, purpose, ownership and reading needs. Merge related material when it remains clear; split it for independent review, lifecycle, complexity or a material concern. File and view counts are outcomes, not planning targets.

Keep the source compact by ownership: define a decision in one place, refer to its stable ID elsewhere, and let the handoff point to read-first material instead of reproducing it. Reviews contain findings and disposition changes, not a second summary of the blueprint. Applicability and omission records should be brief unless their rationale affects a decision.

## Minimum blueprint

A blueprint needs these concepts, whether merged or separate:

- `manifest.yaml`: state, sources, artifact decisions, blockers, blueprint approval, development authorization, and version;
- project charter: problem, outcomes, feasibility, constraints, success, and non-goals;
- product truth: actors/scenarios when applicable, capabilities, modules, MVP, and acceptance;
- solution truth: domain ownership when applicable, selected architecture/data views, quality risks, and decisions;
- development handoff: first slice, read-first, confirmed contracts, assumptions, blockers, and user-approval boundary.

## Conditional artifacts

Create only when they resolve a material concern:

- users, scenarios, journeys, or service blueprint;
- capability and module map;
- domain model or DDD context map;
- architecture view set;
- data model set;
- quality/risk register;
- subsystem package;
- MVP slice plan.

Record a merged, deferred or not-applicable disposition only when the omission affects a material decision or future work; keep its reason and any useful revisit trigger.

## Assertion states

For material planning choices use:

- `confirmed`: accepted by the user or inherited from an applicable accepted contract;
- `assumption`: used provisionally with a validation action;
- `deferred`: intentionally postponed with a revisit trigger;
- `out_of_scope`: excluded from this scope.

Cited evidence establishes facts and constraints, not acceptance of a proposed solution. Describe facts with
their sources and verification limits; reserve `confirmed` for accepted choices. Derived retention, retry,
ownership or failure behavior needs acceptance
when it materially changes outcomes, risk or cost. Ordinary detail within accepted boundaries may be resolved directly.

## Stable identity

Assign stable IDs only to concepts referenced across artifacts or revisions. Useful prefixes include actors, scenarios, capabilities, contexts, contracts, entities, quality requirements, risks, decisions, subsystems, and slices. Do not number every paragraph or every diagram node.

Give referenced items one clear definition, with status, rationale, source and ownership where relevant. Use the document’s existing layout. The validator checks that handoff IDs appear in canonical material outside the handoff; review determines whether their meaning and authority are clear. Relationships use IDs rather than mutable labels.

## View decision record

For a material concern whose disposition affects a decision or later work, record:

- concern and stakeholder;
- disposition: `selected`, `merged`, `deferred`, or `not_applicable`;
- selected representation or target artifact;
- rationale and source;
- concrete revisit trigger for deferred or condition-sensitive omissions.

## Minimum manifest schema

This example combines charter, scope and solution for a new project with an empty implementation directory. The user approved the plan only. From a Blueprint checkout, save these three files under `example/` and run the command in the handoff's `validation` field.

`00-project-charter.md`

```markdown
# Weekly habit tracker

SLC-001: One person marks a habit complete and sees the weekly total.
Marking the same day twice counts once. The app stores entries locally
by date and computes the total. No accounts, teams or sync.
```

`manifest.yaml`

```yaml
schema_version: "0.2"
project_name: habit-tracker
blueprint_version: "0.1.0"
blueprint_status: approved # draft | review | approved
development_authorization: not_granted # not_granted | granted
planning_mode: greenfield # greenfield | rebaseline | review
interaction_mode: guided # guided | context_dump | best_guess
current_scope: root
canonical_files:
  - 00-project-charter.md
  - 09-development-handoff.yaml
view_decisions:
  - concern_id: CON-001
    stakeholder: Habit tracker user
    source: 00-project-charter.md
    disposition: merged # selected | merged | deferred | not_applicable
    representation: 00-project-charter.md
    rationale: One local app owns both storage and reporting
    revisit_trigger: Sync or a separate service enters scope
open_blockers: []
```

Prefer block records for readable [view decisions](#view-decision-record). Omit the field or use `[]` when none are material. The manifest owns the schema version and may include additional planning state.

## Handoff

`09-development-handoff.yaml`

```yaml
project_name: habit-tracker
blueprint_version: "0.1.0"
blueprint_status: approved
handoff_status: ready # draft | ready | stale
read_first:
  - 00-project-charter.md
first_slice_id: SLC-001
slice_refs:
  - SLC-001
decision_refs: []
contract_refs: []
confirmed_contracts: []
accepted_assumptions: []
open_blockers: []
decision_candidates: []
validation:
  - node scripts/validate-blueprint.cjs example
recommended_workflow:
  next_system: project-workflow
  action: project-init
development_authorization: not_granted
requires_development_authorization: true
```

Match the current handoff's project, version, approval and authorization to its manifest. Resolve `read_first` paths within the blueprint root. Slice, decision and contract IDs must appear in canonical material. Include the first slice in `slice_refs`.

Use one YAML document per file and unique keys. Quote version strings. Each `validation` item is a nonempty string or a mapping with a nonempty `command`, `evidence` or `path` string. Resolve the IDs in `confirmed_contracts` against the same canonical material as `contract_refs`.

- During draft or review the handoff may be absent or `draft`.
- After user approval, set `blueprint_status: approved` and list exactly one current YAML handoff (`.yaml` or `.yml`) in `canonical_files`. It must be `ready` with explicit empty `open_blockers` lists in both files, at least one validation command or item of evidence, and a `recommended_workflow` block.
- Mark a handoff invalidated by revision `stale`. It may remain alongside the current one with its historical version, for context only.

Record development permission separately, even when granted with content approval. Default to `not_granted` and preserve a grant until the user changes it or its scope becomes invalid. Validate saved files after approval and any authorization change. Validation never starts or authorizes implementation.

When passing a specific file to another session, run the [validator](../../scripts/validate-blueprint.cjs) with `<blueprint-root> --handoff <relative-yaml-path>`. The file must be the current ready handoff listed in the manifest. Report its version, first slice and development permission together. A previous file named by the user can be historical even if its own status still says `ready`.

For `project-workflow`, choose the action from the target baseline and task:

- `project-init`: no baseline or project evidence exists.
- `project-personalize`: the baseline needs repair or adaptation, including partial, custom or occupied destinations without other project evidence. Also use it for an existing project missing a baseline.
- `feature-init`: an applicable working baseline exists and implementation can start or resume within accepted scope; reuse a compatible active record.
- `spec-revise`: an accepted active feature contract must change to incorporate the approved revision.

Inspect target evidence first. Ask one focused question only if missing state changes the route. Keep a maintained, applicable baseline even when customized or accompanied by code or a blueprint. Recommend the next action without invoking it.
