# Investigation: remaining journey experience

Work: remaining-journey-experience
Status: complete
Related: [Homepage closeout](../closeouts/clearance-homepage.md), [DESIGN.md](../../DESIGN.md), [Product brief](../briefs/clearance.md), [UX investigation](ux-information-hierarchy.md), [UX closeout](../closeouts/clearance-mvp-ux.md), [Design fundamentals investigation](design-fundamentals.md)
Supersedes: none

## Question

Can the accepted homepage experience direction be applied to the remaining Clearance journeys, without treating the homepage as a layout template and without reopening Press sheet, capabilities, authority or residual engineering limitations?

## Evidence

The development app at `http://localhost:5173` was walked as a first-time visitor after the accepted homepage refinement. Both original journeys were completed: Tomás Reid investigated *Midnight Avenue*, saved `TASK-1042-1`, met an incomplete enquiry, a directory outage, a declined proposal and a refused approval request; Priya Raman composed Brief Builder, saw a previous-cases specialist brief fail 9 of 10, distinguished unsaved edits, passed 10 of 10 with customer notes, published v1, rehearsed a blocked deployment and deployed; Tomás then used Brief Builder v1 and saved `BRIEF-1042-1` beside the earlier task. Narrow 390-pixel layouts of the case and workbench were inspected. Source was used only to confirm wording already seen, and for uncertain-outcome messages that this walkthrough did not induce. No product code, `DESIGN.md`, system model, residual finding or methodology file was changed.

The homepage closeout is the accepted reference: the application should feel like a usable tool; headings should name the workspace; introductions should orient; actions should say what the person will do; engineering explanation should stay inspectable and quiet. The earlier UX work already moved identifiers into engineering notes, put saved work first on reopen, and kept permission, uncertainty and simulation visible. Those gains remain.

### What already works

The journeys are completable and mostly speak in role language. The case list names the recording, customer and saved-work count. Permission stays visible and ungranted. Findings are a scannable table with Confirmed and Unresolved in words. Directory unavailability says the directory did not respond. An incomplete enquiry asks for the artist. A refused approval says the agent cannot grant permission. Save and Decline state that confirmation records internal work and contacts no one. After confirmation, saved work is labelled as saved. The developer can inspect instructions, the task prompt, compatibility, evaluation comparisons, assembled tasks and response checks. Unsaved edits are distinguished from the saved draft. Publication does not change the employee case. A blocked deployment says Production agents are unchanged. After deployment, both agents appear on the case, and the specialist brief includes the customer’s proposed use. Reset still asks for confirmation. Role mismatch is clear. Narrow layouts remain usable, with no page-level horizontal overflow.

These should be retained: findings tables, permission statements, simulation labels beside evidence, evaluation comparisons, failed-example opening, instruction and prompt disclosures, unsaved-edit warnings, publish-versus-deploy distinction, and the confirmed reset dialog.

### Shared chrome

**Header role line.** Current: `production` stamp, then `environment, as Tomás Reid, rights researcher`. Concern: the line is assembled from leftover words. A researcher needs to know who they are and where the work happens. Proposed: `Production · Tomás Reid, rights researcher`. Same pattern for Development. Content refinement.

**Sheet labels.** Current: `Case sheet`, `Development sheet`, and on a missing page `Sheet`. Concern: the homepage removed the equivalent `Rights research sheet` label because it named the artefact, not the task. Proposed: remove these labels. The page heading already names the workspace. Content refinement.

**Footer.** Current operational footer: `A local demonstration. The company, its records and its “Production” environment are fictional. AI responses, the rights-holder directory and sign-in are simulated.` Homepage: `An independent portfolio project. Company data, AI responses, external services and sign-in are simulated. No Microsoft connection is required.` Concern: the two disclosures now describe the same simulation in different voices. Proposed operational footer: `Company data, AI responses, the rights-holder directory and sign-in are simulated. Production is a fictional company environment.` Keep Production named on operational pages. Content refinement. Whether the homepage sentence `No Microsoft connection is required` should also appear on every operational page is a human preference.

**Navigation.** `Cases`, `Workbench`, `Switch to Tomás Reid` and `All enquiries` are predictable. Retain.

### Use an Agent

**Case list.** `Open sample enquiries` identifies the workspace. Rows are operational. The saved-work count sits at the far edge of a wide row, which the design-fundamentals critique already recorded. Presentation preference, not a journey blocker.

**Empty case.** The recording title is the right heading. Permission is the right first operational fact. Empty saved work currently says `Nothing has been saved. Confirming a proposal saves it here.` That introduces “proposal” before any investigation. Proposed: `Nothing has been saved yet.` Content refinement.

**Pending proposal.** `Ready for your review` is the right task heading. The findings table, leads, directory result, unanswered questions, `Save research task` and `Decline` should stay. Supporting sentence current: `Some of this is still unknown. The proposal below says what, so the next person does not have to rediscover it.` Proposed: `Some of this is still unknown. The open questions below should stay with the work.` Content refinement.

**After save.** Saved work appears first, which should stay. The investigation result then repeats the same handoff and says `The saved research task is listed with the work on this case.` and twice `Saved on this case. The enquiry itself is still unresolved.` Concern: the researcher is asked to reread completed work. Proposed: keep the saved item at the top; in the investigation result, say `Saved as TASK-1042-1. The enquiry is still unresolved.` and keep evidence, response checks and engineering notes. Content and presentation refinement.

