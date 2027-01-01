# Closeout: Clearance Agent workbench experience

Work: clearance-workbench-experience
Status: complete
Related: [Journey closeout](clearance-journey-experience.md), [DESIGN.md](../../DESIGN.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md)
Supersedes: none

## Shipped

The Agent workbench now follows the accepted composition and component refinements. The licensing-team request sits above the tool as portfolio context. Configure, Evaluate and Release remain the operational journey. Press sheet identity, runtime, evaluation, release and authority are unchanged.

- The request is centred above the cobalt index and operational column, with a controlled reading measure and deliberate space. The existing request title and body are unchanged. `Agent workbench` then introduces the tool.
- The workbench index is Configure, Evaluate and Release. How your agent works stays inside Configure.
- Configure uses question headings, shorter option explanations, and the always-included rights register and clearance procedure. Save, unsaved-edit honesty and engineering notes remain.
- Equivalent selection controls on the workbench and the employee case share one treatment: a square bordered row, a named Selected state, and an ink border when selected. Native radio semantics remain. Coloured side rules are gone.
- Evaluate leads with the action, then the compatibility and usefulness distinction. Failures stay open. Passed examples, passed compatibility detail and earlier results sit behind disclosure. Historical, unsaved and current-result honesty remains.
- Release leads with status and the next action. Publish and deploy stay distinct. `Test deployment without a connection` remains, with the simulated missing-connection effect stated beside it. Installed agents and deployment history, including Production read-back, stay inspectable. Blockers, refusals and uncertain outcomes stay visible.
- Disclosures across Clearance use a restrained chevron. The native summary remains the keyboard-operable control.
- `DESIGN.md` records the request composition, index names, shared choice treatment and chevron disclosures.

No dependencies changed.

## Not touched

`.agentic-v2/`, the living system model, runtime, evaluation, release, confirmation, persistence, authority, the accepted homepage, earlier reviews, investigations and closeouts, and findings 1 to 9 of the fourth independent review.

## Invariants

Preserved. Both visitor journeys remain. Role and environment behaviour is unchanged. Simulations stay labelled. Permission stays ungranted. Reset still needs confirmation. Engineering notes remain on the case, investigation, draft, example and release.

## Deviations

None from the accepted workbench direction and remaining decisions. The request keeps the existing API title and body. The operational header keeps the environment stamp and persona line required by `DESIGN.md`.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (178 tests) and `npm run build` passed.
- Browser proof ran against the built app on a fresh store:
  - The homepage still showed the accepted heading, introduction, two equal choices and Microsoft-connection disclosure at 1440×900 and 390×844, with no page-level horizontal overflow.
  - `Open workbench` entered Priya Raman’s Development workbench. The request sat above the index and operational column. The index read Configure, Evaluate and Release. Configure used the accepted question headings and option explanations. A previous-cases specialist brief passed 9 of 10. The failed example said `Proposed use in the brief was not met: expected A one-bar drum loop in an instrumental released online, observed None.` Unsaved customer-notes edits were distinguished from the saved draft. After save, the earlier 9 of 10 results stayed reachable and could not qualify the current draft. Customer notes then passed 10 of 10.
  - `Publish agent` created v1. `Test deployment without a connection` left Production unchanged and labelled the missing connection as simulated. Deployment said `Brief Builder v1 is installed. Employees can now use it.` The deployment record showed `Read back. Production’s active definition matches v1.`
  - Tomás then used Brief Builder v1. The case agent choices used the same Selected treatment. The specialist brief included the customer’s proposed use. Saving produced `BRIEF-1042-1`. Permission remained not granted.
  - From the workbench, `Reset demonstration` opened the existing confirmation. `Keep my work` left the work in place.
  - The workbench and case remained usable at 390 pixels, with no page-level horizontal overflow. Chevron disclosures opened and closed on both journeys.

## Remaining limitations

This is presentation, interaction, content and hierarchy only. The accepted residual engineering limitations of the local MVP remain as recorded.

## Architecture

The living system model remains accurate. This work did not change operational architecture.
