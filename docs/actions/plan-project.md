---
name: plan-project
description: "Use when two or more features need one shared decision, such as who owns data or when a version is fixed. Resolve just that decision and stop. Also create, resume, revise or review project blueprints for inception, re-baselining, multi-subsystem planning or development readiness. Ordinary feature work using settled rules stays in Workflow."
---

# plan-project

## Use when

Start from an idea, rebaseline after scope or schema churn, resume a blueprint, assess readiness or resolve a rule shared across features. Keep ordinary feature work under settled rules in Workflow.

## Inputs

Use the user's scope, context, interaction preferences, time and risk constraints, existing blueprint and repository evidence.

## Required references

Start or resume with [interaction and routing](../methodology/interaction-and-routing.md). For records use [artifact rules](../methodology/artifact-contract.md), for representations [view selection](../methodology/view-selection.md), for subsystems or confirmed changes [subsystem planning and revision](../methodology/subsystem-and-revision.md).

Request [evidence research](../reviewers/evidence-researcher.md), [product challenge](../reviewers/product-challenger.md), [domain and data](../reviewers/domain-data-reviewer.md), [architecture](../reviewers/architecture-reviewer.md) or [consistency](../reviewers/consistency-auditor.md) support as needed.

## Workflow

Track each requested outcome and its limits separately. If asked both, cover routing for one target and a [first delivery slice](plan-delivery.md#method) for another. Keep discussion-only results in conversation.

**One shared decision.** Show affected features, proposed rule and consequences with an example, table or [helpful diagram](../methodology/view-selection.md#conditional-catalog). Ask about the open choice. Once settled, update the existing owner if authorized or answer in conversation. Apply required revisions, reviews and handoff checks to accepted blueprints. Stop without creating a new manifest or handoff.

**Project blueprint**

1. Establish project mode and [planning state](../methodology/interaction-and-routing.md#planning-state) from existing answers and evidence.
2. [Explore and converge](../methodology/interaction-and-routing.md#planning-economy). Explain the [next decision](../methodology/interaction-and-routing.md#next-action-selection) and recommend its [owning action](README.md#planning-actions). Read the selected contract before invoking it with bounded inputs.
3. Explain conflicts and seek decisions on material choices. Save facts and accepted decisions at useful milestones. Honor prior answers and grants. Pause, skip, revisit or deepen a subsystem on request.
4. Before handoff, run [risk-based review](review-blueprint.md). Validate structure when available.
5. Remove repetition. Present decisions, assumptions, deferrals, blockers, first slice and read-first list. Check [stop conditions](../methodology/interaction-and-routing.md#stop-conditions) and obtain missing content approval.
6. Save approval and development permission under the [handoff contract](../methodology/artifact-contract.md#handoff). Run the [validator](../../scripts/validate-blueprint.cjs) on the saved approved blueprint with `--handoff` for the delivered file. If it fails or cannot run, report the gap and withhold final readiness.

## Outputs

Return the bounded rule or blocker with its source when available. For a blueprint, return updated state, action applicability, artifact and view decisions, applicable revision history, review result and handoff.

## Completion

A full handoff requires approval and validation. Development permission may remain `not_granted`.

## Invariants

Never confirm unsupported decisions or automatically expand every subsystem. Write only authorized blueprint documents under the selected root. Leave application code and runtime configuration unchanged.
