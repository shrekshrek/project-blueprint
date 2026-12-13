# Interaction and adaptive routing

## Conversation ownership

`plan-project` explains specialist recommendations, reconciles disagreements and asks the user for decisions.

The manager accepts three entry styles:

- `guided`: lead the user through the next highest-value decision;
- `context-dump`: ingest substantial context, summarize it, and ask only for material gaps;
- `best-guess`: propose a labeled draft with assumptions and request correction.

Persist these as `guided`, `context_dump`, and `best_guess` in machine-readable state.

## Planning state

Track at least the following, referencing existing decisions.

- project mode: `greenfield`, `rebaseline`, or `review`;
- current scope and optional parent scope;
- confirmed decisions, assumptions, deferred decisions, exclusions, and conflicts;
- completed and applicable actions;
- open blockers and validation actions;
- artifact and view decisions;
- latest recommendation and paused/resume point;
- blueprint approval, development authorization, and handoff status.

Apply the [storage convention](artifact-contract.md#storage-convention) before creating files and revisit their organization after review.

## Planning economy

For a simple project, start with one everyday task, the rules it depends on, what can go wrong and
how to check the first useful result. Leave optional features and implementation choices out of the MVP
unless required or agreed. Expand [material concerns](#next-action-selection) where risk or complexity warrants it.

1. **Explore** users, domain, data and architecture as applicable. Surface conflicts. Use specialists and
   external evidence for consequential gaps or volatile facts. Compare alternatives only when outcomes differ.
2. **Converge** on boundaries, owners, authoritative data, quality risks, views, slices and handoff.
   Review scope after exploration and at convergence. Reopen discovery for missing material evidence.

Recommend the clearest feasible approach considering correctness, delivery and verification cost,
compatibility and maintenance. A broader redesign may be simpler than local patches.

## Next-action selection

Do not force the nine actions into a fixed sequence. Rank unresolved decisions using:

- impact on value, safety, cost, or rework;
- uncertainty and evidence conflict;
- irreversibility of data, contract, or organizational choices;
- cross-module or cross-subsystem reach;
- whether the decision blocks the next safe implementation choice.

Recommend one decision cluster and explain why it comes next. Group related questions when that improves evidence or reduces rework. Keep other decisions as brief context. The user may accept, redirect, defer, skip, revisit or finish early.

## Interaction loop

Propose a draft in conversation before asking for missing input. Distinguish facts, accepted choices and proposals. Continue authorized planning after resolving consequential choices. Save the exact resume point on pause.

## Decision aids

Choose the cheapest representation that helps the user decide a material question: prose/tables for rules and trade-offs, diagrams for relationships or flows, lightweight HTML for layout and interaction, and static visual studies for aesthetic direction. A UI topic alone does not require a prototype.

`plan-project` owns this choice and user confirmation; the relevant specialist may create the aid using available design/browser tools or skills. No particular tool or renderer is required. Reuse existing interface conventions and show only the flow and states needed for the decision, using synthetic data. Identify the decision, mocked behavior and unverified constraints; a clickable prototype does not prove backend, permission or production readiness.

Keep aids separate from application code. Capture accepted behavior, exclusions and unresolved choices in the owning canonical artifact and reference the aid when useful; prototype approval is not blanket approval of incidental details. Hand these decisions to implementation. Ordinary layout repairs stay with the implementation workflow; changes to outcomes, journeys, permissions or system ownership return to the affected planning decision. Do not maintain a second application or impose a prototype approval stage on every feature.

## Stop conditions

Converge once the next development decision is safe and remaining unknowns are immaterial or recorded as assumptions with validation actions or deferred items with revisit triggers. Final handoff requires:

- coherent first outcome and non-goals;
- no hidden high-impact blocker;
- explicit owners for core rules and authoritative data;
- sufficient architecture/data views for selected concerns;
- actionable validation for remaining assumptions;
- a first vertical slice and read-first list;
- explicit content approval under the [handoff contract](artifact-contract.md#handoff).
