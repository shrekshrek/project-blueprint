---
name: model-data
description: "Model data ownership, representations and lifecycle during Blueprint planning or explicit project-level data planning; not ordinary feature schema changes."
---

# model-data

## Use when

Match representations to information shape and risk when the system persists, exchanges, governs, migrates, retrieves or derives material information. A stateless utility exchanging no state may skip this.

## Inputs

Scenarios, domain concepts and owners, system responsibilities, data uses, lifecycle, integrations, quality/compliance concerns, current schemas, and migration constraints.

## Method

1. Define business information concepts and meanings before storage structures.
2. Record authoritative owner, producers/consumers, identifiers, lifecycle, classification, retention, deletion, and migration concerns.
3. Apply [view selection](../methodology/view-selection.md) and choose models for the information shape from the [conditional catalog](../methodology/view-selection.md#conditional-catalog).
4. Detail physical schemas where existing systems, migrations, cross-slice contracts or implementation readiness require them. Distinguish observed schemas, accepted constraints and provisional choices. Provisional means the design is unresolved, not that the table or its data is temporary.
5. Invoke [domain-data-reviewer](../reviewers/domain-data-reviewer.md) for important persistence, semantic complexity, sensitive data, or cross-system contracts.
6. Reconcile ownership changes with domain, architecture, and subsystem contracts.

## Outputs

Selected data model set, definitions, ownership/lifecycle controls, contracts, classification/retention, migration concerns, and physical schemas at the depth needed for the decision, with unresolved choices identified.

## Completion

Every material data concept has meaning, owner, lifecycle, and traceability; selected models answer real development or governance decisions.

## Avoid

ER as the universal model, tables before concepts, framework-generated entities without need, and unverified schema choices presented as accepted decisions.
