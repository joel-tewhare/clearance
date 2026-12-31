# Clearance MVP visual design

Work: clearance-mvp-visual
Status: accepted
Related: [DESIGN.md](../../DESIGN.md), [Visual investigation](../investigations/visual-design.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [UX closeout](../closeouts/clearance-mvp-ux.md)
Supersedes: none

This is a bounded visual improvement of the accepted local MVP. The owner accepted Operational studio. Four-pass calibration is used only where it helps: the work is tokens, layout chrome and component treatment. No new data store, route, role or operational behaviour is introduced.

## Objective

Make Clearance look like deliberately designed, modern enterprise software, while keeping the accepted UX hierarchy, environment distinction and operational honesty.

## Governing capabilities

Unchanged from the system model: compose a solution, evaluate and release, investigate and hand off.

## Scope

In:

- The accepted visual specification in `DESIGN.md`.
- Shared tokens, type, spacing and component treatments across employee and developer pages.
- Header, navigation, panels, buttons, fields, choices, tags, disclosures and engineering notes.
- Alignment of the workbench request with the other workbench sections.
- Narrow-screen header and evaluation comparison presentation.
- Visible hover, focus, selected and disabled states.

Out:

- Findings 1 to 9 of the fourth independent review.
- Changes to runtime, evaluation, release, confirmation, persistence, authority or the living system model.
- New MVP capabilities, dark mode, a webfont, a component library, or Microsoft product chrome.
- Extra explanatory copy, or any retreat from the accepted UX hierarchy.

## Preserve

- Recording and composition remain distinct. A lead is not confirmed ownership. Nothing grants permission.
- Simulations, uncertainty, refusal reasons and permission status stay visible.
- Case-first order, saved-work labelling, compatibility summaries, unsaved-edit distinction and optional engineering notes.
- Keyboard use, visible focus, and both original visitor journeys.

## External seams not crossed

No real providers, secrets, Microsoft dependency, or outbound correspondence.

## Pass 1 — UI / structure

Apply the accepted tokens and shared component treatments. Refine the header and navigation. Align workbench sections. Give engineering notes an inset surface and subject labels. Keep the existing page structure and information order.

## Pass 2 — Data / state

No new state. Existing views remain the source of what is shown.

## Pass 3 — Derived behaviour / logic

No change to eligibility, confirmation, evaluation or stored results. Comparison values stay the same; only their narrow-screen presentation changes.

## Pass 4 — Polish / coherence

Responsive comparison layout, interaction states, contrast, and consistency of links, choices and disclosures. No new behaviour.

## Acceptance

- The employee and developer pages share one light, precise visual system.
- Production and Development remain immediately distinct.
- Permission, uncertainty, evaluation failure, refusal and simulation remain readable.
- Engineering notes are optional, understated and labelled by subject.
- Both original journeys remain completable on the built application, including a narrow screen.
- Contrast and visible interaction states remain usable.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` and `npm run build`.
- Browser proof of both original visitor journeys on the built app, including a 390px layout, contrast of the main text pairs, and visible focus or selected states.
- Existing uncertainty and confirmation tests continue to pass.

## Stop / return

Stop if the work would change operational architecture, reopen accepted residual findings, hide required honesty labels, add a dark theme, or introduce a new dependency. Return further consequential visual choices to the owner.
