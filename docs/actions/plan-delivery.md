---
name: plan-delivery
description: "Turn a confirmed blueprint into vertical learning slices and an AI-ready development handoff without starting implementation."
---

# plan-delivery

## Use when

Plan implementation from confirmed blueprint decisions. You may skip this for review alone.

## Inputs

Confirmed charter and scope, scenarios, domain/data ownership, selected architecture views, quality risks, assumptions, blockers, dependencies, and revision state.

## Method

1. Rank delivery risks and unknowns by impact and uncertainty.
2. Define vertical slices that produce observable user or operational outcomes.
   For cross-system data, trace a source record through initial setup and routine maintenance to the visible
   result. Identify who resolves ambiguous matches or conflicting manual edits. Include a downstream check
   for updates and revocation when applicable.
3. Link each slice to scenarios, capabilities, contexts, data, contracts, quality risks, dependencies, acceptance evidence, and learning goals.
4. Choose the first slice for maximum useful learning with acceptable risk, not merely easiest technical setup.
5. Identify decisions that may need ADRs during implementation; do not create them preemptively.
6. Keep unresolved blockers visible with validation actions and owners.
7. Apply the [handoff contract](../methodology/artifact-contract.md#handoff) to assemble references, confirmed contracts and accepted assumptions, record approval and permission, and recommend the next action without invoking it.

## Outputs

Ordered slices with first-slice rationale, dependencies, learning goals, validation and decision candidates. Point the handoff to the plan and keep required fields self-contained.

## Completion

A fresh implementation agent can identify what to read, what to build first, how to verify it, what remains uncertain, and what it must not silently change.

## Avoid

Horizontal layer plans, “set up everything” as the first slice, hiding blockers in prose, and treating handoff generation as authorization to code.
