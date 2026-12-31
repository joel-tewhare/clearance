# Closeout: Clearance MVP remediation

Work: clearance-mvp-remediation
Status: complete
Related: [Plan](../plans/clearance-mvp-remediation.md), [Independent review](../reviews/clearance-mvp.md), [System model](../architecture/system-model.md), [First closeout](clearance-mvp.md)
Supersedes: none

Complete means implemented and proven by the implementing agent. Independent review of this work and final acceptance are still to come.

## Shipped

All ten review findings, plus the local trust boundary.

1. **Reset.** Each demonstration has an identity, and a reset changes it. Every save checks that identity in the same transaction as its writes, so work started before a reset is refused after it.
2. **Preview.** A research task shows the customer's proposed use whenever it will save one, before confirmation and when read back.
3. **Directory permission.** Permission, the catalogue operation and the connection are three separate checks. Withdrawn permission stops confirmation of a proposal that consulted the directory. An outage does not.
4. **Unavailable revisions.** Definitions and past evaluations stay readable. Evaluation, publication and deployment are blocked with the reason, and other choices can still be saved.
5. **Response checks.** Open questions must match exactly what the evidence and lookup leave open, without repeats. A conflict must cite every verified entry behind it.
6. **Research tasks.** The one-per-case rule is gone. One proposal still creates one handoff.
7. **Directory operation.** An unavailable catalogue operation blocks evaluation, publication, deployment and runs.
8. **Uncertain outcomes.** The interface says nothing was saved only when the server refused. Otherwise it says it cannot tell, and shows the saved state once it can read it. The same fix covers investigating, evaluating, drafts, publishing, deploying, changing role and reset.
9. **Release refusals.** Refused publication and deployment attempts leave an event, and no version or installation.
10. **Enquiry.** A blank title or artist asks for more detail.
11. **Local boundary.** The server listens on 127.0.0.1 and refuses requests addressed to any other host name.

Restored eligibility now also requires a passing result for every current required example, not just matching totals.

## Not touched

`.agentic-v2/`, the unused Auth0 scaffolding, dependencies, and everything the plan lists as out.

## Invariants

Preserved. The new rules were recorded in the system model before implementation.

## Deviations

None from the plan. These interpretations are worth checking:

- **An affected proposal** is one whose run consulted the directory, whatever it answered. If the register already settled the composition, the directory was not consulted and withdrawn permission does not affect the proposal.
- **An unavailable catalogue operation counts as availability at confirmation.** It blocks new runs, but a result already retrieved may stand.
- **Evaluation is refused outright** when a required resource is unavailable or not permitted. Before, it could run and record failures.
- **Release refusals are recorded but not displayed.** Showing them would have been new product behaviour.
- **A page that cannot be refreshed** keeps its last known content with a notice, so an uncertain outcome is not replaced by an error page.

Two existing tests changed. The one asserting the removed research-task rule was deleted, and its replacement asserts the opposite. The one for a disallowed lookup now expects the separate permission check; deployment is still blocked.

## Proof

- `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (112 tests) and `npm run build` pass.
- **Regression tests** are in `server/regressions.test.ts` and `client/components/RunResult.test.tsx`. Against the reviewed code, 31 of their 48 tests failed, with at least one failure for each of the ten findings and for the local boundary. All pass now. The other 17 guard behaviour that was already correct.
- **Reset overlap** is tested by resetting at successive points during each kind of saving work. Four kinds failed before: saving a draft, evaluating, investigating and recording a denied request. Publishing, deploying, confirming and declining already left nothing behind.
- **Upgrade.** A store created by the reviewed version, holding a draft, evaluation, published version, 11 runs, a saved task and its history, opened in the new build with all of it intact.
- **Browser proof** on the built app, using that upgraded store:
  - Two separately reviewed research tasks were both saved.
  - When a reply was lost after saving, the page showed the task as saved. When the request never arrived, it said it could not tell, and a retry saved one task. With the server unreachable, the case stayed on screen, marked as possibly out of date.
  - After permission was withdrawn, a pending proposal was refused with the reason.
  - With the brief workflow unavailable, the workbench and earlier results still opened and evaluation was refused. A different draft was then evaluated, published, rehearsed, deployed and used.
  - That agent's research task disclosed the proposed use before and after saving. Reset restored the baseline.
- The running server was bound to 127.0.0.1 only, and refused a request for another host name.

Not proven in the browser: confirmation while the directory is unavailable, and a reset during work. Both are covered by automated tests only.

## Corrections to the first closeout

[That closeout](clearance-mvp.md) is kept as written. Three of its statements were wrong:

- It said there were no deviations from scope. The one-research-task-per-case rule was a new business rule that should have been returned for a decision.
- It said the directory outage saved nothing. A research task, `TASK-1044-1`, was later saved on that case. That is permitted, but the statement was inaccurate.
- It said the invariants were preserved and the system model was still accurate. The review showed gaps in both.

## Remaining limitations

- Role choice is not proof of identity. Anyone using this computer can take either role or reset.
- A store opened by this version cannot be opened by the reviewed version afterwards.
- If a reset lands between a save and reading it back, the visitor is told the outcome is uncertain. Nothing remains saved.
- AI responses, the directory, sign-in and Production remain simulated.
- There has been no keyboard-only or screen reader session and no human use. Dependency advisories and bundle size were not addressed.

## Architecture

Updated before implementation: local trust boundary, demonstration context, release authority, operational authority, and availability versus permission.
