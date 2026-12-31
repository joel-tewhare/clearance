# Closeout: Clearance MVP Press sheet

Work: clearance-mvp-press-sheet
Status: complete
Related: [Plan](../plans/clearance-mvp-press-sheet.md), [DESIGN.md](../../DESIGN.md), [Alternative art direction](../investigations/alternative-art-direction.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [Visual character closeout](clearance-mvp-visual-character.md)
Supersedes: none

## Shipped

Clearance now uses the accepted Press sheet system: a printed rights sheet shared by the employee case and the developer workbench.

- Tokens, type, spacing and component treatments follow `DESIGN.md`. The cream canvas, coffee ink, cobalt index and primary action, crop mark, oversized titles and ruled records are the working system. The mockups set the direction; they were not treated as a pixel specification.
- The header is a cream company line with a crop mark and a named environment stamp. Production and Development remain immediately distinct.
- The employee case keeps an index of open enquiries beside the dossier. The workbench keeps an index of Request, Compose, Evaluate and Release beside the specification. The rail is cobalt with white text. On a narrow screen the index stacks above the working record.
- Findings under review are a ruled table of Subject, Finding, Status and Source. Status is word-first. Evaluation comparisons remain ruled tables. Selected agents and configurations use the current environment colour as a left rule.
- Engineering notes stay optional, understated and labelled by subject.

No dependencies changed.

## Not touched

`.agentic-v2/`, the living system model, runtime, evaluation, release, confirmation, persistence, authority, earlier reviews, investigations and closeouts, and findings 1 to 9 of the fourth independent review.

## Invariants

Preserved. Recording and composition stay separate. A lead is not confirmed ownership. Nothing grants permission. Simulations stay labelled. The accepted case-first hierarchy, saved-work labelling, compatibility summaries, unsaved-edit distinction and optional engineering notes remain. Index, columns, reading measure and word-first status remain.

## Deviations

None from the plan's scope. Operational titles and journey copy were kept, including `Open sample enquiries` and `Agent workbench`, so the poster scale sits on the existing task language.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (178 tests) and `npm run build` passed.
- Token contrast of the main text pairs meets WCAG AA, including ink on cream 15.11:1, muted on cream 7.36:1, cobalt on cream 5.84:1, white on cobalt 6.70:1, unresolved on cream 5.46:1, confirmed on cream 5.70:1 and conflict on cream 6.49:1. Live page pairs matched those values, including white on the cobalt index 6.70:1 and the Development stamp on cream 5.84:1.
- Browser proof ran against the built app with a fresh store:
  - The company agent produced `TASK-1042-1` on *Midnight Avenue*. Reopening the case showed the saved task first, with permission still not granted.
  - An incomplete enquiry asked for the artist. *Low Tide Radio* reported that the directory did not respond, with Confirmed and Unresolved named in words.
  - A previous-cases specialist brief failed 9 of 10 because proposed use was missing. Customer notes passed 10 of 10. Unsaved edits were distinguished from the saved draft. Publication did not change the employee case. A rehearsed missing connection blocked deployment. Deployment installed Brief Builder v1. The employee saved `BRIEF-1042-1` beside the earlier task.
  - A 390-pixel layout kept the entrance, case list, case dossier, stacked findings, workbench and stacked evaluation comparison usable, with no page-level horizontal overflow. Keyboard focus showed a 2px ink outline on the cream sheet and a 2px white outline on the cobalt index.

## Remaining limitations

This is presentation only. The accepted residual engineering limitations of the local MVP remain as recorded. Source identifiers such as `REC-2210` stay visible because they are how a finding is traced to its record. Engineering notes remain optional and closed by default.

## Architecture

The living system model remains accurate. This work did not change operational architecture.
