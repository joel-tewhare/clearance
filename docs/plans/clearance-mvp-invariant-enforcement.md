# Clearance MVP invariant enforcement

Work: clearance-mvp-invariant-enforcement
Status: accepted
Related: [Investigation](../investigations/followup-review-findings.md), [Follow-up review](../reviews/clearance-mvp-remediation-followup.md), [System model](../architecture/system-model.md), [Follow-up plan](clearance-mvp-remediation-followup.md), [Product brief](../briefs/clearance.md)
Supersedes: none

Accepted by the project owner's direction of 31 December 2026: the case an example runs against, and the Development evidence supplied to that evaluation, are part of its evaluation contract. The owner also agreed to refine the shared mechanisms rather than correct each finding separately. The earlier plans still govern everything not named here.

## Objective

Make the existing mechanisms enforce the recorded invariants across the paths and combinations the follow-up review found, without expanding the product.

## Scope

**In: what must become true**

1. **Evaluation contract.** One reading establishes the definition, each required example, the case it runs on, its enquiry and expectation, and the Development evidence that definition supplies to that case. An evaluation runs against that reading and records it. A material change to those inputs ends the evaluation's applicability. A change to data the evaluation did not use does not. An evaluation from before this change, or one whose recorded contract cannot be matched, stays on record and does not qualify a release.
2. **Qualification at commitment.** Publication and deployment establish, inside the transaction that writes, that the latest evaluation of the exact definition passed every current required example under the current contract. Deployment also establishes that the stored version is still the one being installed.
3. **Proposal authority.** Confirmation takes the directory consultation, and the content it saves, from the run and the checked response. Preserved proposal content that differs from that cannot be confirmed.
4. **Current pages.** A page that cannot read current state does not present its last copy as current, and offers no action that depends on that copy. A retained result stands only until a successful read replaces it. A session that cannot be read is not shown as the previous role. A reset is treated as done only when the demonstration is known to have changed. The reset dialog closes when the attempt ends.
5. **Historical applicability.** An evaluation is shown as describing the current draft only when that draft's definition can be resolved and matches it.
6. **Verification record.** The next closeout corrects the earlier regression count using only what can be established.

**Out:** everything the earlier plans list as out, plus any new screen, sign-in, example-maintenance feature, or production assurance.

## Preserve

Every invariant in the system model. Existing stores upgrade without losing work. Historical evaluations and proposals remain readable. Work preserved by an upgrade keeps no authority it would not earn now.

## Proof

- Regression tests cover each shared cause, including combinations the review did not name: a case reassignment with the same enquiry, a changed customer note, a changed rights record the definition consults, an unrelated record that must not invalidate, an evaluation whose inputs change while it runs, a deployment overtaken by a later failing evaluation, a missing result row, a version changed before installation, altered proposal lookup and title, a failed workbench reread after publication and deployment, a confirmed proposal after a later failed case read, a failed session read after reset, a reset that never arrived, the reset dialog, and a missing resource after another revision changed.
- The existing suite still passes.
- `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` and `npm run build` pass.
- Browser proof on the built app: both original journeys, and the page behaviours above that the journeys do not already show.
- A new closeout, returned for consideration before independent review.

## Stop / return

Return to architecture if a fix needs a rule not recorded in the system model. Do not start independent review until the owner has the closeout.
