# Review

Work: clearance-mvp-remediation-followup  
Status: complete  
Related: docs/briefs/clearance.md, docs/architecture/system-model.md, docs/plans/clearance-mvp-remediation-followup.md, docs/investigations/remediation-review-findings.md, docs/reviews/clearance-mvp-remediation.md, docs/closeouts/clearance-mvp-remediation-followup.md  
Supersedes: none

Reviewed: The complete uncommitted working-tree difference from `bda6a24`, including 33 modified files and 12 untracked files. The review concentrates on the follow-up, the earlier remediation it changes or relies upon, all ten findings of the remediation review, the additional deployment defect, the owner's directions, and the disclosed interpretations and proof.  
Branch / base: feat/clearance-mvp / bda6a24  
Governing contracts loaded: docs/briefs/clearance.md, docs/architecture/system-model.md, docs/plans/clearance-mvp.md, docs/plans/clearance-mvp-remediation.md, docs/plans/clearance-mvp-remediation-followup.md, docs/investigations/remediation-review-findings.md, docs/reviews/clearance-mvp.md, docs/reviews/clearance-mvp-remediation.md, docs/closeouts/clearance-mvp.md, docs/closeouts/clearance-mvp-remediation.md, docs/closeouts/clearance-mvp-remediation-followup.md, .agentic-v2/skills/review.md, .agentic-v2/methodology/workflow.md, .agentic-v2/methodology/human-authority.md, .agentic-v2/conventions/artefact-naming.md  
Existing proof: The follow-up closeout reports 161 passing tests, clean installation, typecheck, lint, build, upgrade and browser exercises. Independent targeted checks exercised the actual platform functions against disposable in-memory SQLite databases and the application’s React routes in jsdom with controlled response failures.  
Reviewer: Codex CLI / v2 review (read-only)

## Findings

### 1. Deployment can install after a newer evaluation has failed

**Claim** — The installation transaction rechecks resource readiness and the requirements fingerprint, but does not re-establish that the published version and its latest evaluation still qualify for installation.

**Evidence / location** — `server/platform/release.ts:239–257` reads the version and latest evaluation before the transaction. At `:319–339`, `isIntact(trx, version)` uses the previously loaded version object. `requirementsNow(trx)` establishes the current requirements, but the transaction never reads the latest evaluation again.

An independent exercise published a passing specialist brief, changed its Development customer note so the next evaluation would fail, and overlapped that evaluation with deployment. The observed database sequence was:

1. Deployment read the earlier passing evaluation.
2. The new evaluation committed nine passes out of ten.
3. Deployment began its installation transaction.
4. Deployment installed the version and recorded that all ten examples passed.

An immediate deployment check reported that there was no passing evaluation for the same definition.

Two further isolated exercises established related gaps:

- Changing the stored version definition after deployment loaded it allowed installation of the earlier definition under the changed version's identity.
- Removing a required result from a published evaluation still allowed deployment. Publication checks individual passing result membership at `release.ts:54–59`, while deployment relies on `latest.passed === latest.total`.

The permission-withdrawal regression at `server/regressions.test.ts:713–739` exercises a different dependency.

**Affected contract** — `docs/plans/clearance-mvp-remediation-followup.md:18,22,30`, `docs/architecture/system-model.md:43,49`, `docs/closeouts/clearance-mvp-remediation-followup.md:20`.

**Consequence** — Production can receive a version whose current evaluation evidence would reject deployment. The durable deployment record can also attest to an evaluation result that had already been superseded when installation began.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 2. Changing the case behind an example can preserve eligibility despite changing the result

**Claim** — The requirements fingerprint omits part of the required example's identity.

**Evidence / location** — `server/platform/evaluation.ts:22–34` fingerprints the example identifier, title, expectation, fixture, expected comparison and enquiry text. It omits `examples.case_id`. Execution at `:110–122` uses that reference to select the actual case and its evidence.

The baseline contains several Development cases with the same *Midnight Avenue* enquiry and different customer notes (`server/db/baseline.ts:557–575,638–687`).

An independent exercise evaluated a specialist brief using customer notes and obtained ten passes. It then changed only the `usable-handoff` example's case reference from `DEV-CASE-2` to `DEV-CASE-8`.

- The requirements fingerprint remained identical.
- The workbench reported that all ten examples passed and publication was permitted.
- Publication and deployment succeeded.
- Running the unchanged definition against the reassigned example produced nine passes.

