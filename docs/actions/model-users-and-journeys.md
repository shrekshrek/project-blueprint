---
name: model-users-and-journeys
description: "Model users and journeys during Blueprint planning or explicit project-level journey planning; not ordinary feature interaction or layout work."
---

# model-users-and-journeys

## Use when

Trace end-to-end value when human or system actors, jobs, scenarios, workflows, touchpoints, failures or operations affect scope. A technical library without user or operator workflows may skip this.

## Inputs

Charter, user evidence, roles, current process, tasks/JTBD, constraints, and relevant existing interfaces.

## Method

1. Identify primary, secondary, operational, administrative, and external-system actors.
2. Write scenario cards with trigger, goal, preconditions, happy path, alternatives/failures, information needs, evidence, and success signal.
3. Trace high-value or high-risk scenarios as journeys. Use the [decision-aid guidance](../methodology/interaction-and-routing.md#decision-aids) when a layout or interaction question is easier to confirm by trying it.
4. Add service-blueprint lanes only when frontstage, backstage, support processes, handoffs, or multiple systems materially shape delivery.
5. Mark unsupported personas or journey steps as assumptions; ask for decisions rather than demographic decoration.
6. Feed terminology and ownership conflicts to `model-domain`; feed module needs to `define-product-scope`.

## Outputs

Link actors and scenarios to selected journeys, applicable service lanes and evidence gaps. Reuse scenario IDs in scope and acceptance.

## Completion

Every proposed user-facing capability can trace to a scenario or explicit enabling constraint; critical failures and operational actors are visible.

## Avoid

Invented personas, one universal happy path, journey maps with no design decision, and a mandatory service blueprint for simple products.
