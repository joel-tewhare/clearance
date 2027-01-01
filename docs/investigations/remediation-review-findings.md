# Investigation: findings of the remediation review

Work: clearance-mvp-remediation-followup
Status: complete
Related: [Remediation review](../reviews/clearance-mvp-remediation.md), [Remediation closeout](../closeouts/clearance-mvp-remediation.md), [System model](../architecture/system-model.md), [Remediation plan](../plans/clearance-mvp-remediation.md), [MVP plan](../plans/clearance-mvp.md)
Supersedes: none

## Question

Which findings of the independent review of the remediation hold against the code and the governing documents, and which execution paths share their causes?

## Evidence

The review is an independent claim. Each finding was checked against the code and reproduced against the working tree as the review left it. Reproduction tests are in `server/regressions.test.ts` (sections named for the second review) and `client/uncertainty.test.tsx`, which renders the real routes against the real server and interferes only with the network. Before any fix, 45 of those tests failed. Each server finding failed for every resource or operation it names.

**Finding 1, confirmed.** `takeRole` reads the persona, then replaces the session in a transaction that does not check the demonstration. A reset landing between the two leaves a new session in the new demonstration. The reset overlap tests never chose a role and never inspected `sessions`.

**Finding 2, confirmed, and wider.** After a failed reread the case page keeps its last copy. It then says "Nothing has been saved" and "Ready for your review" beside a confirmation the server accepted. The same cause shows a confirmed save as unsaved when the reply is lost as well, shows "No agent has investigated" after an investigation the server returned, and carries an old saved-work count back to the list of cases. The client regression test stood in for the case page, so it could not see this.

**Finding 3, confirmed.** Role changes started from the entrance or the role-mismatch page report no error. No role change or reset rereads the session when its outcome is unknown. After a reset whose reply was lost, the workbench kept showing the developer, the saved draft and release eligibility.

**Finding 4, confirmed, and wider.** Reading the draft resolves every current revision and fails if one is missing. The workbench and past evaluations depend on that read. The same happens when a source or the instructions have no current revision; a missing source returns a server error rather than a refusal.

**Finding 5, confirmed, and wider.** Confirmation rechecks authority, definition and evidence, but not whether the stored proposal still meets the current response checks or still matches its stored response. A proposal carrying a blank question was confirmed and saved. The same applies to any proposal whose stored content no longer matches its response.

**Finding 6, confirmed.** Eligibility matches passing results by example name only. Changing an example's requirements under the same name left the old pass qualifying publication and deployment. Past results are also displayed with the example's current title and expectation, so history changes when the example does.

**Finding 7, confirmed, and wider.** The source check accepts any available revision. The revisions check looks only at the pinned revision. With the current revision withdrawn and an older one left available, evaluation, publication, deployment, employee runs and confirmation all proceeded for sources, instructions, prompt and workflow. The directory operation was already checked by its current revision.

**Finding 8, confirmed, and wider.** The workbench keeps an uncertainty message after the reread shows the outcome, and keeps it past the next attempt. When the workbench cannot be reread after a save, it also says "Nothing saved yet" and "Save and evaluate a draft first" from state it no longer has.

**Finding 9, confirmed for every write, not only confirmation.** The session is checked when a request arrives, not when it commits. Ending the session at each query position let writes land afterwards for saving a draft, evaluating, publishing, deploying, investigating, confirming, declining, recording a denied request and recording a refused publication.

**Finding 10, confirmed.** The remediation closeout does not report the original journeys on the remediated build, and they were not run.

**Additional, established here.** Deployment runs its checks before opening the transaction that installs. Withdrawing directory permission at each query position installed the version after the withdrawal. This is the same cause as finding 9: authority checked on arrival, not at commitment. It predates the remediation.

**Classification of mismatches.** Findings 1 to 5 and 8 are implementation drift from rules already recorded: nothing crosses a reset, the employee sees what was saved, unavailable resources never hide earlier results, and a malformed proposal cannot change business records. Findings 6, 7 and 9 need architectural truth the model did not state. Finding 10 is missing proof.

## Classification

Likely depth: Contractual for findings 6, 7 and 9, because they change release eligibility, resource availability and authority at commitment. Local for the rest, inside rules already accepted. Finding 10 is verification.

## Options

None recorded here. The owner's directions of 31 December 2026 settle the three contractual findings.

## Non-decisions

This document does not decide how the fixes are built, and does not change any governing rule.

## Conclusion

**Decide.** Findings 6, 7 and 9 need the owner's directions recorded in the system model before planning. The other findings and the deployment gap proceed inside accepted rules.

Next: architect.
