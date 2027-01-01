# Review

Work: clearance-mvp-invariant-enforcement  
Status: complete  
Related: docs/briefs/clearance.md, docs/architecture/system-model.md, docs/plans/clearance-mvp-invariant-enforcement.md, docs/investigations/followup-review-findings.md, docs/reviews/clearance-mvp-remediation-followup.md, docs/closeouts/clearance-mvp-invariant-enforcement.md  
Supersedes: none

Reviewed: The complete uncommitted working-tree difference from `59606b2`, including all 14 modified files and three untracked files. The review covers the ten follow-up findings, the subsequently established customer-note gap, the owner's directions, shared enforcement mechanisms, disclosed interpretations and verification evidence.  
Branch / base: feat/clearance-mvp / 59606b2  
Governing contracts loaded: docs/briefs/clearance.md, docs/architecture/system-model.md, docs/plans/clearance-mvp.md, docs/plans/clearance-mvp-remediation.md, docs/plans/clearance-mvp-remediation-followup.md, docs/plans/clearance-mvp-invariant-enforcement.md, docs/investigations/remediation-review-findings.md, docs/investigations/followup-review-findings.md, docs/reviews/clearance-mvp.md, docs/reviews/clearance-mvp-remediation.md, docs/reviews/clearance-mvp-remediation-followup.md, docs/closeouts/clearance-mvp.md, docs/closeouts/clearance-mvp-remediation.md, docs/closeouts/clearance-mvp-remediation-followup.md, docs/closeouts/clearance-mvp-invariant-enforcement.md, .agentic-v2/skills/review.md, .agentic-v2/methodology/workflow.md, .agentic-v2/methodology/human-authority.md, .agentic-v2/conventions/artefact-naming.md  
Existing proof: The implementing closeout reports 178 passing tests, clean installation, typecheck, lint, build, upgrade and browser exercises. Independent targeted checks exercised platform functions against disposable in-memory SQLite stores, selected implementation modules from `59606b2`, and the application's React routes in jsdom with controlled response failures and scheduling.  
Reviewer: Codex CLI / v2 review (read-only)

## Findings

### 1. Development directory evidence can change without ending release eligibility

**Claim** — The new evaluation contract excludes directory evidence and lookup outcomes that the runtime supplies to inference and that required examples explicitly assess.

**Evidence / location** — `server/platform/evaluation.ts:47–85` constructs the contract using `retrieveEvidence` and `evidenceHash`. The latter deliberately excludes directory results for operational proposals (`server/platform/evidence.ts:106–112`).

The runtime separately obtains the directory result, adds its evidence and supplies both to inference (`server/platform/runtime.ts:164–200`). Evaluation compares directory status and representative identity (`server/platform/evaluation.ts:144–152`). The seeded requirements include a match, a named representative and a no-match outcome (`server/db/baseline.ts:557–588`).

An independent exercise:

1. Evaluated a customer-notes specialist brief and obtained ten passes.
2. Changed the available Development connection's endpoint to an unrecognised simulated endpoint, making the directory report failure.
3. Obtained an eligible workbench and `requirementsCurrent: true`.
4. Published and installed the version successfully.
5. Evaluated the same definition again and obtained eight passes.

Both evaluations had identical recorded requirements fingerprints. The Production connection remained unchanged.

**Affected contract** — `docs/plans/clearance-mvp-invariant-enforcement.md:8,18–19,29`, `docs/architecture/system-model.md:43,53–55`, `docs/closeouts/clearance-mvp-invariant-enforcement.md:20–21`.

**Consequence** — A definition can reach Production using passing evidence that no longer establishes its required Development behaviour. The accepted exception for historical directory leads at employee confirmation does not establish an equivalent exception for evaluation qualification.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — high  
**Route hint** — `local-fix`

### 2. A transient register change can still produce a passing evaluation for inputs the runtime did not use

**Claim** — Execution and contract construction remain separate reads. The correspondence check omits runs that finish before retrieving evidence.