The regressions at `server/regressions.test.ts:608–668` cover changed expectations and enquiry text, leaving this case reassignment untested.

**Affected contract** — The owner's direction concerning the current required evaluation contract. `docs/architecture/system-model.md:43,49`, `docs/plans/clearance-mvp-remediation-followup.md:22`, `docs/plans/clearance-mvp.md:54,57`.

**Consequence** — A changed required example can retain authority from an evaluation performed against another customer's case. This occurs through maintenance of the existing example records. It requires no new visitor-facing capability.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — high  
**Route hint** — `local-fix`

### 3. An evaluation can record requirements different from those it actually tested

**Claim** — Requirements are fingerprinted separately from the reads that supply execution and comparison inputs.

**Evidence / location** — `server/platform/evaluation.ts:110–141` obtains the requirements fingerprint, subsequently queries the examples, reads each case separately and eventually persists the earlier fingerprint. The transaction checks the demonstration and requesting session, but does not establish correspondence between the recorded requirements and the inputs that produced the results.

An independent exercise began with a stricter proposed-use requirement that the agent could not meet. It restored the original expectation between the requirements query and the query supplying examples to execution. The evaluation passed all ten examples against the original expectation. Restoring the stricter requirement afterwards made that evaluation eligible for publication.

The stored comparison showed the original proposed use. Publication succeeded under the stricter requirement. A fresh evaluation under that requirement produced nine passes.

**Affected contract** — `docs/plans/clearance-mvp-remediation-followup.md:22`, `docs/architecture/system-model.md:43,49`, `docs/closeouts/clearance-mvp-remediation-followup.md:24`.

**Consequence** — A maintained example can acquire passing evidence for an expectation that was never tested. The resulting evaluation remains internally inconsistent even after the concurrent maintenance has finished.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 4. Preserved proposal content can still contradict the run and bypass withdrawn directory permission

**Claim** — Confirmation validates the stored response and several derived fields, but trusts other preserved content that influences authority and the business record.

**Evidence / location** — `server/platform/casework.ts:165–173` decides whether directory permission matters from `proposal.content.lookup.status`. The authoritative stored run is loaded later at `:192–198`.

The comparison at `:199–215` covers recording, composition, leads, proposed use, open questions and handoff kind. It excludes the proposal's lookup and title. Confirmation copies the complete stored content into the handoff at `:265–274`.

An independent exercise obtained a genuine directory match and a pending research proposal. It changed the preserved proposal's lookup to `not_needed` and its title to a different recording, leaving the stored run and response intact. Production lookup permission was then withdrawn.

Confirmation succeeded. The saved handoff contained the changed title, a statement that the directory had not been consulted, and a lead citing `DIR-5517`.

This exercise uses an inconsistent preserved record, analogous to the content-mismatch regression at `server/regressions.test.ts:565–606`. The ordinary seeded provider does not produce that inconsistency.

**Affected contract** — `docs/architecture/system-model.md:47,49,55`, `docs/plans/clearance-mvp-remediation.md:30,32`, `docs/plans/clearance-mvp-remediation-followup.md:21,30`.

**Consequence** — Preserved proposal content can determine whether a current permission check applies. A proposal whose run actually consulted the directory can be confirmed after permission withdrawal, and the resulting work can misrepresent what was reviewed.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — high  
**Route hint** — `local-fix`

### 5. A failed workbench reread can present an obsolete pass or installation as current

**Claim** — The workbench suppresses some stale empty-state messages, while continuing to display consequential release and evaluation assertions from its previous copy.

**Evidence / location** — `client/components/Workbench.tsx:35–62` retains the previous view following a failed reread. `EvaluationPanel.tsx:38–49,112–118` selects results from that view even when evaluation returned newer evidence. `ReleasePanel.tsx:55–70,93–135,151–181` continues to display eligibility, installed versions and available operations from the retained view.

Independent route exercises established three outcomes:

- After a successful publication and failed reread, the database contained v1. The page still said the draft could be published and left **Publish saved draft** enabled.
- After a successful deployment and failed reread, the page said version 1 was installed. Its **Installed in Production now** section listed only the company baseline, and the visitor version still offered **Deploy to Production**.
- After a ten-pass evaluation was followed by a nine-pass evaluation whose response arrived successfully but whose workbench reread failed, the page continued to show ten passes and publication eligibility.

