# Closeout: Clearance MVP invariant enforcement

Work: clearance-mvp-invariant-enforcement
Status: complete
Related: [Plan](../plans/clearance-mvp-invariant-enforcement.md), [Investigation](../investigations/followup-review-findings.md), [Follow-up review](../reviews/clearance-mvp-remediation-followup.md), [System model](../architecture/system-model.md), [Follow-up closeout](clearance-mvp-remediation-followup.md), [Follow-up plan](../plans/clearance-mvp-remediation-followup.md)
Supersedes: none

Complete means implemented and proven by the implementing agent. Independent review of this work and final acceptance are still to come.

## What the review found, and what was established afterwards

The [follow-up review](../reviews/clearance-mvp-remediation-followup.md) is kept as written. The [investigation](../investigations/followup-review-findings.md) checked each finding independently against `59606b2` before any fix. Findings 1 and 3 to 10 held as stated. Finding 2 held for reassignment to a case with the same enquiry, and the same omission also left a changed customer note eligible. The findings share mechanisms: qualification decided before the write, a contract that omitted the case and its evidence, confirmation treating preserved proposal content as authority, pages treating the last successful read as current, currentness inferred from choices when the draft cannot be resolved, and a verification count repeated without checking what it counted.

The owner's direction of 31 December 2026 settled the requirements boundary. It is recorded in the system model. The owner also agreed to refine the shared mechanisms rather than correct each finding separately.

## Shipped

The six outcomes of the plan.

1. **Evaluation contract.** One reading establishes the definition, each required example, the case it runs on, its enquiry and expectation, and the Development evidence that definition supplies. The evaluation runs against that reading and records it. A material change to those inputs ends applicability. Unrelated Production data and an unused previous case do not. An evaluation from before this change stays on record and does not qualify a release.
2. **Qualification at commitment.** Publication and deployment establish, inside the transaction that writes, that the latest evaluation of the exact definition passed every current required example under the current contract. Deployment also establishes that the stored version is still the one being installed.
3. **Proposal authority.** Confirmation takes the directory consultation, and the content it saves, from the run and the checked response. Preserved proposal content that differs cannot be confirmed.
4. **Current pages.** A page that cannot read current state does not present its last copy as current. A retained result stands only until a later successful read. A session that cannot be read is not shown as the previous role. A reset is treated as done only when the demonstration is known to have changed. The reset dialog closes when the attempt starts.
5. **Historical applicability.** An evaluation is shown as describing the current draft only when that draft's definition can be resolved and matches it.
6. **Verification record.** The correction to the earlier regression count is below.

## Not touched

`.agentic-v2/`, the unused Auth0 scaffolding, dependencies, and everything the earlier plans list as out.

## Invariants

Preserved. The requirements-boundary decision was recorded in the system model before implementation.

## Deviations

None from the plan. These interpretations are worth checking:

- **An evaluation from before this change** recorded the earlier requirements fingerprint, which cannot match the contract now in force. It stays readable and cannot qualify a release until the definition is evaluated again.
- **Withdrawing customer notes** leaves the draft resolvable, so an earlier evaluation of that draft can still be shown as current. Evaluation and release remain blocked while the source is unavailable. Withdrawing the specialist workflow, the instructions or the prompt leaves the draft unresolved, and the earlier evaluation is then not shown as current.
- **The reset dialog** closes when Reset everything is clicked, which is the start of the attempt. A lost reply therefore cannot leave the dialog open over the recovered entrance.

## Proof

- `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (178 tests) and `npm run build` pass.
- **Regression tests** cover the shared causes, including combinations the review did not name: a case reassignment with the same enquiry, a changed customer note, a changed rights record the definition consults, unused company data that must not invalidate, an evaluation whose inputs change while it runs, requirements restored after the contract was read, a deployment overtaken by a later failing evaluation, a missing result row, a version changed before installation, altered proposal lookup and title, a failed workbench reread after publication and after evaluation, a confirmed proposal after a later failed case read, a failed session read after reset, a reset that never arrived, and a missing resource after another revision changed.
- **Upgrade.** A store created by `59606b2` opened with its draft, evaluation, published version, installed version, saved task and pending proposal intact. The earlier evaluation remained readable and was marked as not matching current requirements. Deployment of that published version was blocked until the definition was evaluated again, after which it installed. The pending proposal was confirmed under the current checks.
- **Browser proof** on the built app, with a fresh store:
  - The company agent produced `TASK-1042-1` on *Midnight Avenue*, with permission still not granted.
  - A brief using previous cases passed 9 of 10 examples and could not be published. With customer notes it passed 10. Renaming it removed eligibility, and undoing the rename restored it. It was published as v1. The rehearsed deployment was blocked. After the real deployment, the employee saw the new agent and saved `BRIEF-1042-1` beside the earlier task.
  - After evaluation, a failed workbench reread showed only the heading and the out-of-date notice.
  - A reset whose reply was lost returned to the entrance, closed the dialog, and showed no active role. A reset whose reply was lost, followed by a session that could not be read, said who the visitor was acting as could not be read, and did not keep the workbench.

Not proven in the browser: a confirmation whose later case reread fails, and a reset that never arrives. Both are covered by automated tests only.

## Corrections to the follow-up closeout

[That closeout](clearance-mvp-remediation-followup.md) is kept as written. Finding 10 of the follow-up review, and the investigation of it, showed that its regression count cannot stand as written.

What can be established:

- The follow-up closeout says: "Before any fix, 45 of the client tests failed."
- The [investigation of the remediation review](../investigations/remediation-review-findings.md) says: "Before any fix, 45 of those tests failed", after naming reproduction tests in both `server/regressions.test.ts` and `client/uncertainty.test.tsx`.
- Those two statements disagree. The closeout attributes the investigation's count to the client tests alone.
- At `59606b2`, `client/uncertainty.test.tsx` and `client/components/RunResult.test.tsx` are the client test files. The follow-up review counted 16 cases in the first after expanding its parameterised tests, and 8 in the second.
- The tree as it stood before the follow-up fixes was never committed. The number that failed then, and its distribution across the suites, cannot be established again.

No replacement failure count is recorded.

## Remaining limitations

- Role choice is not proof of identity. Anyone using this computer can take either role or reset.
- A store opened by this version cannot be opened by the previous version afterwards.
- AI responses, the directory, sign-in and Production remain simulated.
- There has been no keyboard-only or screen reader session and no human use.
- Independent review of this work has not been run. This closeout is returned for consideration first.

## Architecture

Updated before implementation: the evaluation contract includes the case an example runs against and the Development evidence that definition supplies; a later failed read does not restore an earlier view; an absent role is not evidence that a reset happened; confirmation takes directory consultation and saved content from the run and the checked response.