**Evidence / location** — `server/platform/evaluation.ts:181–202` reads the contract and then calls `runAgent`, which queries the register again at `server/platform/runtime.ts:117–153`. An unknown recording finishes with an empty evidence array. The execution-time evidence comparison runs only when `result.trace.evidence.length > 0`.

The final transaction compares the contract with another reading at `server/platform/evaluation.ts:213–220`.

An independent exercise used the seeded `unknown-recording` requirement (`server/db/baseline.ts:612–618`):

1. Added a Development register entry for *Velvet Static* before evaluation.
2. Allowed contract construction to read that entry.
3. Removed it before the runtime checked the recording.
4. Restored it before the evaluation transaction began.

The evaluation recorded ten passes, including `unknown_recording`. The workbench reported eligibility. Publication and deployment succeeded. An immediate evaluation with the restored register produced nine passes.

The example row, enquiry and expected comparison remained unchanged throughout.

**Affected contract** — `docs/plans/clearance-mvp-invariant-enforcement.md:18–19,33`, `docs/architecture/system-model.md:43`, `docs/closeouts/clearance-mvp-invariant-enforcement.md:20,46`.

**Consequence** — The stored evaluation can attest that an example passed under a contract containing a register entry whose absence actually produced the pass. The original expectation-read race has been addressed, but its underlying integrity failure remains possible through another execution path.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 3. Evidence never supplied to an example can invalidate the evaluation

**Claim** — Contract construction retrieves configured sources for every example, including examples that terminate before evidence retrieval.

**Evidence / location** — `server/platform/evaluation.ts:51–63` unconditionally retrieves the configured evidence for each case. `server/platform/runtime.ts:128–155` finishes insufficiently identified enquiries before consulting those sources.

The seeded `unclear-enquiry` example uses `DEV-CASE-7`, which has its own customer note (`server/db/baseline.ts:620–628,656–678`).

An independent exercise confirmed that the passing `unclear-enquiry` trace contained no evidence. Changing only the detail of `DEV-NOTE-7` changed `requirementsCurrent` to false and withdrew publication eligibility.

The unused-data regression at `server/regressions.test.ts:771–784` changes Production data and a supplementary source that the definition never selects. It does not exercise unused evidence from a selected source.

**Affected contract** — `docs/plans/clearance-mvp-invariant-enforcement.md:18,33`, `docs/architecture/system-model.md:43`, the owner's direction to avoid unnecessary invalidation.

**Consequence** — A developer loses an earned pass because of a change that cannot affect the execution or outcome of the example concerned. The shared contract mechanism currently excludes some relevant evidence and includes some unused evidence.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — medium  
**Route hint** — `local-fix`

### 4. Withdrawing Development source permission can make the entire workbench unavailable

**Claim** — Current qualification now introduces a dependency on permitted evidence retrieval into the workbench's read path.

**Evidence / location** — `server/platform/release.ts:60–85` computes readiness but subsequently calls `evaluationContract` before returning the readiness refusal. `server/platform/evaluation.ts:47–62,88–93` retrieves current evidence, and `server/platform/evidence.ts:53–59` throws a 403 when a source is disallowed.

Historical summaries use the more tolerant `contractOf` path (`server/platform/evaluation.ts:95–105`, `server/platform/views.ts:218–233`).

An independent exercise evaluated an unpublished customer-notes brief, then withdrew Development permission for `customer-notes`. `workbenchView` threw `403 source_not_permitted`. Direct retrieval of the historical evaluation still returned all ten results.

`client/components/Workbench.tsx:35–38` replaces the workbench with the error in this condition.

**Affected contract** — `docs/architecture/system-model.md:43`, `docs/plans/clearance-mvp-remediation.md:31,44`, `docs/plans/clearance-mvp-invariant-enforcement.md:29`.

**Consequence** — The developer cannot use the workbench to inspect the earlier result or choose another permitted supplementary source. Availability and applicability have again become coupled to access to historical work.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 5. Preserved proposal metadata can substitute a different installation for the one that produced the run