The out-of-date notice was present. The regression at `client/uncertainty.test.tsx:310–319` exercises an initially empty workbench following a draft save.

**Affected contract** — `docs/architecture/system-model.md:41`, `docs/plans/clearance-mvp-remediation-followup.md:19`, `docs/closeouts/clearance-mvp-remediation-followup.md:21`.

**Consequence** — A developer can see a superseded passing result presented as current, receive contradictory installation information, or attempt an operation that the server has already completed or would refuse.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 6. Case reconciliation can restore a pending proposal after its confirmation was established

**Claim** — The case page's retained mutation responses can override newer saved state during a later refresh failure. Other case-level assertions also remain independent of reconciliation.

**Evidence / location** — `client/components/CaseFile.tsx:38–64,76–81` accumulates returned runs and saved work. During later fetches or failures, it prefers those retained runs over matching runs in the case response. A successful reread does not retire the older returned copy.

An independent route exercise followed this sequence:

1. Investigate and receive a pending proposal.
2. Confirm it, lose the confirmation response and successfully reread the case.
3. Observe `TASK-1042-1` and the confirmed status.
4. Investigate again and fail the subsequent case reread.
5. Select the earlier investigation.

The page still contained the saved task. The earlier investigation was now listed as awaiting review, showed an unknown save status and offered both **Save research task** and **Decline**.

Separate exercises established that:

- A lost investigation response followed by a successful case reread displayed the newly persisted investigation alongside “We can’t tell whether this was saved” (`CaseFile.tsx:104–113,202–207`).
- A successful first investigation followed by a failed reread displayed its findings alongside “No activity yet” (`:277–280`).
- With multiple investigations, the selector continues to describe cached pending proposals as awaiting review during a failed reread (`:209–226`).

**Affected contract** — `docs/architecture/system-model.md:41,47`, `docs/plans/clearance-mvp-remediation-followup.md:19`, `docs/closeouts/clearance-mvp-remediation-followup.md:21,54`.

**Consequence** — An employee can lose an already-established confirmation status and be invited to act again on completed work. Server idempotency protects the handoff, but the displayed account of the case is unreliable.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 7. A failed session reread leaves the previous privileged page visible

**Claim** — Session reconciliation depends on eventually obtaining a successful session response. When that read also fails, the page continues to present the previous identity and its work as current.

**Evidence / location** — `client/hooks/useSession.ts:31–43` attempts a direct session reread and falls back to query invalidation. `client/components/Layout.tsx:12–25,65–74` renders the cached persona and outlet when the session query has errored. `RequireRole.tsx:7–15` continues to accept cached session data.

An independent route exercise opened a developer workbench with a passing evaluation, committed reset, lost its reply and failed the session rereads. The database contained zero drafts.

The page displayed a generic error alongside the developer identity, **Draft saved**, ten passing examples and publication eligibility. The failure had not removed the old demonstration from view.

The reset tests at `client/uncertainty.test.tsx:232–249` allow the subsequent session retrieval to succeed.

**Affected contract** — `docs/plans/clearance-mvp.md:26,45`, `docs/plans/clearance-mvp-remediation-followup.md:19`, `docs/architecture/system-model.md:37,41`.

**Consequence** — Following a reset or role change, privileged information and operations belonging to an ended session can remain visible. The server's transactional enforcement limits subsequent writes, but the client still misrepresents the visitor's active context.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 8. Reset recovery mistakes an absent session for proof of reset and can leave the confirmation dialog open

**Claim** — An absent persona does not establish that reset happened. The recovery path also detaches the callback responsible for closing the dialog.

**Evidence / location** — Reset expressly needs no role (`docs/architecture/system-model.md:35`). `client/hooks/useSession.ts:80–87` treats any successful reread with no persona as evidence that reset completed.

`reset.reset()` detaches the mutation observer before its error notification. The dialog's close callback is supplied through the mutation-specific `onSettled` at `client/components/Layout.tsx:114–117`. The installed query library's `MutationObserver.reset` removes the observer (`node_modules/@tanstack/query-core/src/mutationObserver.ts:188–195`).

Independent route exercises established that:

- With saved work and no active browser session, an unsent reset followed by a successful session reread removed the uncertainty message. The draft remained in the database.
- With an active developer, a committed reset whose reply was lost returned to the entrance and cleared the persona, but the reset dialog's `open` property remained true.

