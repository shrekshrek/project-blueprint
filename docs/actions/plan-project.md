---
name: plan-project
description: "Use when two or more features need one shared decision, such as who owns data or when a version is fixed. Resolve just that decision and stop. Also create, resume, revise or review project blueprints for inception, re-baselining, multi-subsystem planning or development readiness. Ordinary feature work using settled rules stays in Workflow."
---

# plan-project

## Inputs

For inception, rebaselining, review or a shared decision, use the request, time and risk limits,
interaction preferences, existing plans and repository evidence.
Keep feature work under settled rules in Workflow.

## References

Use [decision aids](../methodology/interaction-and-routing.md#decision-aids) when helpful.
Read [artifact rules](../methodology/artifact-contract.md) by section when saving,
[view selection](../methodology/view-selection.md) for representations and
[subsystem and revision rules](../methodology/subsystem-and-revision.md) for the affected scope.

Request [evidence](../reviewers/evidence-researcher.md), [product](../reviewers/product-challenger.md),
[domain/data](../reviewers/domain-data-reviewer.md), [architecture](../reviewers/architecture-reviewer.md)
or [consistency](../reviewers/consistency-auditor.md) support as needed.

## Workflow

Answer each part of the request. Keep a limit on one target local to that target. If the user asks
how people will use a system and what to deliver first, walk through one daily task and a
[first result they can check](plan-delivery.md#method), even when another target needs only a routing answer.

Keep discussion-only requests in chat. When a key choice is open, show it with an example before
writing a full plan. Resolve it first unless the user requests a draft. Label assumptions.

**One shared decision.** Skip full planning for this outcome. Show affected features, the proposed rule and consequences
with an example, table or diagram. Ask about the open choice. Once settled, answer in chat or update
the existing owner if authorized. Apply required revisions, reviews and handoff checks to accepted
blueprints. Stop without creating a new manifest or handoff.

**Project blueprint**

1. Start or resume from existing evidence, [conversation mode](../methodology/interaction-and-routing.md#conversation-ownership) and [planning state](../methodology/interaction-and-routing.md#planning-state).
2. [Explore and converge](../methodology/interaction-and-routing.md#planning-economy). Recommend the [next decision](../methodology/interaction-and-routing.md#next-action-selection) and its [owner](README.md#planning-actions). Read the chosen action before invoking it with bounded inputs.
3. Follow the [interaction loop](../methodology/interaction-and-routing.md#interaction-loop). Explain conflicts, seek decisions on material choices, save facts and accepted decisions at milestones and honor prior answers and grants. Pause, skip, revisit or deepen a subsystem on request.
4. Before saving a small plan, combine the daily example, rules and acceptance checks. Replace repeated
   decision lists and module summaries with references. Keep distinct risks and responsibilities.
   Before handoff, run [risk-based review](review-blueprint.md) and validate structure when available.
5. Present decisions, assumptions, deferrals, blockers, first slice and read-first list once. Check [stop conditions](../methodology/interaction-and-routing.md#stop-conditions) and obtain missing content approval.
6. Save approval and development permission under the [handoff contract](../methodology/artifact-contract.md#handoff). Run the [validator](../../scripts/validate-blueprint.cjs) on the saved approved blueprint with `--handoff` for the delivered file. If it fails or cannot run, report the gap and withhold final readiness.

## Outputs

Return the rule or blocker and any source. Reference blueprint state, applicable actions, artifacts, views,
revisions, review and handoff. Development permission may remain `not_granted`.
Write only authorized plans under the selected root. Leave code and runtime configuration unchanged.
Never confirm unsupported decisions or expand every subsystem automatically.