**Claim** — Confirmation now derives lookup authority and saved content from execution evidence, but still accepts the proposal's installation reference without establishing that it matches the authoritative run.

**Evidence / location** — Investigation stores the installation identity and fingerprint on the run, and separately stores the installation identity on the proposal (`server/platform/casework.ts:88–112`).

`reviewedProposal` selects the active installation using `proposal.installation_id` at `:158–167`. It loads the run at `:172–173`, but never compares the run's installation identity or fingerprint with that installation. The remaining checks use the selected installation and the proposal's evidence hash (`:176–225`).

An independent exercise:

1. Installed specialist brief v1 and obtained a genuine pending proposal.
2. Installed a differently named specialist brief v2 with otherwise identical resource choices.
3. Changed only the preserved proposal's installation reference to the active v2 installation.
4. Confirmed the proposal without altering its content, run or response.

Confirmation succeeded and saved `BRIEF-1042-1`, attributed to v1. The v1 installation was inactive.

Separate exercises confirmed that changing the proposal title alone or lookup alone now correctly produces a stale refusal.

**Affected contract** — `docs/architecture/system-model.md:47–49`, `docs/plans/clearance-mvp-invariant-enforcement.md:20,29`, `docs/plans/clearance-mvp.md:55`.

**Consequence** — Preserved proposal metadata can bypass the requirement for fresh review after replacement of the agent that prepared the work. This requires an inconsistent preserved record, analogous to the earlier proposal-content finding. The ordinary seeded provider does not create that inconsistency.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — high  
**Route hint** — `local-fix`

### 6. A changed version number can produce contradictory installation and deployment records

**Claim** — Deployment rechecks the stored definition and fingerprint while continuing to use the version number read before installation.

**Evidence / location** — `server/platform/release.ts:246–267,320–331` retrieves the stored version again but compares only its definition, fingerprint and integrity. Installation uses `version.number` from the earlier read (`:355–362`), as do its recorded checks (`:372–382`).

`server/platform/views.ts:252–264` subsequently obtains the deployment's version number from the current version row.

An independent exercise changed the stored version number from 1 to 7 immediately before the installation transaction, leaving the definition and fingerprint untouched. Deployment succeeded. The returned deployment identified version 7, the installation carried `v1`, and its version check said that v1 was unchanged.

**Affected contract** — `docs/plans/clearance-mvp-invariant-enforcement.md:19`, `docs/architecture/system-model.md:41,43`, `docs/plans/clearance-mvp.md:54,68`.

**Consequence** — The installed executable definition remains the evaluated one in this exercise, but the release evidence gives conflicting accounts of which published version was installed. This requires maintenance of a stored version record during deployment.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — medium  
**Route hint** — `local-fix`

### 7. Case reconciliation can still override newer saved state and offer actions from an unread case

**Claim** — Wall-clock timestamps do not reliably establish the order of mutation evidence and authoritative case reads. The page also continues offering operations from cached state after a failed read.

**Evidence / location** — `client/components/CaseFile.tsx:40–66,78–92` compares retained result timestamps with React Query's `dataUpdatedAt`. Investigation awaits the case refresh **before** recording the returned investigation (`:123–129`).

An independent route exercise received a pending investigation response and allowed its proposal to be confirmed before the case reread. With the clock advancing one millisecond between the successful query-cache update and retention of the earlier response, the cache held a confirmed proposal and the page displayed its saved task. The same page displayed **Ready for your review**, **Save research task** and **Decline** for that proposal. Another successful read removed the contradiction.

This exercise used controlled scheduling to expose the timestamp ordering. It did not change the application's stored case or query result to manufacture a pending status.

Separately, after a case reread failed with a previously pending proposal, the route retained enabled **Investigate**, **Save research task** and **Decline** controls. The investigation button at `CaseFile.tsx:210–216` ignores `current`. The proposal controls at `client/components/RunResult.tsx:152–190` remain available for any pending proposal, regardless of freshness.