The latter exercise used the same dialog behaviour model as `client/uncertainty.test.tsx:49–54`. The existing reset assertions inspect underlying page text without checking dialog closure.

**Affected contract** — `docs/architecture/system-model.md:35,41`, `docs/plans/clearance-mvp-remediation-followup.md:19,37`, `docs/closeouts/clearance-mvp-remediation-followup.md:56`.

**Consequence** — A visitor can receive no warning that an attempted reset never reached the server. Following an actual reset, the destructive confirmation dialog can remain active over the recovered entrance.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — medium  
**Route hint** — `local-fix`

### 9. Missing resources can make an earlier definition appear current again

**Claim** — The fallback for readable history can assign the current-draft label to results whose revisions are known to differ.

**Evidence / location** — `server/platform/release.ts:94–110` and `server/platform/evaluation.ts:188–202` use the latest evaluation matching name, supplementary source and handoff when the draft cannot resolve. This omits the other behaviour-defining revisions.

An independent exercise evaluated a specialist brief, introduced an available second prompt revision and observed the earlier evaluation correctly marked `current: false`. Removing the current specialist workflow then changed that evaluation to `current: true`, although the workbench still advertised prompt revision two.

`client/components/EvaluationPanel.tsx:112–118` describes such results as belonging to the saved draft.

The missing-resource tests at `server/regressions.test.ts:537–563` explicitly expect `current: true` when the original choices remain, but do not combine an unavailable resource with a different revision of another dependency.

**Affected contract** — `docs/architecture/system-model.md:41,43,45`, `docs/plans/clearance-mvp-remediation-followup.md:20,22`.

**Consequence** — Historical evidence remains readable, but the developer can be told that it describes a definition whose applicable prompt was never evaluated. Actual publication remains blocked while the draft is unresolved.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — medium  
**Route hint** — `local-fix`

### 10. The recorded regression-failure count exceeds the client tests present in the repository

**Claim** — The durable account of the before-fix client regression evidence cannot be reconciled with the delivered test files.

**Evidence / location** — `docs/closeouts/clearance-mvp-remediation-followup.md:48` says 45 client tests failed before any fix.

`client/uncertainty.test.tsx` defines 16 cases after expanding its parameterised tests. The earlier `client/components/RunResult.test.tsx` defines eight. These are the only client test files present.

The investigation says 45 of the reproduction tests failed, encompassing both server and client evidence. It does not establish 45 distinct client failures.

**Affected contract** — `docs/plans/clearance-mvp-remediation-followup.md:34–38`, `docs/investigations/remediation-review-findings.md`, `docs/closeouts/clearance-mvp-remediation-followup.md:47–49`.

**Consequence** — The closeout overstates or misattributes the client regression evidence. The repository cannot establish that particular failure count or its distribution across the two suites.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — low  
**Route hint** — `investigate`

## Residual / exclusions

### Assessment of the ten remediation-review findings

The earlier review established specific observations, risks and uncertainties. The subsequent investigation reports additional reproductions and broader affected paths. Those later claims have been assessed separately against the delivered implementation.

