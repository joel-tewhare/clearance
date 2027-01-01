# Clearance MVP remediation

Work: clearance-mvp-remediation
Status: accepted
Related: [Independent review](../reviews/clearance-mvp.md), [System model](../architecture/system-model.md), [Product brief](../briefs/clearance.md), [MVP plan](clearance-mvp.md)
Supersedes: none

Accepted by the project owner's decisions of 31 December 2026: all ten review findings and their classifications, with the choices recorded below. This is defect work inside an existing product, so it is ordered by finding, not by the four-pass UI calibration.

## Objective

Make the MVP do what its governing documents already say, and apply the owner's decisions on the three findings that needed one. The MVP plan still governs everything not named here.

## Decisions applied

| Subject | Decision | Recorded in |
|---|---|---|
| Finding 6 | Remove the one-research-task-per-case rule. Keep repeat protection for one proposal. | System model, operational authority |
| Finding 3 | Separate directory availability from permission. A retrieved lead survives an outage, not a withdrawal of permission. | System model, directory connector |
| Finding 7 | An unavailable catalogue operation blocks deployment and execution. | System model, directory connector |
| Restored eligibility | An exact, previously evaluated definition may qualify again while its dependencies, conditions and demonstration still hold. | System model, release authority |
| Trust boundary | Local and single-visitor. No real authentication or public deployment. | System model, local trust boundary |

## Scope

**In: what must become true**

1. **Reset (finding 1).** Work in flight during a reset is refused when it tries to save. Nothing from before the reset remains, whatever the timing.
2. **Preview (2).** The preview and the saved-work reader show everything the handoff contains, including a proposed use carried by a research task.
3. **Directory permission (3).** Withdrawn permission makes an affected proposal stale. A missing connection or unavailable operation alone does not. A proposal is affected if its run consulted the directory.
4. **Unavailable revisions (4).** The workbench, past evaluations and the ability to save other choices keep working. Evaluation, publication and deployment stay blocked, with the reason shown.
5. **Response checks (5).** Open questions must match exactly what the evidence and lookup leave open. A conflict must cite every verified entry that creates it.
6. **Research tasks (6).** Two separately reviewed proposals can both be confirmed. One proposal still creates one handoff.
7. **Directory operation (7).** Readiness checks the catalogue entry as well as policy and connection.
8. **Uncertain outcomes (8).** The interface says nothing was saved only when the server refused. After a lost reply or server error it says the outcome is unconfirmed and shows the saved state once known. The same wording fault is corrected wherever a screen reports a failed change.
9. **Release refusals (9).** Refused publication and deployment attempts leave a record, without creating a version or installation.
10. **Enquiry (10).** A blank title or artist asks for more detail.
11. **Local boundary.** The server listens on the loopback address and refuses requests addressed to any other host. Reset stays available without a role, with confirmation.

**Out:** new product behaviour or screens, sign-in, configurable network exposure, closing research tasks, detecting duplicate research, a security audit, dependency upgrades and bundle size.

## Preserve

Every invariant in the system model and MVP plan. In particular: model output cannot write, deployment moves definitions only, one confirmed proposal creates one handoff, and existing local stores keep their work when upgraded.

## External seams not crossed

Unchanged. No real provider, credential, correspondence or network exposure.

## Proof

- Each finding gets a regression test that fails against the reviewed commit and passes afterwards. Overlap with reset is tested for every kind of work that saves.
- An existing store from the reviewed version upgrades without losing work.
- `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` and `npm run build` pass.
- Browser proof on the built app: the disclosed research-task content, two confirmed research tasks, withdrawn permission, an unavailable revision, a lost reply, and both original journeys.
- A new closeout, then an independent read-only review of the remediation. Final acceptance is the owner's.

## Stop / return

Return to architecture if a fix needs a rule not recorded in the system model. Return product choices to the owner. Do not weaken a check to make a test pass. Findings from the second review are reported, not fixed automatically.
