---
name: design-architecture
description: "Design system boundaries and architecture views during Blueprint planning or explicit project-level architecture planning; not ordinary feature design or internal refactoring."
---

# design-architecture

## Use when

Evaluate system boundaries, primary responsibilities and runtime behavior against quality constraints. Go deeper for integrations, security, availability, scale, multiple runtimes or high-risk internals.

## Inputs

Confirmed scenarios, scope/modules, domain ownership, quality goals, constraints, external systems, data needs, existing architecture, and concern register.

## Method

1. Identify the stakeholder, quality goal, blocked decision, risk and source for each material concern. Reuse existing view decisions as the register when sufficient.
2. Read [view selection](../methodology/view-selection.md) and apply its [minimum evaluation](../methodology/view-selection.md#minimum-evaluation). Add views from the [conditional catalog](../methodology/view-selection.md#conditional-catalog) only for listed concerns.
3. Define responsibilities, owners, interfaces, trust boundaries, failure behavior, observability and rationale in text before or beside diagrams.
4. Compare structures against existing systems, deployment, scale, resilience, data, security and team constraints. Choose by total delivery and maintenance cost.
5. For multiple subsystems, follow [subsystem planning](../methodology/subsystem-and-revision.md) to establish global contracts before selected deep dives.
6. Invoke [architecture-reviewer](../reviewers/architecture-reviewer.md) for material system/quality risks or disputed architecture boundaries.
7. Record consequential omissions in the [view decision record](../methodology/artifact-contract.md#view-decision-record).

## Outputs

Link concerns to selected views, responsibilities, principles, integration contracts, quality tradeoffs and decision candidates. Keep each disposition in one place.

## Completion

Selected views answer the material decisions and support MVP journeys and quality risks without speculative infrastructure.

## Avoid

Fixed diagram quotas, technology selection without constraints, component detail for every module, default microservices, and diagrams without textual semantics.
