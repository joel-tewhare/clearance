# Clearance MVP Press sheet

Work: clearance-mvp-press-sheet
Status: accepted
Related: [DESIGN.md](../../DESIGN.md), [Alternative art direction](../investigations/alternative-art-direction.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [Visual character closeout](../closeouts/clearance-mvp-visual-character.md)
Supersedes: none

This is a bounded art-direction change of the accepted local MVP. The owner accepted Press sheet. Four-pass calibration is used only where it helps: the work is tokens, sheet composition and component treatment. No new data store, route, role or operational behaviour is introduced.

## Objective

Make Clearance look like a printed rights sheet, while keeping the accepted UX hierarchy, structural improvements, environment distinction and operational honesty. Apply the cream canvas, coffee ink, cobalt index and primary action, crop mark, oversized titles and ruled records. Preserve scannable findings, evaluation comparisons, reading measure and word-first status.

## Governing capabilities

Unchanged from the system model: compose a solution, evaluate and release, investigate and hand off.

## Scope

In:

- The accepted visual specification in `DESIGN.md`.
- Shared Press sheet tokens, type, spacing and treatments across employee and developer pages.
- A cream header with a crop mark and named environment stamp.
- A cobalt index beside the employee dossier and the developer specification.
- Ruled records, square controls, identifier voice and word-first status.
- Findings presented in scannable columns where a proposal is under review.
- Narrow-screen stacking of the index and evaluation comparison.

Out:

- Findings 1 to 9 of the fourth independent review.
- Changes to runtime, evaluation, release, confirmation, persistence, authority or the living system model.
- New MVP capabilities, dark mode, a webfont, a component library, or Microsoft product chrome.
- Extra explanatory copy, or any retreat from the accepted UX hierarchy.
- Night pressing, Specimen catalogue, or a return to Case register as the governing identity.

## Preserve

- Recording and composition remain distinct. A lead is not confirmed ownership. Nothing grants permission.
- Simulations, uncertainty, refusal reasons and permission status stay visible.
- Case-first order, saved-work labelling, compatibility summaries, unsaved-edit distinction and optional engineering notes.
- Keyboard use, visible focus, and both original visitor journeys.
- Index, columns, reading measure and word-first status from the later structural work.

## External seams not crossed

No real providers, secrets, Microsoft dependency, or outbound correspondence.

## Pass 1 — UI / structure

Apply the Press sheet tokens and shared treatments. Give the header a crop mark and coffee rule. Make the index a cobalt rail. Present entrance, case, evidence, evaluation and release as ruled sheet records. Keep the index beside the working record.

## Pass 2 — Data / state

No new state. The existing case list remains the source of the employee index. Existing views remain the source of what is shown.

## Pass 3 — Derived behaviour / logic

No change to eligibility, confirmation, evaluation or stored results. Findings and comparison values stay the same; only their presentation changes.

## Pass 4 — Polish / coherence

Title scale, identifier voice, cobalt interactive states, word-first status, responsive index stacking, contrast and focus. No new behaviour.

## Acceptance

- The employee and developer pages share one Press sheet system.
- The canvas is cream, the index is cobalt, and titles carry the poster scale without crowding tables.
- Production and Development remain immediately distinct.
- Permission, uncertainty, evaluation failure, refusal and simulation remain readable.
- Findings and evaluation results remain scannable, with status named in words.
- Engineering notes are optional, understated and labelled by subject.
- Both original journeys remain completable on the built application, including a narrow screen.
- Contrast and visible interaction states remain usable.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` and `npm run build`.
- Browser proof of both original visitor journeys on the built app, including a 390px layout, contrast of the main text pairs, and visible focus or selected states.
- Existing uncertainty and confirmation tests continue to pass.

## Stop / return

Stop if the work would change operational architecture, reopen accepted residual findings, hide required honesty labels, add a dark theme, introduce a new dependency, or restore conventional card layouts as the default. Return further consequential visual choices to the owner.