**Affected contract** — `docs/plans/clearance-mvp-invariant-enforcement.md:21`, `docs/architecture/system-model.md:41,47`, `docs/plans/clearance-mvp-remediation-followup.md:19`.

**Consequence** — A successful authoritative read can be superseded by an older mutation response. During a failed read, the employee can also act on an installation or proposal whose current availability or status has not been established. Server-side checks and confirmation idempotency limit the business effects.

The earlier acceptance of safe retry after an unknown confirmation supports that particular retry. It does not establish a general exception for stale investigation or decline controls.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — high  
**Route hint** — `local-fix`

### 8. Uncertainty can disappear without resolution or return after an outcome was established

**Claim** — The client still derives uncertainty from component lifetime and current fetch success in several paths.

**Evidence / location** — Three independent route exercises established different consequences.

- **Workbench.** Publication committed, its response was lost, and the subsequent workbench read failed. The database contained one version. The page displayed only the heading and out-of-date notice. Unmounting the workbench panels at `client/components/Workbench.tsx:40–48` removes the mutation uncertainty presentation implemented in `client/components/ReleasePanel.tsx:72–83`. The notice at `client/components/ui.tsx:91–98` reports a failed refresh without identifying the unknown change outcome.
- **Case.** A lost investigation response was reconciled by a successful case read containing the new run. A subsequent failed read restored the uncertainty message. `client/components/CaseFile.tsx:115–125,219–224` retains the mutation error and makes it visible again whenever `current` becomes false.
- **Reset.** Reset committed and its reply was lost. The direct session reread failed once, then query invalidation successfully obtained the new demonstration with no persona. The route remained on the role-mismatch screen with “We can’t tell whether this was saved.” `client/hooks/useSession.ts:34–42` returns `null` after invalidation even when that fallback succeeds, so the comparison at `:83–92` never sees the recovered session.

The workbench error branch additionally unmounts the compose form. An independent exercise entered an unsaved name, failed a workbench refresh and then recovered successfully. The edit disappeared and the previous saved name returned (`client/components/Workbench.tsx:150–177`).

**Affected contract** — `docs/architecture/system-model.md:41`, `docs/plans/clearance-mvp-invariant-enforcement.md:21`, `docs/plans/clearance-mvp-remediation-followup.md:19`, `docs/plans/clearance-mvp-remediation.md:35`.

**Consequence** — A visitor can lose an unresolved operation warning, receive a renewed warning for an established outcome, or remain uncertain after recovery has established that reset occurred. A transient refresh failure can also discard local draft edits.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — medium  
**Route hint** — `local-fix`

### 9. The session response can associate a previous role with a new demonstration

**Claim** — The new demonstration identifier and the active persona in a session response are obtained through separate reads that can span reset.

**Evidence / location** — `server/platform/session.ts:20–36` obtains the actor and demonstration together. The session route at `server/routes/api.ts:42–46` passes only the persona identifier to `sessionView`, which retrieves personas and the demonstration again (`server/platform/session.ts:39–50`).

Reset changes the demonstration identity, deletes all sessions and recreates the same persona identifiers (`server/db/baseline.ts:33–39`).

An independent exercise resolved an active developer, completed reset, and performed the remaining session-view read using the previously resolved persona identifier. The response contained the new demonstration and the developer persona. The database contained zero sessions.

`client/hooks/useSession.ts:88–92` accepts a changed demonstration as reset evidence and passes the complete returned session to `leave`. `client/components/RequireRole.tsx:18–20` accepts its persona for route selection.

**Affected contract** — `docs/architecture/system-model.md:37,41`, `docs/plans/clearance-mvp-invariant-enforcement.md:21`, `docs/plans/clearance-mvp.md:26,45`.

**Consequence** — A successful session response can itself misrepresent the current role after an overlapping reset. The new client error guards cannot detect this internally inconsistent successful response. Subsequent privileged requests remain subject to server enforcement.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — medium  
**Route hint** — `local-fix`

