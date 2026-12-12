---
name: review-blueprint
description: "Independently review a blueprint using risk-routed product, evidence, domain-data, architecture, and consistency roles before handoff or after major revision."
---

# review-blueprint

## Use when

Review readiness before handoff, after material module or subsystem revision, or on request. A generator's self-summary cannot replace final review.

## Inputs

Finish planned edits. Freeze the scope, canonical artifacts and `blueprint_version` if present. Include review depth, concerns, risks, sources and blockers. Cite existing IDs or `artifact#section` without inventing IDs for coverage.

## Mechanical prerequisites

Check depth-specific artifacts, assertion and view statuses, unique IDs, references, parent/child links, omission rationale and handoff approval limits. Report failures without filling gaps by assumption.

## Role routing

- [evidence-researcher](../reviewers/evidence-researcher.md): volatile/external facts, repository claims, or conflicting sources.
- [product-challenger](../reviewers/product-challenger.md): value, evidence, MVP, or scope risk.
- [domain-data-reviewer](../reviewers/domain-data-reviewer.md): domain/data complexity, ownership, persistence, or contracts.
- [architecture-reviewer](../reviewers/architecture-reviewer.md): material system/quality risks or disputed architecture boundaries.
- [consistency-auditor](../reviewers/consistency-auditor.md): every final handoff and every major revision.

## Review execution

Give each applicable role the same frozen boundary and only its required evidence. Withhold expected verdicts. Run applicable domain-data and architecture reviews independently. Explain omissions when coverage depends on them.

During multi-role review, progress is status only. Each role returns one terminal report covering its entire scope, citing reviewed IDs or `artifact#section` and all unverified areas. Wait for every required report before aggregating or editing. Ordinary specialist support during planning remains interactive.

If inputs change, suspend aggregation and check dependencies. Rerun affected roles and consistency checks on the new snapshot. Reuse a completed report only after verifying its inputs, assumptions and dependencies still hold. Record reuse and basis. Require fresh review for uncertain impact, missing or failed reports.

## Aggregation

Deduplicate root causes while preserving disagreements. Present severity, evidence, affected decisions and artifacts, options and unverified items. The manager explains conflicts and asks the user to decide tradeoffs.

## Verdicts

- `READY`: no unresolved blocking finding; remaining risk is explicit and actionable.
- `NEEDS_REVISION`: material content or consistency issue can be repaired within the blueprint.
- `BLOCKED`: required evidence, decision authority, or environment is unavailable.

## Outputs

Snapshot boundary, applicability record, execution/fallback record, reviewed scope references, unverified areas, findings, unresolved disagreements, verdict, and next action.

## Invariants

Keep dialogue with the manager. Disclose fallback, cover every required review, aggregate only current findings and never confirm unsupported content.
