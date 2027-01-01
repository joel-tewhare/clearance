# Investigation: findings of the follow-up review

Work: clearance-mvp-invariant-enforcement
Status: complete
Related: [Follow-up review](../reviews/clearance-mvp-remediation-followup.md), [Follow-up closeout](../closeouts/clearance-mvp-remediation-followup.md), [System model](../architecture/system-model.md), [Follow-up plan](../plans/clearance-mvp-remediation-followup.md), [Earlier investigation](remediation-review-findings.md)
Supersedes: none

## Question

Which findings of the independent review of the remediation follow-up hold, what do they share, and do the existing mechanisms enforce the accepted invariants, or only the paths earlier tests exercised?

## Evidence

The review is an independent claim. Each finding was reproduced against the committed implementation at `59606b2`, using in-memory stores for the server and the built app in a browser for the pages. Where a finding was wider or narrower than stated, that is said here. The review's own text is kept unchanged.

**Finding 1, confirmed.** A version was published after a ten-pass evaluation. The Development note behind one example was then changed, and a fresh evaluation, which passed 9 of 10, was committed after deployment had read the earlier pass and before its installation transaction. Deployment installed the version and recorded "All 10 examples passed". Separately, deleting one passing result row while leaving the totals untouched still allowed deployment. Changing the stored version definition after deployment had read it installed the earlier definition under the changed version's record. The installation transaction rechecks the requirements fingerprint and readiness, but not the latest evaluation, its results, or the stored version.

**Finding 2, confirmed for the case, and wider.** Pointing `usable-handoff` at `DEV-CASE-8`, which has the same enquiry, left the requirements fingerprint unchanged. The draft stayed eligible, and publication and deployment succeeded. A fresh evaluation of the same definition then passed 9 of 10. The review's evidence holds for that reassignment. Reassigning to a case with a different enquiry is already detected, because the enquiry is part of the fingerprint.

The same cause is wider than the case reference. Changing only the customer note behind `DEV-CASE-2` also left the fingerprint unchanged and the draft eligible, and a fresh evaluation then passed 9 of 10. The fingerprint covers the example row and its enquiry. It does not cover the case the example runs on, or the Development evidence that case supplies. The living model says an evaluation is evidence only for the requirements it was run against. The owner's direction was that eligibility needs evidence applicable to the current required evaluation contract. The recorded sentence lists an example, its enquiry and its expectation. It does not say whether the case and its evidence are part of that contract.

**Finding 3, confirmed.** The stricter expectation was in force when the requirements fingerprint was read, then replaced by the original before the examples were read, then restored. The evaluation passed 10 of 10 against the original expectation, recorded the stricter fingerprint, and qualified publication. A fresh evaluation under the restored expectation passed 9 of 10. The fingerprint and the inputs actually run are read separately.

**Finding 4, confirmed.** A genuine proposal was altered so its stored lookup read `not_needed` and its title named a different recording. The run and the checked response were left intact. Directory permission was then withdrawn. Confirmation succeeded and saved the altered title, a statement that the directory was not consulted, and the original lead. An unaltered proposal under the same withdrawal was refused. Confirmation decides the permission check from the proposal's own content, compares only part of that content with the checked response, and copies the stored content into the handoff.

**Finding 5, confirmed.** After publication succeeded and the workbench reread failed, the page still said the draft could be published and left Publish enabled. After deployment succeeded and the reread failed, the page said version 1 was installed, the installed list showed only the company baseline, and Deploy was still offered. The out-of-date notice was shown in both cases. The page keeps presenting the previous workbench as current.

**Finding 6, confirmed.** A confirmation whose reply was lost was established by a successful reread, which showed `TASK-1042-1` as saved. A later investigation whose reread failed then listed both investigations as awaiting review, and the page offered Save and Decline again. The retained copy of the earlier run replaced the saved state.

**Finding 7, confirmed.** A reset committed, its reply was lost, and the session could not be read again. The page kept showing the developer, the saved draft and release state. The reset had removed the draft from the store.

**Finding 8, confirmed.** With a saved draft and no active session, a reset that never reached the server was followed by a successful session read showing no role. The page showed no uncertainty, and the draft remained. Separately, a reset whose reply was lost returned to the entrance and left the confirmation dialog open.

**Finding 9, confirmed.** After a new prompt revision, the earlier evaluation was correctly marked not current. Withdrawing the specialist workflow then marked that same evaluation current again, although the draft could not be resolved. The fallback treats matching choices as the same definition.

**Finding 10, confirmed.** The follow-up closeout says "Before any fix, 45 of the client tests failed." The investigation says "Before any fix, 45 of those tests failed", referring to the server and client reproduction tests together. The committed suite now contains 16 tests in `client/uncertainty.test.tsx` and 8 in `client/components/RunResult.test.tsx`. The tree as it stood before the follow-up fixes was never committed, so the number that failed then cannot be established again. What can be established is that the closeout attributes the investigation's count to the client tests alone, and that the two statements disagree. The earlier closeout is kept as written. The correction belongs in the next closeout.

**Shared causes.** The findings are not ten unrelated defects.

- Release qualification is decided from a snapshot read before the write, and deployment does not establish that snapshot again when it installs. Findings 1 and 3, and the earlier deployment race, are the same pattern.
- The requirements fingerprint does not include everything the evaluation ran against. Finding 2 and the customer-note case are the same omission.
- Confirmation treats preserved proposal content as authority, instead of the run and the checked response. Finding 4 is that pattern.
- The pages treat the last successful read, or a retained mutation result, as current when they cannot read current state. Findings 5, 6, 7 and 8 are that pattern.
- When the draft cannot be resolved, currentness is inferred from the choices alone. Finding 9 is that pattern.
- The verification record repeated a count without checking what it counted. Finding 10 is that failure.

The mechanisms added in the previous follow-up enforce the paths their tests exercised. They do not yet enforce the invariants across the combinations above.

## Classification

Likely depth: Traced. The invariants are already recorded: release authority, authority at commitment, what the visitor is told, and preserved is not authorised. The work is to make the existing mechanisms enforce those invariants, not to add new ones. One point of architectural meaning is not settled by the recorded sentence: whether the case an example runs on, and the Development evidence that case supplies, are part of the requirements an evaluation is run against.

## Options

For that one point:

- Treat the case and its evidence as part of the requirements. A change to either means the earlier evaluation no longer qualifies the definition. This follows the owner's direction that eligibility needs evidence applicable to the current evaluation contract, and it matches what a fresh evaluation would find.
- Treat only the example row, its enquiry and its expectation as requirements, as the recorded sentence lists them. A changed case or note would then leave an earlier pass eligible even when a fresh evaluation would fail.

The other findings need no choice. They are drift from rules already recorded.

## Non-decisions

This document does not change the system model, choose the requirements boundary, or authorise implementation.

## Conclusion

**Decide.** The requirements boundary needs the owner's direction before it governs the fix. The other findings can proceed inside rules already accepted, by refining the shared mechanisms rather than adding a separate correction for each path.

Next: human decision on the requirements boundary.