### 10. The regression intended to establish restored-requirements integrity does not execute the claimed interleaving

**Claim** — The test constructs a deferred Knex update without executing it during evaluation.

**Evidence / location** — `server/regressions.test.ts:865–870` assigns a query builder to `restored`. The listener never awaits it or invokes its `then` method. The stricter update is executed before the transaction at `:879–885`, while the original update is first awaited **after** evaluation returns at `:888–889`.

Knex executes the builder through `then` (`node_modules/knex/lib/builder-interface-augmenter.js:22–45`).

An independent exercise reproduced the test's scheduling against the platform and observed the order of executed writes:

1. The stricter expectation was written before commitment.
2. Evaluation returned nine passes.
3. The original expectation was written afterwards.

The final assertion at `server/regressions.test.ts:896–898` therefore examines an evaluation whose requirements subsequently changed. It does not establish that a temporarily changed expectation was restored before evaluation committed.

The implementing closeout claims coverage of restored requirements at `docs/closeouts/clearance-mvp-invariant-enforcement.md:46`.

**Affected contract** — `docs/plans/clearance-mvp-invariant-enforcement.md:18,33–34`, the owner's direction concerning invariant-level proof and accurate evidence.

**Consequence** — A regression presented as evidence for execution-time consistency would also pass without exercising the intended race. The implementation's use of the captured example object independently supports the original expectation correction. Finding 2 demonstrates why the broader execution-integrity claim still requires scrutiny.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — medium  
**Route hint** — `local-fix`

### 11. The recorded proof does not satisfy the complete browser and regression contract

**Claim** — The closeout reports completion while expressly excluding required browser exercises and attributing some automated coverage more broadly than the delivered assertions establish.

**Evidence / location** — `docs/plans/clearance-mvp-invariant-enforcement.md:33–37` requires regression coverage of the reset dialog and built-browser proof of the page behaviours beyond the original journeys.

The closeout:

- Reports a failed reread after evaluation in the browser (`docs/closeouts/clearance-mvp-invariant-enforcement.md:51`), but supplies no corresponding browser account for failed publication or deployment rereads.
- Explicitly states that the confirmed proposal followed by a later failed read and the reset that never arrived were not proven in the browser (`:54`).
- Attributes automated failed-reread coverage to publication and evaluation (`:46`). The added workbench regressions exercise publication and deployment (`client/uncertainty.test.tsx:321–354`). The separate lost-evaluation test permits a successful reread (`:264–289`).
- Reports browser dialog closure (`docs/closeouts/clearance-mvp-invariant-enforcement.md:52`), while the automated tests provide dialog stubs at `client/uncertainty.test.tsx:49–54` and initiate resets at `:226–249,384–420` without asserting closure.

The proposal regression changes the lookup and title together and withdraws permission (`server/regressions.test.ts:982–998`). It would pass solely from the permission refusal even if the title comparison were absent. Independent title-only and lookup-only exercises succeeded in establishing those implementation behaviours during this review.

**Affected contract** — `docs/plans/clearance-mvp-invariant-enforcement.md:31–37`, `docs/closeouts/clearance-mvp-invariant-enforcement.md:8,37,43–54`.

**Consequence** — The durable evidence supports substantial progress, but does not establish all accepted browser behaviours or independently isolate several claimed regression protections. The explicit browser exclusions are candid. The statement that there were no deviations from the plan is too strong.

**Confidence** — confirmed defect in proof correspondence and completeness  
**Kind** — contract mismatch  
**Severity** — medium  
**Route hint** — `investigate`

### 12. The new closeout repeats an unsupported backward-compatibility limitation

**Claim** — The assertion that a store opened by this version cannot subsequently be opened by the previous version is inconsistent with the reviewed delta and independent platform evidence.

**Evidence / location** — `docs/closeouts/clearance-mvp-invariant-enforcement.md:73` states the limitation. There is no migration change in this delta. `server/db/baseline.ts:15–30` retains the same migration set as `59606b2`. The new contract uses the existing requirements column (`server/platform/evaluation.ts:221–229`).