| Earlier finding | Assessment | Evidence and qualification |
|---|---|---|
| 1. Role selection crossing reset | Resolved for the reported overlap | `session.ts:61–85` captures and compares the demonstration identity before inserting the session. The reset matrix now includes role selection and inspects `sessions`. An independent interruption at persona lookup produced `demonstration_reset` and zero remaining sessions. |
| 2. Contradictory case refresh | Partially resolved | The original successful-confirmation and failed-reread combination is addressed through returned handoff data. The real-route tests also cover decline, investigation, lost confirmation and the case list. Finding 6 establishes further contradictory states. |
| 3. Role and reset reconciliation | Partially resolved | The entrance, mismatch screen and header now report role errors. Unknown outcomes initiate session retrieval. Findings 7 and 8 qualify the recovery behaviour and reset evidence. |
| 4. Missing current resource hides history | Resolved for access and recovery | `draft.ts:23–53` preserves unresolved choices, and `views.ts:156–207` tolerates missing resources. Historical results remain accessible. Finding 9 concerns the accuracy of their current-definition label. |
| 5. Malformed preserved proposal | Partially resolved | `casework.ts:190–215` reruns `checkResponse`, rejects obsolete questions and compares several derived fields. The original malformed open-question example is covered. Finding 4 establishes an additional preserved-content authority gap. |
| 6. Changed required examples | Partially resolved | New evaluations store a requirements fingerprint and historical titles and expectations. Same-identifier expectation and enquiry changes are covered. Findings 1–3 establish remaining release-evidence gaps. |
| 7. Older available resource bypass | Resolved for the reviewed availability conditions | `definitions.ts:175–247` requires current availability for sources and the operation, and both pinned and current availability for instructions, prompt and workflow. The expanded regressions exercise release, execution and pending work. |
| 8. Workbench uncertainty survives reconciliation | Partially resolved | Matching saved choices and newly persisted evaluation, version and deployment records retire the tested uncertainty messages. Finding 5 establishes the remaining failed-reread problem. |
| 9. Confirmation after session replacement | Resolved for privileged business writes examined | `activeActor` carries the requesting session identifier. `inDemonstration` verifies that session and role transactionally. The investigation's broader categories of writes and refusal records use the same guard. |
| 10. Missing original browser journeys | Addressed by the new closeout | The follow-up reports both original journeys on the final build, including the failed-to-corrected specialist evaluation and saved brief alongside the original task. The earlier review established missing documentation. The later investigation separately reports that the journeys had not been run on the previous build. |

### Additional deployment defect established by the investigation

The previous review did not report the permission-withdrawal race. The investigation separately established it and recorded that it predated the remediation.

The follow-up now performs `checkReadiness` within the installation transaction (`server/platform/release.ts:319–339`). The regression at `server/regressions.test.ts:713–739` varies the withdrawal position and uses a database trigger to detect installation after withdrawal.

An independent exercise withdrew Production directory permission during deployment. Deployment returned `changed_during_deployment`, leaving only the company baseline installed.

This supports the specific permission correction. Finding 1 establishes why the broader claim that version and evaluation are checked again inside the transaction remains unsupported.

### Assessment of the owner's directions

| Direction | Assessment |
|---|---|
| Evaluation evidence applicable to the exact definition and current required contract | Partially satisfied. Exact definition fingerprinting remains intact, and changes to several example fields invalidate eligibility. Case reassignment, inconsistent evaluation inputs and deployment's use of earlier evidence remain consequential gaps. |
| Historical resource revisions remain inspectable without bypassing current availability | Substantially satisfied. Historical definition loading is separate from readiness. An older available pin cannot substitute for a withdrawn current revision. The retained directory-lead exception follows the earlier accepted distinction between availability and permission. Finding 9 concerns historical labelling. |
| Requesting session remains active and authorised at commitment | Satisfied for the examined privileged business writes. The session identifier and role are checked within the writing transaction. Session replacement, reset and permission availability remain distinct conditions. |
| Preserved evidence and pending proposals retain no unearned operational authority | Partially satisfied. Legacy evaluations without requirements cannot qualify release, and stored responses are rechecked. Findings 1–4 qualify the broader preservation and authority claims. |

### Assessment of the follow-up closeout's interpretations

**Fresh passing evaluation of an already-published definition.** Consistent with the owner's direction and the existing uniqueness constraint on published fingerprints. The latest matching evaluation can establish present qualification without creating a duplicate version. `server/regressions.test.ts:642–653` covers this sequence. Finding 1 concerns whether that qualification is still established at installation.

**Evaluations predating recorded requirements.** The additive migration leaves their requirements absent. An independent in-memory upgrade exercise preserved an earlier evaluation, published version and pending proposal. The earlier evaluation was marked inapplicable, deployment was blocked, the valid pending proposal was confirmed, and a fresh passing evaluation subsequently allowed deployment.

The fallback to current titles and expectations for legacy results is accurately disclosed. Original descriptions that were never retained cannot be recovered from these columns. The release refusal still states that the required examples changed (`release.ts:76–79,273–275`), including when applicability is unknown solely because the evidence predates the migration. The evaluation-panel wording correction improves that distinction in one place.

**Lost role-change reply.** The distinction between a received cookie with an unread body and a completely lost response is supported by the client tests. A completely lost response leaves the browser unable to present the newly issued session identifier. The server has nevertheless created that session (`session.ts:78–88`). The closeout's statement that there is no active session is accurate for the browser's subsequent authenticated context, but does not describe the complete database state.

