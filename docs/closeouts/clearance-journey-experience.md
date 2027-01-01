# Closeout: Clearance remaining journey experience

Work: clearance-journey-experience
Status: complete
Related: [Remaining journey experience investigation](../investigations/remaining-journey-experience.md), [Homepage closeout](clearance-homepage.md), [DESIGN.md](../../DESIGN.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md)
Supersedes: none

## Shipped

The remaining journeys now follow the accepted homepage direction at the lightest content and hierarchy depth. Headings still name the workspace. Operational sentences say what happened. Engineering notes stay inspectable and quieter than the task.

- Operational pages keep the named environment stamp, and the role line now reads as the persona and title.
- The Microsoft-connection sentence stays on the homepage. Operational pages name the simulated company data, AI responses, rights-holder directory and sign-in, and keep Production fictional.
- Leftover `Case sheet`, `Development sheet` and `Sheet` labels are gone. The workbench index keeps Request, Compose, Evaluate and Release, without a `Specification` heading.
- Empty, pending, declined and saved-investigation sentences no longer introduce a proposal early or restate saved work. After confirmation, the investigation result names the saved reference and keeps evidence, checks and notes.
- Evaluation `What happened` is derived from that example’s pass or fail and unmet comparisons. A failed specialist-brief example reports the observed proposed-use comparison, not employee review language.
- The missing-connection control remains, labelled `Test deployment without a connection`, with the simulated effect stated beside it. Installation now says the named version is installed and employees can use it. The deployment record still shows the Production read-back.
- Enquiry-form position and case-list composition are unchanged.

No dependencies changed.

## Not touched

`.agentic-v2/`, the living system model, `DESIGN.md`, Press sheet tokens and layout, the accepted homepage, runtime evaluation and release behaviour, confirmation, persistence, authority, earlier reviews, investigations and closeouts, and findings 1 to 9 of the fourth independent review.

## Invariants

Preserved. Both visitor journeys remain. Role and environment behaviour is unchanged. Simulations stay labelled. Permission stays ungranted. Reset still needs confirmation and still belongs to the visitor. Engineering notes remain on the case, investigation, draft, example and release, including identifiers, fingerprints, revisions, assembled tasks and Microsoft mappings.

## Deviations

None from the accepted Option 2 scope and the remaining decisions. The header keeps the environment stamp required by `DESIGN.md`, then names the persona and title.

## Proof

- `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (178 tests) and `npm run build` passed.
- Browser proof ran against the built app on a fresh store:
  - The homepage still showed the accepted heading, introduction, two equal choices and Microsoft-connection disclosure, with no navbar or reset control, at 1440×900 and 390×844. The narrow layout had no page-level horizontal overflow.
  - `Open case files` entered Tomás Reid’s Production cases. The header read `production` and `Tomás Reid, rights researcher`. The empty case said `Nothing has been saved yet.` Investigating *Midnight Avenue* showed the open-questions sentence. Saving produced `TASK-1042-1` and `Saved as TASK-1042-1. The enquiry is still unresolved.` An incomplete enquiry asked for the artist. A later decline said `You declined this proposal. Nothing was saved.`
  - Switching to Priya Raman showed `development` and `Priya Raman, solution developer`. The workbench index had no `Specification` heading. Compose used `the rights register and the clearance procedure`. A previous-cases specialist brief passed 9 of 10. The failed example said `Proposed use in the brief was not met: expected A one-bar drum loop in an instrumental released online, observed None.` Customer notes then passed 10 of 10. `Test deployment without a connection` left Production unchanged and labelled the missing connection as simulated. Deployment said `Brief Builder v1 is installed. Employees can now use it.` The deployment record showed `Read back. Production’s active definition matches v1.`
  - Tomás then used Brief Builder v1, saved `BRIEF-1042-1` beside the earlier research task, and permission remained not granted.
  - From an operational page, `Reset demonstration` opened the existing confirmation. `Keep my work` left the work in place. `Reset everything` restored the homepage.
  - The case and workbench remained usable at 390 pixels, with no page-level horizontal overflow and no leftover sheet or Specification labels.

## Remaining limitations

This is presentation and content only. The accepted residual engineering limitations of the local MVP remain as recorded. Enquiry-form position and case-list row stretch were retained by decision.

## Architecture

The living system model remains accurate. This work did not change operational architecture.
