# Acceptance record: Clearance MVP

Work: clearance-mvp-acceptance
Status: draft
Related: [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [MVP plan](../plans/clearance-mvp.md), [Fourth review](../reviews/clearance-mvp-invariant-enforcement.md), [Acceptance investigation](../investigations/fourth-review-acceptance.md), [Invariant-enforcement closeout](clearance-mvp-invariant-enforcement.md)
Supersedes: none

This record is the durable acceptance note for the local MVP at `621729e`. Earlier reviews, investigations and closeouts remain as written. Final human acceptance is pending the owner's own walkthrough of both original visitor journeys.

The owner's direction of 31 December 2026 accepts the investigation's assessment: move toward proportionate completion; keep findings 1 to 9 as documented residual limitations; correct the verification record for findings 10 to 12; do not remediate product code or redesign architecture at this stage.

## Capabilities established

On the seeded local demonstration, a visitor can:

- Enter as Tomás Reid, rights researcher, or Priya Raman, solution developer, and switch between those roles. The server enforces what each role may read and do. Role choice is not proof of identity.
- Investigate *Midnight Avenue* with the company Rights Research Agent, trace Northline Records to the recording register, see the composition remain unresolved, and confirm one research task. Permission stays not granted.
- Compose a specialist brief, see a previous-cases draft fail evaluation, choose customer notes, and see the result change because the evidence changed.
- Publish only after a passing evaluation of that exact draft, deploy the published version, and use it on the same case to save a specialist brief beside the earlier task.
- Keep saved work across refresh until an explicit reset restores the baseline.

These capabilities are the accepted product intent. They are a local simulation of agent configuration, evaluation, governance, release and employee-confirmed operations. They are not production readiness or enterprise security assurance.

## Accepted residual limitations

The living system model remains the intended architecture. The following gaps are accepted exceptions for this MVP. They are not represented as fully enforced or fully proven.

**Confirmed defects, store maintenance or preserved-record inconsistency.** Findings 1 to 6 need a change the visitor surface does not offer: a stored connection, concurrent register maintenance, a stored Development note, stored environment policy, a rewritten proposal installation reference, or a stored version number changed during deployment. Ordinary seeded journeys do not create those conditions. Ordinary confirmation after an agent is replaced is refused.

**Confirmed defects, failed reads or overlapping reset.** Finding 7's enabled Investigate, Save and Decline controls after a failed case reread, and finding 8, can appear when a read fails. Finding 9 needs a reset overlapping a session read. These can leave a recoverable page inconsistency. Server checks still decide the write. A reload recovers the saved state.

**Unreproduced risk.** Finding 7's claim that a retained investigation response can overlay a newer confirmed read was not reproduced in the investigation. The page still compares wall-clock timestamps, so the risk remains recorded and unobserved.

**Practical exposure.** None of findings 1 to 9 was shown to break the accepted visitor journeys on the seeded demonstration. Further implementation will be considered only if it materially improves that demonstration.

## Verification qualifications

What can be established:

- The investigation of the fourth review re-ran the suite: 178 tests passed.
- Finding 10: the restored-requirements regression does not execute the claimed interleaving. It does not establish that a temporarily changed expectation was restored before evaluation committed.
- Finding 11: the invariant-enforcement closeout overstates proof completeness. Browser proof of several page behaviours is incomplete or only automated. Dialog closure is not asserted in the automated reset tests. The combined proposal regression would pass from permission withdrawal alone. “None from the plan” is too strong. That closeout still says independent review has not been run; the fourth review was later committed with the implementation.
- Finding 12: this change adds no migration. A store written by the current implementation was readable by the previous version's workbench view. That does not establish complete backward behavioural compatibility or file-based restart. The closeout's statement that a store opened by this version cannot be opened by the previous version afterwards is unsupported.
- The invariant-enforcement closeout's browser account of the original journeys remains implementing-agent evidence. The fourth review did not re-run those journeys. This acceptance record does not treat them as human-accepted until the owner has walked them.

What is not claimed:

- That the evaluation contract fully records every input each example used.
- That confirmation binds a proposal to the run's installation under a rewritten preserved record.
- That every page-state invariant holds under a failed read or an overlapping reset.
- That complete backward compatibility with the previous version has been proven.

## Remaining human acceptance step

The owner walks both original visitor journeys against the current implementation, from a reset baseline, and then accepts or withholds final MVP acceptance. Until that happens, this record stays draft.
