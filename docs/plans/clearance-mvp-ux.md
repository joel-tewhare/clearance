# Clearance MVP UX presentation

Work: clearance-mvp-ux
Status: accepted
Related: [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [UX investigation](../investigations/ux-information-hierarchy.md), [MVP plan](clearance-mvp.md), [Acceptance record](../closeouts/clearance-mvp-acceptance.md)
Supersedes: none

This is a bounded presentation improvement of the accepted local MVP. It is not a new product. Four-pass calibration is used only where it helps: the work is interface structure, display mapping and polish. No new data store, route, role or operational behaviour is introduced.

## Objective

Make the employee and solution-developer journeys read as ordinary operational work, while keeping supporting evidence inspectable and offering a lightweight, optional place for a portfolio reviewer to see engineering concepts.

## Governing capabilities

Unchanged from the system model: compose a solution, evaluate and release, investigate and hand off.

## Scope

In:

- Three information layers on the existing pages: operational information, supporting evidence, and optional engineering insights.
- Case hierarchy that puts permission status, saved work and pending actions ahead of the latest agent experiment.
- Each rights finding presented clearly once, with sources still reachable.
- Confirmed work labelled as saved work.
- Role-oriented language on the operational path. Version labels such as `v1` remain. Internal identifiers, fingerprints, connection IDs, revision numbers and implementation terms move into optional engineering notes.
- Supported enquiry instructions without a demonstration-tour invitation.
- Compatibility summarised when it passes, with detail inspectable. Failures stay visible. Evaluation comparisons, deployment refusals and the compatibility-versus-suitability distinction stay clear.
- A clear distinction between unsaved configuration edits and the saved definition and its evaluation.
- Employee response checks, developer inference inputs and supporting evidence remain available without dominating the primary workflow.
- One consistent optional engineering-notes disclosure, including short Microsoft capability mappings and architectural concepts. No separate reviewer application or workflow.

Out:

- Findings 1 to 9 of the fourth independent review.
- Changes to runtime, evaluation, release, confirmation, persistence, authority or the living system model.
- New MVP capabilities, a reviewer mode, a new route, or a second application.
- Hiding simulation labels, uncertainty, refusal reasons, permission status, or the lead-versus-holder distinction.

## Preserve

- Recording and composition remain distinct. A lead is not confirmed ownership. Nothing grants permission.
- The employee sees everything a confirmation will save.
- Simulations stay labelled next to the relevant evidence, and in the footer.
- Failed examples open. Blocked deployments explain that installed agents are unchanged.
- Keyboard use, visible focus, and narrow layouts remain usable.
- Server-generated records, check details and stored identifiers stay as they are. Presentation may restate them for the operational path and keep the original text in engineering notes.

## External seams not crossed

No real providers, secrets, Microsoft dependency, or outbound correspondence. Microsoft references remain inspiration only.

## Pass 1 — UI / structure

Reorder the case so status, saved work and a pending confirmation come before the latest experiment. Present findings once. Keep evidence, response checks and saved-work detail behind disclosures or source links. Summarise passed compatibility checks. Add a consistent optional engineering-notes disclosure on the pages that currently expose identifiers or portfolio concepts.

## Pass 2 — Data / state

No new state. Existing case, workbench, evaluation and release views remain the source of what is shown.

## Pass 3 — Derived behaviour / logic

Map operational display labels from existing values: version wording, proposal versus saved work, comparison tokens, and check details that currently show implementation identifiers. Unsaved edits remain visually distinct from the saved draft and its evaluation. No change to eligibility, confirmation or stored results.

## Pass 4 — Polish / coherence

Role language, supported-enquiry help, engineering-note wording, narrow layout, and accessibility of disclosures and source links. No new behaviour.

## Acceptance

- An employee can investigate *Midnight Avenue*, see recording and composition once, inspect sources, save a research task, and reopen the case to saved work and still-ungranted permission without the latest experiment outranking that work.
- A later incomplete enquiry remains available and honest, without becoming the primary case content.
- Confirmed work is labelled as saved, not as a proposal.
- A developer can compose, see a compatibility summary, evaluate, distinguish unsaved edits from saved results, publish, rehearse a blocked deployment and deploy.
- Operational pages use role language. Identifiers, fingerprints and Microsoft mappings are available in optional engineering notes.
- Both original journeys remain completable on the built application, including a narrow screen.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` and `npm run build`.
- Browser proof of both original visitor journeys on the built app, including a narrow viewport.
- Existing uncertainty and confirmation tests continue to pass.

## Stop / return

Stop if the work would change operational architecture, reopen accepted residual findings, hide required honesty labels, or need a new reviewer application. Return further consequential presentation choices to the owner.
