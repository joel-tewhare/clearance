# Closeout: Clearance MVP visual character

Work: clearance-mvp-visual-character
Status: complete
Related: [Plan](../plans/clearance-mvp-visual-character.md), [DESIGN.md](../../DESIGN.md), [Visual character investigation](../investigations/visual-character.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [Visual closeout](clearance-mvp-visual.md)
Supersedes: none

## Shipped

Clearance now uses the accepted Case register system: a rights office and specification register shared by the employee case and the developer workbench.

- Tokens, type, spacing and component treatments follow `DESIGN.md`. The restrained ledger palette, monospace identifiers, ruled records, square controls and absence of conventional cards are the working system. The mockups set the direction; they were not treated as a pixel specification.
- The header is a thin company line with a named environment stamp. Production and Development remain immediately distinct.
- The employee case keeps an index of open enquiries beside the dossier. The workbench keeps an index of Request, Compose, Evaluate and Release beside the specification. On a narrow screen the index stacks above the working record.
- Status is word-first. Confirmed, Unresolved, Passed, Failed, Met and Not met remain readable without relying on colour alone. Selected agents and configurations use the current environment colour as a left rule.
- Engineering notes stay optional, understated and labelled by subject.

No dependencies changed.

## Not touched

`.agentic-v2/`, the living system model, runtime, evaluation, release, confirmation, persistence, authority, earlier reviews, investigations and closeouts, and findings 1 to 9 of the fourth independent review.

## Invariants

Preserved. Recording and composition stay separate. A lead is not confirmed ownership. Nothing grants permission. Simulations stay labelled. The accepted case-first hierarchy, saved-work labelling, compatibility summaries, unsaved-edit distinction and optional engineering notes remain.

## Deviations

None from the plan's scope. Desktop composition, type hierarchy, interactive states and semantic status were refined within the accepted Case register character.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (178 tests) and `npm run build` passed.
- Token contrast of the main text pairs meets WCAG AA, including muted on page 6.45:1, muted on index 5.93:1, unresolved on page 5.25:1, confirmed on page 5.60:1, conflict on page 5.95:1, Production stamp on page 7.58:1 and Development stamp on page 8.80:1.
- Browser proof ran against the built app with a fresh store:
  - The company agent produced `TASK-1042-1` on *Midnight Avenue*. Reopening the case showed the saved task first, with permission still not granted.
  - An incomplete enquiry asked for the artist. *Low Tide Radio* reported that the directory did not respond, with Confirmed and Unresolved named in words.
  - A previous-cases specialist brief failed 9 of 10 because proposed use was missing. Customer notes passed 10 of 10. Unsaved edits were distinguished from the saved draft. Publication did not change the employee case. A rehearsed missing connection blocked deployment. Deployment installed Brief Builder v1. The employee saved `BRIEF-1042-1` beside the earlier task.
  - A 390-pixel layout kept the entrance, case register, case dossier, workbench and stacked evaluation comparison usable, with no page-level horizontal overflow. Keyboard focus showed a 2px ink outline.

## Remaining limitations

This is presentation only. The accepted residual engineering limitations of the local MVP remain as recorded. Source identifiers such as `REC-2210` stay visible because they are how a finding is traced to its record. Engineering notes remain optional and closed by default.

## Architecture

The living system model remains accurate. This work did not change operational architecture.
