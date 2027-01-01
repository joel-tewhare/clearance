# Closeout: Clearance employee rights findings and case register

Work: clearance-employee-experience
Status: complete
Related: [Journey closeout](clearance-journey-experience.md), [Workbench visual closeout](clearance-workbench-visual.md), [DESIGN.md](../../DESIGN.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md)
Supersedes: none

## Shipped

The employee case now follows the accepted rights-findings and case-register direction. Recording and composition findings are the focal point after investigation. Permission sits with those findings and remains ungranted. `DESIGN.md` records the evolved Press sheet treatment.

- Open sample enquiries read as a compact register. Each row groups the recording title, artist, case reference and customer, with saved-work status and a right-edge chevron. Saved work uses a check with the words. No new business status was added.
- After investigation, recording and composition appear as square finding records with a fine border, a pale semantic background, a status icon and the worded status. Confirmed, Unresolved and Conflicting records remain distinct. Leads stay marked `Lead only`. Supporting evidence uses the full operational column.
- Permission is presented with the findings: `Permission to sample: not granted` and `Nothing on this page can grant permission.`
- On reopening a case, saved work and the latest known rights findings come before the enquiry form. Saved findings are labelled as belonging to the saved investigation and not verified again. A later investigation outcome stays separate and does not imply that earlier findings were checked again.
- The enquiry action is `Investigate this enquiry` before any investigation, and `Run another investigation` afterwards.
- Case history, saved handoffs, engineering notes and source evidence remain inspectable. Confirmation still records internal work only.

The accepted homepage and completed workbench design are unchanged.

No dependencies changed.

## Not touched

`.agentic-v2/`, the living system model, runtime, evaluation, release, confirmation, persistence, authority, the accepted homepage, the completed workbench, earlier reviews, investigations and closeouts, and findings 1 to 9 of the fourth independent review.

## Invariants

Preserved. Both visitor journeys remain. Role and environment behaviour is unchanged. Simulations stay labelled. Permission stays ungranted. A lead is not a confirmed holder. Recording and composition stay distinct. Reset still needs confirmation. Engineering notes remain on the case and investigation. Historical, unsaved and current-result honesty remains.

## Deviations

None from the accepted employee direction. The supplied examples were treated as an accepted evolution of Press sheet, not as a pixel-level specification. Lead sources stay named, including previous-case references, rather than attributing every lead only to the directory.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (178 tests) and `npm run build` passed.
- Browser proof ran against the built app on a fresh store:
  - The homepage still showed the accepted heading, introduction, two equal choices and Microsoft-connection disclosure. The workbench still showed the accepted request, index and Configure choices.
  - The case register grouped title, artist, `CASE-1042 · Juno Park` and saved-work status, with a right-edge chevron, at 1440×900 and 390×844. After save, *Midnight Avenue* showed `1 saved item`.
  - Investigating *Midnight Avenue* made the recording and composition findings the focal point, with Northline Records confirmed, the composition unresolved, permission not granted, Harbour Lane Music as a lead only, supporting evidence, outstanding questions, `Save research task` and `Decline`.
  - Saving produced `TASK-1042-1`. Reopening the case showed the saved work and saved rights findings before `Run another investigation`. A later incomplete enquiry asked for the artist and left the saved findings labelled as historical.
  - *Second Weather* showed a confirmed recording and conflicting composition records, with both composition sources named.
  - Supporting evidence opened from the case. `Read it` still showed the saved handoff. History and engineering notes remained available.
  - Narrow layouts stacked the finding records and had no page-level horizontal overflow.

Screenshots for human consideration sit beside this closeout in `docs/closeouts/clearance-employee-experience/`.

## Remaining limitations

This is presentation and composition only. The accepted residual engineering limitations of the local MVP remain as recorded.

## Architecture

The living system model remains accurate. This work did not change operational architecture.
