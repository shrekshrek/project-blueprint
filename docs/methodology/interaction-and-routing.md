# Interaction and adaptive routing

## Conversation ownership

`plan-project` is the conversation manager. Specialist actions and support roles produce bounded results; the manager explains recommendations, reconciles disagreements, and asks the user for decisions.

The manager accepts three entry styles:

- `guided`: lead the user through the next highest-value decision;
- `context-dump`: ingest substantial context, summarize it, and ask only for material gaps;
- `best-guess`: propose a labeled draft with assumptions and request correction.

Persist these as `guided`, `context_dump`, and `best_guess` in machine-readable state.

## Planning state

Track at least:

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

Spend effort where it reduces uncertainty or establishes a boundary. A complex project may need broad coverage.

1. **Explore** — cover the applicable concerns, gather material or volatile evidence, surface conflicts, model
   users/domain/data/architecture concerns, and compare alternatives when they can change the direction.
2. **Converge** — confirm boundaries, owners, authoritative data, quality risks, selected views, delivery slices
   and handoff. Merge, defer or omit work that can no longer change a decision.

Expand material concerns according to [next-action selection](#next-action-selection). Skip speculative framework or future-feature detail. Dispatch specialists and gather external evidence when findings can materially change the model. Review the selected scope after exploration and at convergence, returning to discovery if material evidence is missing.

Choose approaches by correctness, clarity, feasibility, delivery and verification cost, compatibility and maintenance. A broader redesign may be simpler overall than local patches. Investigate missing facts first; recommend an approach, and discuss alternatives when their consequences materially differ.

## Next-action selection

Do not force the nine actions into a fixed sequence. Rank unresolved decisions using:

- impact on value, safety, cost, or rework;
- uncertainty and evidence conflict;
- irreversibility of data, contract, or organizational choices;
- cross-module or cross-subsystem reach;
- whether the decision blocks the next safe implementation choice.

Recommend one decision cluster and explain why it comes next. Group related questions when that improves evidence or reduces rework. Keep other decisions as brief context. The user may accept, redirect, defer, skip, revisit or finish early.

## Interaction loop

Follow the [plan-project workflow](../actions/plan-project.md#workflow). Within the selected action, propose a professional draft before asking for missing input; distinguish facts, accepted choices and proposals when explaining material changes. Continue authorized planning after resolving consequential choices, and record the exact resume point when the user pauses.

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