An independent in-memory exercise created evaluation, publication and proposal records through the implementation modules from `59606b2`. The current implementation read the old evaluation, confirmed the proposal, reevaluated and deployed. The unchanged database preparation path then succeeded again, and the previous implementation's `workbenchView` read all four evaluations in that store.

This exercise establishes database preparation and previous-version workbench readability. It does not establish complete backward behavioural compatibility or file-based restart behaviour.

**Affected contract** — `docs/closeouts/clearance-mvp-invariant-enforcement.md:70–76`, the owner's direction concerning accurate durable verification evidence.

**Consequence** — The closeout carries forward a migration limitation that the current change does not establish. Readers may incorrectly infer a new irreversible storage-format transition.

**Confidence** — observation  
**Kind** — observation  
**Severity** — low  
**Route hint** — `investigate`

## Residual / exclusions

### Assessment of the ten follow-up findings

The follow-up review and the subsequent investigation are separate records. Their findings have been assessed against the current implementation and, where identified below, independently exercised.

| Follow-up finding | Assessment | Evidence and qualification |
|---|---|---|
| 1. Deployment overtaken by evaluation, missing results and changed version | Substantially resolved for the reported cases | `server/platform/release.ts:196–218,320–345` retrieves the stored version, latest evaluation, result membership and current contract within installation. Independent interruption removed a passing row immediately before installation and produced `changed_during_deployment`, leaving only the baseline. A later eight-pass evaluation with an identical requirements fingerprint also prevented installation. Finding 6 concerns version identity beyond the compared fields. |
| 2. Same-enquiry case reassignment | Resolved for the reported reassignment | `server/platform/evaluation.ts:73–84` includes the case identity and enquiry. Independently changing `usable-handoff` to `DEV-CASE-8` withdrew eligibility and refused publication. Findings 1–3 concern the broader evidence boundary. |
| 3. Requirements recorded separately from execution | Original expectation sequence addressed, broader invariant unresolved | The captured example supplies execution and comparison at `server/platform/evaluation.ts:183–203`. The runtime still performs independent business-data reads. Findings 2 and 10 establish the remaining execution and proof gaps. |
| 4. Proposal lookup and title authority | Reported content defect resolved, wider authority incomplete | `server/platform/casework.ts:169–225,279–286` uses run lookup, rechecks the response, compares complete content and persists the reconstructed content. Independent isolated alterations were refused. Finding 5 concerns the installation reference. |
| 5. Failed workbench reread retains obsolete authority | Reported stale workbench assertions resolved | `client/components/Workbench.tsx:35–48` removes the previous workbench and its actionable controls after a failed read. Finding 8 concerns the uncertainty and local state lost with that removal. |
| 6. Later failed case read restores an earlier pending proposal | Partially resolved | The new regression covers the reported sequential example (`client/uncertainty.test.tsx:356–382`). Timestamp ordering, stale controls and renewed uncertainty leave the wider reconciliation invariant incomplete. See findings 7–8. |
| 7. Failed session read retains the previous privileged page | Resolved for the reported failed-read path | `client/components/Layout.tsx:17–26` suppresses the previous persona, and `client/components/RequireRole.tsx:11–17` suppresses the protected outlet. Finding 9 concerns a successful but inconsistent response. |
| 8. Absent role mistaken for reset and dialog left open | Reported cases addressed, recovery incomplete | `client/hooks/useSession.ts:78–92` compares demonstration identities. `client/components/Layout.tsx:112–119` closes the dialog before starting reset. Independent route observation confirmed dialog closure. Finding 8 concerns successful fallback recovery. |
| 9. Unresolved definition incorrectly labelled current | Resolved | Both summary and detail paths now use the resolved fingerprint, with no choices-only fallback (`server/platform/release.ts:121–125`, `server/platform/evaluation.ts:275–278`, `server/platform/views.ts:225–228`). The combined revision and withdrawal regression appears at `server/regressions.test.ts:956–979`. Finding 4 concerns independent access to the workbench. |
| 10. Inaccurate regression count | Substantially corrected | The historical records remain preserved. The new closeout retracts the unsupported client attribution and supplies no invented replacement failure count. The evidential qualification below applies. |

