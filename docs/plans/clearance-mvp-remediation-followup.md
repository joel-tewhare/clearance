# Clearance MVP remediation follow-up

Work: clearance-mvp-remediation-followup
Status: accepted
Related: [Investigation](../investigations/remediation-review-findings.md), [Remediation review](../reviews/clearance-mvp-remediation.md), [System model](../architecture/system-model.md), [Remediation plan](clearance-mvp-remediation.md), [MVP plan](clearance-mvp.md)
Supersedes: none

Accepted by the project owner's directions of 31 December 2026, which settle findings 6, 7 and 9 and are recorded in the system model. The other findings proceed inside rules already accepted. The MVP plan and the remediation plan still govern everything not named here.

## Objective

Resolve the findings of the remediation review, and the related paths found while checking them, without expanding the product.

## Scope

**In: what must become true**

1. **Commitment (findings 1 and 9, and deployment).** Every interactive operation commits only while its demonstration is current and its requesting session is still active with the same role. This includes choosing a role, and recording a refusal. Deployment checks version, evaluation, permission and readiness again inside the transaction that installs.
2. **Truthful pages (findings 2, 3 and 8).** After any change, a page shows what the server returned or what saved state shows. An unknown outcome is stated, then replaced once the saved state is known. A page that cannot read current state says so and makes no claim from what it last saw. Role changes and resets reread the session when their outcome is unknown, and every place that starts one reports its failure.
3. **Readable history (finding 4).** The workbench, past evaluations and the ability to choose differently keep working when any resource has no current revision.
4. **Current checks on preserved proposals (finding 5).** A pending proposal is confirmed only if its stored response passes the current checks and its content matches that response.
5. **Current requirements (finding 6).** An evaluation records the requirements it ran against. It qualifies publication or deployment only while those requirements are unchanged. Past results keep the title and expectation they were judged against, and the workbench says when a result no longer applies.
6. **Current availability (finding 7).** A resource is available only while its current revision is available, for sources, instructions, prompt, workflow and the directory operation alike.
7. **Original journeys (finding 10).** Both original browser journeys are run on the final build and recorded.

**Out:** everything the earlier plans list as out, plus any new screen, sign-in, or change to how examples are maintained.

## Preserve

Every invariant in the system model. Existing stores upgrade without losing work. Work preserved by an upgrade keeps no authority it would not earn now.

## Proof

- Each finding has a regression test that fails before the fix and passes after it, covering every resource or operation the investigation found affected.
- Commitment is tested by ending the session, and by resetting, at successive points during each operation, with the database itself noting any later write.
- `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` and `npm run build` pass.
- Browser proof on the built app: both original journeys, an unknown outcome on the case page and the workbench, a lost reset reply, and a role change whose reply is lost.
- A new closeout, then an independent read-only review. Final acceptance is the owner's.

## Stop / return

Return to architecture if a fix needs a rule not recorded in the system model. Findings from the next review are reported, not fixed automatically.