**Decline.** `You declined this. Nothing was saved.` is clear. After decline, the result still uses the pending-review sentence about the proposal below. Proposed declined heading support: `You declined this proposal. Nothing was saved.` Content refinement.

**History and investigation selector.** History is readable. The selector uses `nothing proposed` and `awaiting your review`. Proposed: `no work proposed` and keep `awaiting your review`. Content refinement.

**Later incomplete result on reopen.** The incomplete enquiry remains available below the form. That honesty should stay. It does not outrank saved work.

### Build an Agent

**Workbench heading.** `Agent workbench` identifies the workspace. The licensing request orients the developer and should stay. Index label `Specification` names a document, while the page is a workbench. Proposed index heading: `Workbench`. Content refinement. Whether the cobalt rail needs a heading at all is a presentation preference.

**Compose.** Choices are clear. Current shared-resource line: `Every agent also consults the rights register, the clearance procedure.` Proposed: `Every agent also consults the rights register and the clearance procedure.` Content refinement.

**Save and compatibility.** `Draft saved. Employees cannot see it.` is clear. `All 6 compatibility checks passed. Whether the draft is any use is what evaluation tests.` keeps the accepted distinction. Expanded checks are in role language. Retain.

**Evaluate.** The comparison table is the strongest record on the page. Failed examples open. Current evaluation introduction is long and arrives before the first save. Proposed: `Evaluate the saved draft against 10 Development examples. Every example must pass before this draft can be published. Compatibility only asks whether the draft can run.` Content refinement.

**Failed example “What happened”.** Current: `What happened: Some of this is still unknown. The proposal below says what, so the next person does not have to rediscover it.` That sentence belongs to employee review. On a failed specialist-brief example, the useful fact is already in the table: proposed use is `None`. Proposed: `What happened: The brief was prepared, but the customer’s proposed use was not found in the evidence this draft consulted.` Content refinement.

**Unsaved edits and earlier results.** Current warnings are clear and should stay.

**Release.** Publish and deploy are distinct. Current install confirmation: `Version 1 is installed. Production was read back and matches it.` Proposed: `Brief Builder v1 is installed. Employees can now use it.` Content refinement.

**Rehearse a missing connection.** The blocked result is honest. The control label is demonstration language on an otherwise operational release step. Proposed label: `Try deployment without a Production connection`. Whether this rehearsal control should remain visible on the developer’s release step is a human product decision. The blocked-deployment honesty must stay either way.

### Return to the employee

Brief Builder v1 appears with `Consults customer notes, prepares a specialist brief`. The proposed brief includes the customer’s use. Saving it leaves the earlier research task in place. Permission remains not granted. Retain.

### Engineering notes

Notes remain closed, labelled and quieter than the task. Identifiers, fingerprints, revisions, assembled tasks and Microsoft mappings belong there. Several notes reopen operational facts already on the page, such as permission never being granted and publication not changing Production. Proposed: keep identifiers, mappings and inspectable artefacts; drop sentences that only repeat the surrounding operational page. Content refinement. Developer notes should keep their technical substance.

### Narrow screens

The case and workbench remain usable at 390 pixels. The stacked index arrives before the case or specification, which `DESIGN.md` already requires. Retain.

### Uncertain outcomes

This walkthrough did not induce a failed save or reset. The existing uncertain-change title is `We can’t tell whether this was saved`, with `This page could not be refreshed, so it may be out of date.` Those messages stay honest. Retain.

## Classification

Likely depth: Traced for this investigation; any accepted refinement would be Local presentation and content work. It does not change runtime, evaluation, release, confirmation, persistence or the living system model. Meaningful UX choices remain human-authored.

## Options

1. Leave the remaining journeys as they are. They are completable, and the earlier UX pass already removed the densest engineering labels.
2. Apply a bounded content and hierarchy refinement: remove leftover sheet labels, naturalise the header and a few operational sentences, stop restating saved work, and keep engineering notes for identifiers and mappings.
3. Do that refinement, and also reconsider demonstration controls and page composition, such as the rehearsal button and the position of the enquiry form.

## Non-decisions

This investigation does not authorise implementation. It does not reopen Press sheet, the accepted homepage, residual findings 1 to 9, or the methodology. It does not choose among the options. Findings are not tickets.

## Conclusion

**Decide.** The remaining journeys already work as operational tools in the places the earlier UX pass touched. The homepage direction now makes leftover sheet labels, demonstration wording, repeated saved work and a few role-mismatched sentences more visible. A bounded refinement can address those without a new product or visual direction.

Recommended bounded scope, if approved:

- Remove `Case sheet`, `Development sheet` and `Sheet`.
- Make the header role line read as role and environment.
- Align operational simulation disclosure with the homepage, while keeping Production named.
- Shorten empty, pending, declined and saved-investigation sentences that repeat or arrive early.
- After confirmation, stop restating the saved handoff in the investigation result.
- Fit evaluation “What happened” copy to the developer’s task.
- Replace install confirmation that talks about reading Production back.
- Keep engineering notes, and stop using them to repeat the surrounding page.
- Retain findings, permission, uncertainty, evaluation comparisons, instructions, prompts, authority and reset confirmation.

Human decisions still needed:

- Whether operational pages should reuse the homepage Microsoft-connection sentence.
- Whether `Rehearse a missing connection` stays on the release step, and under what label.
- Whether enquiry-form position and case-list row stretch should be revisited.
- Whether the workbench index needs the heading `Specification`.

Next: human decision on the refinement scope.