### Customer-note gap established after the follow-up review

The previous review's finding 2 established reassignment to another case with the same enquiry (`docs/reviews/clearance-mvp-remediation-followup.md:47–71`). Its finding 1 also used a changed note to produce a later failing evaluation during deployment (`:20–34`).

The separate claim that changing a customer note **alone** preserved existing publication eligibility was established afterwards in `docs/investigations/followup-review-findings.md:18–20`.

I independently exercised that distinction against the `59606b2` implementation. Changing the proposed use behind `DEV-CASE-2` left the ten-pass draft eligible, and a fresh evaluation returned nine passes.

The current implementation withdrew eligibility and refused publication after the same change. Changing the note after publication also blocked deployment. The historical evaluation remained available. This supports the specific customer-note correction and the owner's decision to include relevant evidence.

### Assessment of the shared mechanisms and owner's directions

| Direction | Assessment |
|---|---|
| Establish the actual evaluation contract and distinguish relevant evidence | Partially satisfied. The definition, case reference, enquiry, expected comparison and selected internal evidence are represented. Directory evidence, early termination and independent register reads remain consequential gaps. |
| Establish release qualification at commitment | Substantially satisfied for latest evaluation, passing result membership and executable definition. Publication already performed its decision transactionally. Deployment now re-establishes the relevant evidence transactionally. The two paths retain separate qualification implementations at `server/platform/release.ts:37–92,196–218`, with observable differences in failure handling. |
| Derive confirmation authority from execution evidence | Substantially improved. Preserved lookup and title no longer decide saved content or directory authority. The independent installation substitution demonstrates that the authoritative relationship between the proposal and its run remains incomplete. |
| Consolidate frontend authority, freshness and uncertainty | Partially satisfied. Workbench and role error guards are effective for the immediate reported failures. Case retention, mutation uncertainty and session recovery continue to use different rules for determining when a result is authoritative or superseded. |
| Preserve history while distinguishing present applicability | Substantially satisfied for resolved fingerprints, historical example descriptions and legacy evaluations. Source-policy refusal can still prevent workbench access. |
| Use bounded refinement within the demonstration | Satisfied. The delta remains within the existing local application, stores, runtime, release transactions and React query mechanisms. No additional product capability, production infrastructure, manifest or lockfile change was found. |
| Establish invariants through combinations of conditions | Partially satisfied. The delivered regressions broaden coverage considerably. Findings 1–3 and 7–11 identify combinations for which the implementation or recorded evidence remains incomplete. |

### Assessment of the disclosed interpretations

**Evaluations from before this change.** Supported. The new contract fingerprint has a different structure from the earlier requirements fingerprint. An independent exercise using the earlier implementation's records established that the old evaluation remained readable with `requirementsCurrent: false`, deployment was blocked, and a fresh passing evaluation allowed installation. The preserved pending proposal also confirmed under the current checks.

**Withdrawal of customer notes.** The distinction between resolution and usability is supported. `server/platform/definitions.ts:80–101` pins instructions, prompt and workflow. The supplementary source is a selected identifier. `server/platform/draft.ts:35–50` can therefore resolve the same definition when the source is withdrawn, while readiness separately prevents use. Finding 4 concerns the additional failure when permission is withdrawn.

**Closing the dialog at the start of reset.** Consistent with the intended outcome that the completed attempt does not leave a destructive confirmation dialog open. Independent route observation confirmed closure during lost-response recovery. The implementation cannot rely on the mutation observer remaining attached for that closure.

