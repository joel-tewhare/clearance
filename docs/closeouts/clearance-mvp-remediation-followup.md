# Closeout: Clearance MVP remediation follow-up

Work: clearance-mvp-remediation-followup
Status: complete
Related: [Plan](../plans/clearance-mvp-remediation-followup.md), [Investigation](../investigations/remediation-review-findings.md), [Remediation review](../reviews/clearance-mvp-remediation.md), [System model](../architecture/system-model.md), [Remediation closeout](clearance-mvp-remediation.md), [First closeout](clearance-mvp.md)
Supersedes: none

Complete means implemented and proven by the implementing agent. Independent review of this work and final acceptance are still to come.

## What the review found, and what was established afterwards

The [remediation review](../reviews/clearance-mvp-remediation.md) is kept as written. The [investigation](../investigations/remediation-review-findings.md) checked each finding independently before any fix. All ten held. Findings 2, 4, 5, 7 and 8 affected more paths than the review named, and finding 9 applied to every write, not only confirmation. The investigation also found one defect the review did not report: deployment ran its checks before the transaction that installs, so withdrawing permission part-way still installed the version. That is the same cause as finding 9.

The owner's directions of 31 December 2026 settled findings 6, 7 and 9. They are recorded in the system model.

## Shipped

The seven outcomes of the plan.

1. **Commitment.** Every interactive write, including choosing a role and recording a refusal, commits only while its demonstration is current and the requesting session is still active with the same role. Deployment checks the version, the evaluation, the requirements and readiness again inside the transaction that installs.
2. **Truthful pages.** After a change, a page shows what the server returned or what saved state shows. When a case cannot be read again, it shows the run or saved work the server returned and claims nothing else. An unknown outcome stays on screen until saved state shows what happened, or a later attempt replaces it. Role changes and resets read the session again when their outcome is unknown, and every place that starts one reports a failure.
3. **Readable history.** The workbench, past evaluations and choosing a different draft keep working when any resource has no current revision.
4. **Preserved proposals.** A pending proposal is confirmed only if its stored response passes the current checks and its content matches that response.
5. **Current requirements.** An evaluation records the requirements it ran against, and each result keeps the example's title and expectation. An evaluation qualifies publication or deployment only while those requirements are unchanged.
6. **Current availability.** A resource is available only while its current revision is available, for sources, instructions, prompt, workflow and the directory operation.
7. **Original journeys.** Both original browser journeys were run on the final build. See Proof.

## Not touched

`.agentic-v2/`, the unused Auth0 scaffolding, dependencies, and everything the earlier plans list as out.

## Invariants

Preserved. The new rules were recorded in the system model before implementation.

## Deviations

None from the plan. These interpretations are worth checking:

- **A published version whose requirements changed** can be deployed after a fresh passing evaluation of the same definition. Publishing the same definition again is refused, so requiring a new publication would leave it permanently undeployable.
- **An evaluation from before this change** has no recorded requirements, so it cannot qualify a release. The draft must be evaluated again. Its results are shown with the example's current title and expectation, because the originals were not kept.
- **A lost role-change reply** that the browser never received leaves no active session, because the old session ended. The page says it cannot tell and asks the visitor to choose again.
- **Saving again after an unknown outcome** is offered on the case page. A proposal can be saved only once, and a repeat confirmation returns the same saved work.

## Proof

- `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (161 tests) and `npm run build` pass.
- **Regression tests.** The new tests are in `server/regressions.test.ts` and `client/uncertainty.test.tsx`, which renders the real routes against the real server and interferes only with the network. Before any fix, 45 of the client tests failed. Each server finding failed for every resource or operation the investigation named.
- **Commitment** is tested by ending the session, and by resetting, at successive query positions during each operation, with database triggers noting any later write.
- **Upgrade.** A store holding a draft, evaluation, published and installed version, runs and a pending proposal was returned to the remediated schema, without the new columns. The new build opened it with all of that intact. The earlier evaluation was marked as not matching current requirements and could not qualify a release. The pending proposal was confirmed under the current checks.
- **Browser proof** on the built app, with a fresh store:
  - The company agent produced `TASK-1042-1` on *Midnight Avenue*, with permission still not granted.
  - A brief using previous cases passed 9 of 10 examples and could not be published. With customer notes it passed 10. Renaming it removed eligibility, and undoing the rename restored it. It was published as v1. The rehearsed deployment was blocked. After the real deployment, the employee saw the new agent and saved `BRIEF-1042-1` beside the earlier task.
  - On the case page, a confirmation whose reply was lost, followed by a failed reread, said it could not tell and did not claim the proposal was still waiting or that nothing was saved. Saving again recorded one task.
  - On the workbench, a save that never arrived stayed uncertain. A retry whose reply was lost showed the saved draft and dropped the uncertainty.
  - A role change whose reply was lost continued as the new role. A reset whose reply was lost returned to the entrance with no role shown.

Not proven in the browser: a reset or an ended session during a write, and deployment while permission is withdrawn. Both are covered by automated tests only.

## Corrections

- The client regression test for a lost role change checked that the page did not contain "as Priya Raman". With no active session, the page correctly offers the role that page needs, which is Priya's. The check now looks for the header that names the active role. The behaviour under test is unchanged.
- The evaluation panel first said "the examples have changed" for any result that no longer applied, including an evaluation from before this change whose examples had not changed. It now says the results do not describe the examples as they are now.

## Corrections to the remediation closeout

[That closeout](clearance-mvp-remediation.md) is kept as written. The review and the investigation showed these statements were wrong or incomplete:

- It said every save checks the demonstration identity. Choosing a role did not.
- It said the interface shows the saved state once it can read it. The case page could claim the opposite of what was saved, and the workbench kept uncertainty after the outcome was known.
- It said unavailable revisions leave definitions and past evaluations readable. A missing current revision of some resources broke the workbench.
- It did not report the original journeys on the remediated build, and they had not been run.

## Remaining limitations

- Role choice is not proof of identity. Anyone using this computer can take either role or reset.
- A store opened by this version cannot be opened by the remediated version afterwards.
- AI responses, the directory, sign-in and Production remain simulated.
- There has been no keyboard-only or screen reader session and no human use.

## Architecture

Updated before implementation: demonstration context now includes the session, authority at commitment, what the visitor is told, release authority under current requirements, resource availability, and preserved records keeping no authority.