**Saving again after an unknown confirmation.** Consistent with the existing per-proposal idempotency rule. The confirmed-proposal path, transactional handoff insertion and unique proposal reference support exactly one saved handoff. The retry test independently inspects the handoff count. Finding 6 concerns the presentation of the proposal after its outcome is known.

### Assessment of the disclosed corrections

- The revised role-change assertion distinguishes an offered persona from the active identity in the header. That correction is justified. It retains the relevant behavioural check.
- The evaluation-panel wording avoids asserting that requirements definitely changed when legacy evidence lacks a requirements record. The correction is directionally accurate, subject to the remaining release refusal wording and finding 9.
- The corrections concerning the earlier missing demonstration check, misleading saved-state presentation and missing-current-resource failures are supported by the earlier review and subsequent investigation.
- The earlier review identified an absence of documented browser proof. Its finding expressly left open whether execution or documentation was missing. The later investigation and closeout supply the additional claim that the exercises had not occurred.
- The investigation's broader application of session replacement to all nine tested categories of privileged writes and refusal records is reflected in the delivered regression matrix. That breadth was established after the earlier confirmation-specific review finding.

### Proof strength and limitations

**Commitment.** `server/regressions.test.ts:82–246` covers draft saving, evaluation, publication, deployment, investigation, confirmation, decline, denied access and refused publication. The reset matrix additionally covers role selection. The session-ending tests use database triggers to detect committed late writes. The reset tests inspect final persisted state directly. Both matrices sample the first 40 query positions and then advance by 37. The closeout's description of successive query positions should be understood within that sampling boundary.

The session test requires at least one 401 response for each operation category. The reset matrix establishes the resulting database state without asserting every individual operation's refusal response.

Choosing a role is deliberately treated as an operation that requires no existing persona. It checks demonstration continuity but does not require an earlier session to remain active. An independent exercise confirmed that role selection can still create a session after the supplied previous session ends, while a privileged draft save using the ended session is refused. The living model qualifies its session requirement with “where it acts for a role” (`system-model.md:39`). This review applies that distinction to initial role selection and does not infer a new identity policy for competing role selections.

**Resource coverage.** The expanded availability tests exercise representative sources, both workflow families, instruction and prompt pins, and the directory operation. The missing-current-revision tests directly cover four resources. The shared resource-resolution paths provide additional support for the others. The tests establish substantially stronger coverage than the earlier single-row availability exercise.

**Client evidence.** The route-level tests use real application routes and the Express server with controlled network behaviour. This addresses the earlier stand-in component limitation. Their assertions concentrate on immediate outcomes. The independent exercises above additionally examined repeated operations, previously populated views, failed session recovery and dialog state.

**Upgrade.** The requirements migration adds nullable columns without rewriting existing business records. The independent upgrade exercise supports the disclosed migration behaviour. The automated file-based upgrade test in `server/foundation.test.ts:133–151` principally exercises the earlier demonstration migration. It does not independently establish all the follow-up requirements-migration claims.

**Browser journeys.** The follow-up closeout supplies the previously missing task, corrected specialist evaluation, rename and restoration, publication, blocked rehearsal, deployment and saved specialist brief sequence. It also records the requested uncertain-outcome scenarios. The original browser contract additionally names refresh and explicit read-back. The follow-up account provides less detail about those observations than the first closeout. No independent browser trace or separate execution report was present. The jsdom exercises in this review do not establish full-browser behaviour.

**Reported commands.** Installation, typecheck, lint, the complete test suite and build were treated as existing evidence. They were not mechanically repeated. The reported before-fix failure counts were not independently reconstructed.

### Scope and review boundaries

The implementation remains within the local simulated Contractual MVP. No manifest or lockfile movement, live provider, external business operation, replacement authentication system or new product screen was found in the reviewed delta.

Ordinary Review is insufficient to establish security assurance for the changed session binding, local request boundary, preserved untrusted responses and employee-confirmed business writes. Finding 4 identifies a concrete authority consequence within that boundary. No security audit, production-readiness assessment, dependency advisory investigation or accessibility conformance review was performed.

The review skill's referenced `.agentic-v2/investigations/v2-external-code-review.md` was absent. Its cited workflow, human-authority and artefact-naming documents were available and loaded.

All independent exercises used disposable in-memory state. No repository file or visitor database was modified.

## Unresolved disposition

human not yet decided