**Recorded architecture.** The requirements-boundary decision in `docs/architecture/system-model.md:43` corresponds to the owner's supplied direction. The additional wording about reconciliation and proposal authority at `:41,49` clarifies existing accepted obligations. Repository evidence establishes the contents of this uncommitted delta, without independently establishing the claimed order in which its files were authored.

### Correction to the earlier regression count

`docs/closeouts/clearance-mvp-remediation-followup.md:48` attributes 45 failures to client tests. `docs/investigations/remediation-review-findings.md:14` attributes 45 failures to the reproduction tests across both named files.

Independent inspection of `59606b2` confirmed that its client test files were `client/uncertainty.test.tsx` and `client/components/RunResult.test.tsx`. Their parameterised cases expand to 16 and eight respectively.

The current closeout correctly preserves the earlier artefacts and records no replacement failure count (`docs/closeouts/clearance-mvp-invariant-enforcement.md:56–68`).

Two evidence qualifications remain:

- The earlier review established that the delivered files could not support the client-only attribution. The later investigation additionally states that the pre-fix working tree was never committed (`docs/investigations/followup-review-findings.md:36`). The repository available for this review does not reconstruct that intermediate tree.
- The two historical statements differ in attribution. The aggregate wording alone cannot establish the exact distribution of failures or independently validate the underlying count of 45.

The warranted conclusion is that the earlier client-only attribution is unsupported and the original failure distribution remains unknown. The new closeout's decision to leave the replacement count unstated is justified.

### Proof strength and limitations

**Commitment and release.** The new deployment regressions cover changed definitions, incomplete result membership and later evaluation failure. The interruption at `server/regressions.test.ts:821–848` changes both the note and the evaluation result, so rejection alone cannot distinguish current-contract checking from latest-evaluation checking. The independent exercise with identical requirements fingerprints and different evaluation outcomes established that the latest-result check itself operates at commitment.

**Execution correspondence.** Capturing the example row and case improves the original separate-requirements implementation. The independently reproduced register interleaving demonstrates that the evidence comparison and transactional reread do not establish a complete common execution view across early exits.

**Proposal authority.** The content reconstruction corresponds to the runtime's present handoff construction (`server/platform/runtime.ts:273–285`, `server/platform/casework.ts:210–225`). The two constructions remain separately expressed. Independent content-only checks support the current correspondence. Installation identity remains a separate authority gap.

**Client evidence.** The delivered route tests exercise real application routes and an Express server with controlled network faults (`client/uncertainty.test.tsx:16–73`). Independent route checks in this review used jsdom, the application's query client and controlled responses backed by actual platform functions. These checks establish the reported component and reconciliation behaviours under the stated conditions. They do not establish full-browser behaviour.

**Existing suite and build.** The delta adds 12 server tests and five client tests, consistent with the reported increase from 161 to 178. Installation, typecheck, lint, full test execution and build remain implementer-reported evidence. They were not mechanically repeated. The independent review performed no installation, build, persistent database exercise or browser session.

**Earlier proof.** The earlier review's missing-browser-proof finding distinguished absent documentation from an omitted exercise. The subsequent investigation and closeout separately report that those earlier journeys had not been performed. The current closeout supplies an account of both original journeys on the current build. Finding 11 concerns the additional proof required by the present accepted plan.

### Scope and review boundaries

The work remains a local, simulated Contractual demonstration. No live provider, external correspondence, real authentication, additional screen, new product workflow or dependency change was identified.

Ordinary Review is insufficient to establish security assurance for session authority, preserved untrusted responses and employee-confirmed business writes. Findings 5 and 9 identify concrete authority and state consequences within the accepted demonstration boundary. No security audit, production-readiness assessment, external exposure assessment, accessibility conformance review or Assured verification was performed.

The review skill's referenced `.agentic-v2/investigations/v2-external-code-review.md` was absent. Its cited workflow, human-authority and artefact-naming documents were available and loaded.

All independent exercises used disposable in-memory state. No repository file or visitor database was modified. The final working-tree status retained the original 14 modified files and three untracked files.

## Unresolved disposition

human not yet decided