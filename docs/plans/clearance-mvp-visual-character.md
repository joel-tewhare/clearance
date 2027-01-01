# Clearance MVP visual character

Work: clearance-mvp-visual-character
Status: accepted
Related: [DESIGN.md](../../DESIGN.md), [Visual character investigation](../investigations/visual-character.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [Visual closeout](../closeouts/clearance-mvp-visual.md)
Supersedes: none

This is a bounded visual identity change of the accepted local MVP. The owner accepted Case register. Four-pass calibration is used only where it helps: the work is tokens, register layout and component treatment. No new data store, route, role or operational behaviour is introduced.

## Objective

Make Clearance look like a rights office and specification register, while keeping the accepted UX hierarchy, environment distinction and operational honesty. Preserve the restrained palette, monospace identifiers, ruled records, square controls and absence of conventional cards. Refine desktop workspace composition, type hierarchy, interactive affordances and semantic status presentation.

## Governing capabilities

Unchanged from the system model: compose a solution, evaluate and release, investigate and hand off.

## Scope

In:

- The accepted visual specification in `DESIGN.md`.
- Shared tokens, type, spacing and register treatments across employee and developer pages.
- A thin company header with a named environment stamp.
- Employee case index and dossier; workbench index and specification.
- Ruled records, square controls, identifier voice and word-first status.
- Narrow-screen stacking of the register index and evaluation comparison.

Out:

- Findings 1 to 9 of the fourth independent review.
- Changes to runtime, evaluation, release, confirmation, persistence, authority or the living system model.
- New MVP capabilities, dark mode, a webfont, a component library, or Microsoft product chrome.
- Extra explanatory copy, or any retreat from the accepted UX hierarchy.
- A return to Operational studio cards, coloured card edges or a generic dashboard stack.

## Preserve

- Recording and composition remain distinct. A lead is not confirmed ownership. Nothing grants permission.
- Simulations, uncertainty, refusal reasons and permission status stay visible.
- Case-first order, saved-work labelling, compatibility summaries, unsaved-edit distinction and optional engineering notes.
- Keyboard use, visible focus, and both original visitor journeys.

## External seams not crossed

No real providers, secrets, Microsoft dependency, or outbound correspondence.

## Pass 1 — UI / structure

Apply the Case register tokens and shared treatments. Replace the coloured header band with a thin company line and environment stamp. Give the employee case and developer workbench a register index beside the working record. Present entrance, case, evidence, evaluation and release as ruled records rather than cards.

## Pass 2 — Data / state

No new state. The existing case list remains the source of the employee index. Existing views remain the source of what is shown.

## Pass 3 — Derived behaviour / logic

No change to eligibility, confirmation, evaluation or stored results. Comparison values stay the same; only their presentation changes.

## Pass 4 — Polish / coherence

Type hierarchy, identifier voice, square interactive states, word-first status, responsive index stacking, contrast and focus. No new behaviour.

## Acceptance

- The employee and developer pages share one Case register system.
- Records are ruled, identifiers are monospace, and controls are square.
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

Stop if the work would change operational architecture, reopen accepted residual findings, hide required honesty labels, add a dark theme, introduce a new dependency, or restore conventional card layouts as the default. Return further consequential visual choices to the owner.
