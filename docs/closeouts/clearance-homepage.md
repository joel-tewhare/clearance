# Closeout: Clearance homepage acceptance

Work: clearance-homepage
Status: complete
Related: [DESIGN.md](../../DESIGN.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [Press sheet closeout](clearance-mvp-press-sheet.md), [Design fundamentals investigation](../investigations/design-fundamentals.md)
Supersedes: none

## Shipped

The homepage is now the entrance to Clearance. The company name is the page heading. The accepted introduction and the two available experiences are the primary content.

- Build an Agent and Use an Agent are equal choices. Each description names the persona. The actions are `Open workbench` and `Open case files`.
- The homepage navbar, rights-research label, sample-clearance headline, engineering notes and reset control are gone.
- The accepted simulation disclosure sits at the foot of the entrance.
- Operational pages keep the Press sheet header, role and environment, engineering notes, and the confirmed reset control.
- `DESIGN.md` records the entrance exception to the operational header.

No dependencies changed.

## Not touched

`.agentic-v2/`, the living system model, runtime, evaluation, release, confirmation, persistence, authority, earlier reviews, investigations and closeouts, README journey names, and findings 1 to 9 of the fourth independent review.

## Invariants

Preserved. Both visitor journeys remain. Role and environment behaviour is unchanged. Simulations stay labelled. Reset still needs confirmation and still belongs to the visitor, not a persona. Engineering notes remain on the case, investigation, draft, example and release.

## Deviations

None from the accepted homepage content and hierarchy. README still uses the earlier entrance names `Experience an agent` and `Build an agent`.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (178 tests) and `npm run build` passed.
- Browser proof ran against the development app:
  - The homepage showed the accepted heading, introduction, two equal choices and simulation disclosure, with no navbar, engineering notes or reset control, at 1440×900 and 390×844. The narrow layout stacked the two choices with no page-level horizontal overflow. Focus on `Open workbench` showed a 2px ink outline.
  - `Open workbench` entered Priya Raman’s Development workbench. Returning to the entrance and choosing `Open case files` entered Tomás Reid’s Production cases, including *Midnight Avenue*.
  - From the case, `Reset demonstration` opened the existing confirmation. `Keep my work` left the case in place. `Reset everything` restored the homepage.

## Remaining limitations

This is presentation only. The accepted residual engineering limitations of the local MVP remain as recorded. Reset is reached from an operational page, including a role-gated page opened without an active role.

## Architecture

The living system model remains accurate. This work did not change operational architecture.
