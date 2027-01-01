# Closeout: Clearance workbench visual refinement

Work: clearance-workbench-visual
Status: complete
Related: [Workbench experience closeout](clearance-workbench-experience.md), [DESIGN.md](../../DESIGN.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md)
Supersedes: none

## Shipped

The workbench now follows the accepted visual direction of the supplied examples, while keeping Press sheet identity, accepted wording and operational honesty. `DESIGN.md` records the evolved component language.

- Configuration choices use a fine border, comfortable internal spacing, a muted filled mark when unselected, and a pale cobalt background, cobalt border and cobalt outline check when selected. Native radio semantics remain. Selection is also named for assistive technology.
- Instruction and evidence disclosures keep native summaries, with chevrons at the right edge, aligned titles and supporting descriptions, finer rules and a quieter inset.
- After evaluation, the numerical score is the dominant result, supported by a compact pass-and-fail bar and a worded publication-readiness indicator. Ready to publish includes a check with the words. Readiness follows server-established eligibility, not pass count alone. Compatibility is a concise supporting status. Failed examples stay open. Detailed evidence and earlier results remain behind disclosure.
- Release reads as qualification, publication and deployment. Completed steps stay quiet, with an outline check. The current actionable operation is prominent, with a filled cobalt mark. Other versions, deployment history, the missing-connection exercise and engineering evidence remain accessible.
- The employee case uses the same choice treatment.

Accepted wording is unchanged, including `Evaluate saved draft`, `Test the saved draft against 10 Development examples`, `Publish agent` and `Test deployment without a connection`. The operational header keeps the environment stamp and persona line.

No dependencies changed.

## Not touched

`.agentic-v2/`, the living system model, runtime, evaluation, release, confirmation, persistence, authority, the accepted homepage, earlier reviews, investigations and closeouts, and findings 1 to 9 of the fourth independent review.

## Invariants

Preserved. Both visitor journeys remain. Role and environment behaviour is unchanged. Simulations stay labelled. Permission stays ungranted. Reset still needs confirmation. Engineering notes remain on the case, investigation, draft, example and release. Historical, unsaved and current-result honesty remains. Publication and deployment stay distinct.

## Deviations

None from the accepted visual direction. The mockup replacement copy was not adopted. Square geometry, cream-and-cobalt palette and editorial character remain.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (178 tests) and `npm run build` passed.
- Browser proof ran against the built app:
  - Choices showed the pale selected background, fine border and cobalt outline check at 1440×900 and 390×844. The same treatment appeared on the employee case.
  - Instruction disclosures opened with right-edge chevrons, aligned titles and supporting descriptions, and the inset treatment.
  - A previous-cases specialist brief passed 9 of 10. The failed example stayed open. The score read `9 / 10` and `Not ready to publish`. After customer notes were saved, the earlier results stayed reachable and could not qualify the current draft. Customer notes then passed 10 of 10. The score became the dominant result, with `Ready to publish` only while the server reported the draft eligible.
  - After publication, the same 10 of 10 results showed `Published as v1`, because eligibility was no longer true. Release showed Evaluation complete and Published in Development as completed steps, with Deploy to Production as the current operation.
  - `Test deployment without a connection` left Production unchanged and labelled the missing connection as simulated. Deployment said `Brief Builder v1 is installed. Employees can now use it.` The deployment record showed `Read back. Production’s active definition matches v1.`
  - Tomás then used Brief Builder v1. The specialist brief included the customer’s proposed use. Saving produced `BRIEF-1042-1`. Permission remained not granted.
  - The homepage, workbench and case remained usable at 390 pixels, with no page-level horizontal overflow. Failed-example comparisons stacked without horizontal scrolling.

Screenshots for human consideration sit beside this closeout in `docs/closeouts/clearance-workbench-visual/`.

## Remaining limitations

This is visual refinement only. The accepted residual engineering limitations of the local MVP remain as recorded.

## Architecture

The living system model remains accurate. This work did not change operational architecture.
