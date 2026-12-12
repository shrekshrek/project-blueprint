# Blueprint actions

Each planning action owns one decision and supplies its skill's metadata and references.

## Planning actions

| Action | Decision boundary |
|---|---|
| [`plan-project`](plan-project.md) | Route and resume the whole planning conversation |
| [`frame-project`](frame-project.md) | Establish value, feasibility, constraints, and decision context |
| [`model-users-and-journeys`](model-users-and-journeys.md) | Model actors, jobs, scenarios, journeys, and operational touchpoints |
| [`define-product-scope`](define-product-scope.md) | Define capabilities, modules, MVP, success, and non-goals |
| [`model-domain`](model-domain.md) | Clarify language, rules, ownership, subdomains, and bounded contexts |
| [`design-architecture`](design-architecture.md) | Select structural and runtime views that resolve material concerns |
| [`model-data`](model-data.md) | Select and define data models, ownership, lifecycle, and controls |
| [`plan-delivery`](plan-delivery.md) | Convert confirmed decisions into vertical slices and a development handoff |
| [`review-blueprint`](review-blueprint.md) | Run independent, risk-routed review and aggregate findings |

## Shared conventions

- `plan-project` manages conversation, state transitions, conflicts and final approval. Directly invoked actions update only their scope and recommend the next action.
- Use specialists during Blueprint planning or explicitly requested project planning. Ordinary feature design, schema changes and refactoring under settled rules stay in the implementation workflow.
- Ask only material, unanswered questions, usually one at a time. Follow [planning economy](../methodology/interaction-and-routing.md#planning-economy). Record omissions when reasons or revisit triggers affect decisions, risks or handoff.
- Read only needed references, including child headings for linked sections. Reuse unchanged context. Use repository or web tools only for current evidence needs. Give reviewers their [support contract](../reviewers/README.md), role and scoped evidence.
- Track [assertion states](../methodology/artifact-contract.md#assertion-states) for choices. Cite facts and verification limits separately. Follow [storage rules](../methodology/artifact-contract.md#storage-convention). For changes to confirmed content, apply the [revision protocol](../methodology/subsystem-and-revision.md#revision-protocol), including impact closure for major subsystem revisions.
- Keep Markdown, YAML and Mermaid readable. Cite changed paths. [Validate](../../scripts/validate-blueprint.cjs) the saved blueprint directory. Discussions and standalone decisions without a blueprint need neither manifest nor validation.
- Stop at the requested result. Development or another workflow requires explicit authorization separate from content approval. Honor existing valid grants.
