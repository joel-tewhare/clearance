# Investigation: UX and information hierarchy

Work: clearance-mvp-ux
Status: complete
Related: [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [MVP plan](../plans/clearance-mvp.md), [Acceptance record](../closeouts/clearance-mvp-acceptance.md)
Supersedes: none

## Question

Where does the current Clearance interface make the operational journeys harder than they need to be, and how can a portfolio reviewer still see the engineering concepts without overwhelming the employee or solution developer?

## Evidence

The built application at `a5147cc` was run on a temporary store. Both original visitor journeys were walked in the browser, including a narrow 390-pixel layout. Source was used only to confirm labels already seen on screen. No product code, architecture, accepted residual engineering limitation, earlier review, investigation or closeout was changed.

The brief asks for two direct entrances, visible role and environment, a developer workbench with inspectable results, and an employee case file that puts the case first. Simulations and supported inputs should be labelled plainly. The plan asks that unresolved rights, simulated responses and failure reasons stay visible without requiring technical logs. Those requirements remain the test. This investigation does not reopen findings 1 to 9 of the fourth review.

### What already works

The entrance is short. Each card names the role, the environment and the next action. The case list is operational: recording, customer, and whether work has been saved. Role and environment stay in the header. Compose, Evaluate and Release appear in that order. A failed evaluation opens the failed example and shows that proposed use is missing. Passing examples stay collapsed. The assembled task, simulated response and platform checks sit behind disclosures. Publication does not change what the employee sees. A rehearsed missing connection blocks deployment and says the installed agents are unchanged. After deployment, both agents appear on the case. The specialist brief adds the customer’s proposed use. Saved work survives leaving and reopening the case. Permission remains not granted. An incomplete enquiry asks for the artist. A directory outage says the directory did not respond and does not invent a match. The reset dialog says what will be removed. Narrow layout remains usable, including the role switch and the investigation selector.

These are strengths to keep: uncertainty, refusal reasons, simulation labels, the distinction between a lead and confirmed ownership, and the employee’s ability to inspect sources.

### Established problems

**1. The case result repeats the same facts.** After investigating *Midnight Avenue*, the recording and composition appear on the finding cards, again in the proposed task, and again in Evidence consulted. The directory sentence appears in the proposal and again in the directory panel. The finding cards also carry the subtext “The recorded performance being sampled” and “The music and lyrics underneath it”. The employee can complete the task. The page asks them to read the same finding more than once before Save. This is the clearest operational density problem.

**2. Demonstration and engineering language sits in the operational path.** The enquiry help says “This demonstration understands one form” and invites the visitor to try leaving out the artist, naming an unlisted recording, or asking it to approve the sample. The company agent is labelled `company baseline`. The workbench shows `revision 1`, and a passed directory check says Development has its own connection, `sandbox-directory`. Installed agents show a truncated definition hash. Opening “How the AI response was checked” on the case shows `It proposes only “prepare-specialist-brief”` or the research-task equivalent. The evaluation table uses internal tokens such as `proposed` and `match`, and record identifiers such as `DEV-REC-2`. A portfolio reviewer can decode these. An employee or solution developer does not need them to finish the journey. Labelling the supported enquiry form is required by the brief. The demonstration-tour invitation is extra.

**3. The case hierarchy puts the latest run above the saved work.** After both handoffs were saved, a later incomplete enquiry became the first result on reopen: “More detail needed”, with the investigation list saying `nothing proposed`. The saved task and brief remained below, behind “Read it”. The case is still usable. The last experiment outranks the work the employee already confirmed. On a narrow screen that incomplete result is what remains after the enquiry form.

**4. After confirmation, the result still reads as a proposal.** Once `TASK-1042-1` was saved, the heading changed from “Ready for your review” to “Investigation result”, and the handoff was still labelled “Proposed research task”. The saved-work section is correct. The result above it does not yet read as completed work.

**5. The workbench is one long stack.** Compose, compatibility, evaluation and release share one page. After a draft is saved, six passed compatibility checks sit between the choices and the evaluation that decides usefulness. The failed-example table is the useful part. The compatibility list is honest, and the plan asks the visitor to distinguish a compatible configuration from a suitable one. The passed list still delays the next decision. The whole workbench, including Release and the installed hash, is visible as one scroll.

**6. Unsaved choices can sit beside results that still describe the saved draft.** After Previous cases was changed to Customer notes, the radios showed the new choice while the evaluation still said the 9 of 10 results described the saved draft. The save status did say evaluation uses the saved draft. The two statements are reconcilable. They are easy to misread.

### Portfolio reviewer

The engineering concepts are present: shared runtime, evaluation against examples, publish versus deploy, blocked deployment, evidence-linked findings, and independent response checks. They are mixed into the operational pages rather than offered as a separate inspection path. The reviewer can find them, but only by reading operational chrome, raw identifiers and JSON. The employee page already discloses “How the AI response was checked”. That is useful for trust. The raw assembled task is already on the developer evaluation, behind “Assembled task sent for inference”, which matches the plan’s inspectability requirement.

A separate engineering view, an optional inspection mode, or a short reviewer note could carry fingerprints, revisions, assembled tasks, connection identifiers and check stages. That is a product choice, not an established defect. Hiding simulation labels, uncertainty, or refusal reasons would weaken the demonstration.

### What is preference rather than defect

Whether the entrance should stay this spare, whether compatibility checks should collapse when they all pass, whether the employee should see response checks at all, whether the footer disclaimer should repeat on every page, and whether a reviewer needs a dedicated inspection mode are design choices. The established problems are the repeated case facts, the operational use of demonstration and engineering labels, and the case order that prefers the latest run over saved work.

The footer already labels the company, Production, AI responses, the directory and sign-in as simulated. Nearby “Simulated” badges on the directory and AI response do the same job at the point of evidence. Keeping both is honest. Removing either without a replacement would not be.

## Classification

Likely depth: Contractual. The journeys work. The remaining choices are presentation and product shape: how much supporting evidence stays on the operational page, and whether portfolio explanation belongs in the same interface. Those decisions need the owner before any plan or implementation. Meaningful UX choices are human-authored.

## Options

- Leave the interface as it is. The journeys can be completed. The density and language remain.
- Tighten the operational pages only: reduce repeated case facts, replace demonstration and engineering labels with role language, and put saved work where the employee can see it without first re-reading the latest experiment. Keep disclosures, simulation labels, uncertainty and refusal reasons.
- Do that tightening, and also add a bounded reviewer path for fingerprints, revisions, assembled tasks, connection identifiers and check stages, so the operational pages do not have to carry the portfolio explanation.

## Non-decisions

This document does not change the system model, the accepted residual engineering limitations, or the product. It does not choose an inspection mode, a copy rewrite, or a layout change. It does not authorise implementation. It does not treat findings as tickets.

## Conclusion

**Decide.** The operational journeys are completable and several honesty labels should stay. The established UX problems are repeated case evidence, demonstration and engineering language in the operational path, and a case hierarchy that prefers the latest run over saved work. A bounded improvement can address those without a new architecture. Whether portfolio explanation stays in the operational pages or moves to an optional reviewer path is a product decision.

Recommended bounded scope, if improvement is authorised:

- Keep simulation labels, permission status, uncertainty, refusal reasons, and the lead-versus-holder distinction.
- On the case, show each finding once, keep the evidence available by disclosure or source link, and put saved work where the employee can see it without first re-reading the latest experiment.
- Keep a plain statement of the supported enquiry form. Remove the demonstration-tour invitation from the employee path, or move it to a reviewer note.
- Replace operational labels such as `company baseline`, `revision 1`, definition hashes, `sandbox-directory` and `prepare-specialist-brief` with role language. Keep the underlying identifiers available to a reviewer if that path is chosen.
- Leave evaluation comparison, deployment checks and response checks available. Do not hide a failed example or a blocked deployment. Keep the assembled task inspectable for the developer.

Consequential decisions to return before implementation:

- Whether to leave the interface, tighten the operational pages, or also add a reviewer path.
- How much repeated case evidence remains visible versus disclosed.
- Whether demonstration-tour copy stays on the employee case.
- Whether engineering identifiers stay on operational pages.
- Whether saved work should outrank the latest investigation on reopen.
- Whether employee response checks stay visible.

Next: human decision on the UX scope and on whether portfolio explanation stays in the operational interface.
