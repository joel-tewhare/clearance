# Review

Work: clearance-mvp-remediation  
Status: complete  
Related: docs/briefs/clearance.md, docs/architecture/system-model.md, docs/plans/clearance-mvp-remediation.md, docs/plans/clearance-mvp.md, docs/reviews/clearance-mvp.md, docs/closeouts/clearance-mvp-remediation.md, docs/closeouts/clearance-mvp.md  
Supersedes: none

Reviewed: The complete uncommitted working-tree difference from `bda6a24`, including all 26 modified files and six untracked files, the ten accepted findings, the owner's decisions, regression evidence, upgrade behaviour and disclosed interpretations.  
Branch / base: feat/clearance-mvp / bda6a24  
Governing contracts loaded: docs/briefs/clearance.md, docs/architecture/system-model.md, docs/plans/clearance-mvp-remediation.md, docs/plans/clearance-mvp.md, docs/reviews/clearance-mvp.md, docs/closeouts/clearance-mvp-remediation.md, docs/closeouts/clearance-mvp.md, .agentic-v2/skills/review.md, .agentic-v2/methodology/workflow.md, .agentic-v2/methodology/human-authority.md, .agentic-v2/conventions/artefact-naming.md  
Existing proof: The closeout reports 112 passing tests, 31 regression failures against the reviewed version, clean installation, typecheck, lint, build, upgrade and browser exercises. Independent targeted checks used the actual platform functions with in-memory SQLite, the reviewed commit's implementation for upgrade exercises, and the application's React routes and components in jsdom with controlled response failures.  
Reviewer: Codex CLI / v2 review (read-only)

## Findings

### 1. A role selection started before reset can establish an active session afterwards

**Claim** — The demonstration check does not cover every persistent change. A role selection in progress can survive reset.

**Evidence / location** — `server/platform/session.ts:47–71` reads the requested persona before opening a transaction that deletes the previous session and inserts a new one. That transaction does not establish or compare a demonstration identity. Reset deletes sessions and restores the same persona identifiers (`server/db/baseline.ts:31–37,101–117`).

An independent exercise initiated reset on the persona lookup performed by `takeRole`. Reset completed, the role selection returned the developer persona, and the resulting store contained one session. `activeActor` recognised that session as an active developer in the new demonstration.

The overlap matrix in `server/regressions.test.ts:81–169` omits role selection and does not inspect the `sessions` table. The existing sequential reset test explicitly expects zero sessions (`server/foundation.test.ts:118–130`).

**Affected contract** — `docs/plans/clearance-mvp-remediation.md:28,44,52`, `docs/architecture/system-model.md:33–37`, `docs/closeouts/clearance-mvp-remediation.md:14,52`.

**Consequence** — A confirmed reset can finish with an active persona established by work from the previous demonstration. The claim that every save checks the demonstration identity in its transaction is false.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 2. A failed case refresh can still tell an employee that committed work was never saved

**Claim** — The uncertain-outcome correction addresses the mutation alert but leaves contradictory statements and actions elsewhere on the same case page.

**Evidence / location** — `client/components/CaseFile.tsx:31–46` retains the previous case after a failed refresh. Its saved-work section unconditionally declares “Nothing has been saved” when the cached list is empty (`:186–193`). `client/components/RunResult.tsx:50–60,111–145` derives the displayed outcome and available actions from that cached proposal, disregarding a successful confirmation response containing the saved handoff.

An independent exercise rendered the actual case route, confirmed the first research task through `confirmProposal`, and failed the subsequent case retrieval. The confirmation returned `TASK-1042-1`. The page displayed all of the following together:

- A notice that the page might be out of date.
- “Ready for your review.”
- An enabled “Save research task” control.
- “Nothing has been saved.”

Repeating the exercise while also losing the confirmation reply added the uncertainty alert without removing the contradictory empty-state assertion.

`client/components/RunResult.test.tsx:94–149` substitutes a small component for the case file and supplies the resulting status directly. It cannot expose this interaction with the real saved-work section or a failed refresh.

**Affected contract** — `docs/plans/clearance-mvp-remediation.md:35`, `docs/briefs/clearance.md:23–25`, `docs/architecture/system-model.md:41`, `docs/closeouts/clearance-mvp-remediation.md:21,44,56`.

**Consequence** — An employee can receive a successful, verified handoff response and still be told that nothing was saved. Confirmation idempotency prevents a duplicate handoff but does not establish a truthful account of the case.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 3. Role changes and resets do not reliably reconcile an uncertain outcome

**Claim** — The reported correction across role selection and reset is incomplete. Some role-selection errors produce no message, and lost replies do not trigger a session reread.

**Evidence / location** — `client/hooks/useSession.ts:27–48` replaces session data and clears privileged queries only on success. The global error handler at `client/index.tsx:17–30` rechecks the session for 401 and 403 responses only.

`client/components/Layout.tsx:12–25,65–73` displays errors from its own mutation instances. `Entrance.tsx:49–74` and `RequireRole.tsx:6–32` create separate role-selection mutations whose errors are never displayed.

Independent route exercises established that:

- Losing the role-selection reply at the entrance or the role-mismatch screen produced no alert and no session reread.
- Losing the header's role-switch reply produced the uncertainty alert but no session reread.
- After completing a reset in the database and losing its reply, the workbench retained the developer identity, “Draft saved”, the passing evaluation and publication eligibility. The database contained zero drafts. No session retrieval followed the reset request.

**Affected contract** — `docs/plans/clearance-mvp-remediation.md:28,35,44`, `docs/plans/clearance-mvp.md:26,45`, `docs/closeouts/clearance-mvp-remediation.md:21`.

**Consequence** — The displayed persona and available operations can remain inconsistent with the server after a consequential change. A visitor may continue working from a demonstration that has already been removed.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 4. Historical evaluation access still depends on resolving a current catalogue revision

**Claim** — The unavailable-revision remediation works for an existing row marked unavailable. It still loses the workbench and historical results when the selected resource has no current revision.

**Evidence / location** — `server/platform/definitions.ts:80–101` requires a catalogue row with `current: true` and throws `missing_resource` otherwise. `currentDraft` resolves that reference before returning (`server/platform/draft.ts:22–35`). Both `workbenchView` and `evaluationDetail` still require `currentDraft` to succeed (`server/platform/release.ts:82–101`, `server/platform/evaluation.ts:162–171`).

An independent exercise evaluated a specialist brief and marked its workflow unavailable. The workbench remained readable and the evaluation returned ten results. Making that revision non-current without introducing a replacement then caused both reads to return 409, despite the historical revision and evaluation remaining stored.

The regression at `server/regressions.test.ts:217–250` changes `available` only. The catalogue represents current status and availability separately (`server/db/migrations/20261223000000_clearance.js:25–41`).

**Affected contract** — `docs/plans/clearance-mvp-remediation.md:31`, `docs/plans/clearance-mvp.md:46,53`, `docs/architecture/system-model.md:39`.

**Consequence** — Withdrawal of the last current workflow revision again prevents the developer from inspecting earlier results or choosing a different workflow through the workbench.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 5. A previously accepted malformed proposal remains confirmable after upgrade

**Claim** — The new response checks protect newly executed runs. A pending proposal produced by the reviewed version can still carry the original validation defect into a newly confirmed handoff.

**Evidence / location** — `server/platform/checks.ts:87–95,125–131,167–173` rejects invalid questions and incomplete conflict citations on new runs. The demonstration migration adds an identity without changing existing proposals. `server/platform/casework.ts:132–180,208–239` checks current authority, definition and evidence before copying the stored proposal content into the handoff.

An independent upgrade exercise used the actual `bda6a24` implementation and its inference-provider seam to append an empty question code. The reviewed implementation accepted the response and retained a pending proposal. After upgrading the same database:

- A new run with the same malformed response was rejected at `values`.
- Confirmation of the pre-upgrade proposal succeeded.
- The saved `TASK-1042-1` contained a `null` open question.

The seeded inference provider does not ordinarily produce this malformed result. The exercise uses the same untrusted-response boundary that established the original finding.

**Affected contract** — `docs/plans/clearance-mvp-remediation.md:32,44`, `docs/architecture/system-model.md:27,41`, `docs/plans/clearance-mvp.md:52,55`.

**Consequence** — A malformed proposal can still create a new business record under the remediated implementation. Retaining historical evidence and authorising a pending proposal to change business records have different consequences.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — high  
**Route hint** — `local-fix`

### 6. Restored eligibility recognises example identifiers even when their requirements have changed

**Claim** — The new eligibility check establishes that the latest evaluation passed each current example identifier. It does not establish that it passed each current example's requirements.

**Evidence / location** — `server/platform/release.ts:40–73` compares example identifiers with passing `evaluation_results` rows. Evaluation stores historical comparisons (`server/platform/evaluation.ts:144–150`), while its detail reader joins current example descriptions (`:172–187`).

An independent exercise evaluated a passing specialist brief, renamed it, changed the required proposed use of `usable-handoff` while retaining its identifier, and restored the original draft. The workbench reported all ten examples passed and publication succeeded. Running the unchanged definition against those current requirements immediately produced nine passes.

The additional eligibility test at `server/regressions.test.ts:419–425` removes a result row. It establishes membership checking but does not exercise changed requirements under an existing identifier.

The demonstration has no visitor-facing example editor. This distinction arises when example definitions are maintained in an existing store.

**Affected contract** — `docs/plans/clearance-mvp-remediation.md:21`, `docs/architecture/system-model.md:39`, `docs/plans/clearance-mvp.md:54,57`, `docs/closeouts/clearance-mvp-remediation.md:26`.

**Consequence** — A developer can publish a restored definition using evidence that no longer establishes the current business expectation. The governing documents do not establish that an example identifier permanently fixes its requirements.

**Confidence** — grounded risk  
**Kind** — contract mismatch  
**Severity** — high  
**Route hint** — `architect`

### 7. An older source revision can satisfy readiness when the current source is unavailable

**Claim** — The restored-eligibility condition requiring available dependencies is not consistently enforced for evidence sources.

**Evidence / location** — `server/platform/definitions.ts:190–197` accepts any available catalogue row matching a source identifier. The directory operation check at `:228–235` also requires the row to be current. The workbench obtains its advertised resources from current catalogue rows (`server/platform/views.ts:156–190`).

An independent exercise retained an available historical `customer-notes` revision and introduced an unavailable current revision. Restoring a previously evaluated specialist definition returned eligibility. Evaluation passed, publication succeeded, deployment installed the version and an employee run retrieved the customer's proposed use.

The source check predates this delta. Its behaviour directly affects the newly recorded conditions for restored eligibility and the broadened unavailable-resource contract.

**Affected contract** — `docs/plans/clearance-mvp-remediation.md:21,44`, `docs/architecture/system-model.md:39`, `docs/plans/clearance-mvp.md:45–46,57`.

**Consequence** — A historical catalogue entry can keep a withdrawn current source usable throughout evaluation, release and execution. This requires multiple revisions of a source, which the initial seed does not contain.

**Confidence** — grounded risk  
**Kind** — contract mismatch  
**Severity** — medium  
**Route hint** — `architect`

### 8. Successful workbench rereads leave uncertainty messages beside established outcomes

**Claim** — The workbench applies the new uncertainty wording but does not consistently retire it after the saved state becomes known.

**Evidence / location** — `client/components/Workbench.tsx:107–117,174–185` derives the saved status from the retrieved draft while displaying the mutation error independently. `ReleasePanel.tsx:20–51,106–121` similarly retains failed-response messages independently of the refreshed release state.

An independent exercise committed publication, lost the reply and allowed the workbench reread to succeed. The page simultaneously displayed “This exact definition is already published as v1” and “We can’t tell whether this was saved”.

The same exercise committed a draft edit and lost its reply. The refreshed draft matched the submitted choices, the page displayed “Draft saved”, and the uncertainty alert remained. The earlier publication alert also remained.

`RunResult.tsx:56–60` contains explicit reconciliation for a known proposal outcome. The workbench equivalents do not.

**Affected contract** — `docs/plans/clearance-mvp-remediation.md:35`, `docs/closeouts/clearance-mvp-remediation.md:21`, `docs/plans/clearance-mvp.md:61`.

**Consequence** — The developer receives conflicting accounts of completed work and can be left with uncertainty messages belonging to earlier operations.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — medium  
**Route hint** — `local-fix`

### 9. Confirmation can commit after the requesting employee session has been replaced

**Claim** — The new actor context binds writes to a demonstration, but the confirmation transaction does not establish that the employee session is still active.

**Evidence / location** — `server/platform/session.ts:20–31,79–105` resolves the actor before entering the operation. `server/platform/demonstration.ts:5–8,16–30` retains the persona and demonstration identifier without retaining the requesting session identifier. `server/platform/casework.ts:118–127,183–209` uses that actor to find and confirm the proposal.

An independent exercise overlapped `requireRole` and `confirmProposal` with `takeRole`. The observed database sequence was:

1. Resolve the employee from the existing session.
2. Delete that session, establish the developer session and commit.
3. Begin the confirmation transaction, check the demonstration identity and insert the handoff.

The previous session was inactive, the new active role was developer, and confirmation returned `TASK-1042-1`.

This timing issue also follows from the earlier request-level authority model. The changed session and confirmation paths now explicitly establish the scope of the transactional recheck.

**Affected contract** — `docs/architecture/system-model.md:33,41`, `docs/plans/clearance-mvp.md:26,45,55`, `docs/plans/clearance-mvp-remediation.md:44`.

**Consequence** — Work can be committed under a persona whose session ended before the confirmation transaction began. The implementation establishes request-time authority and demonstration continuity, leaving the active-employee requirement at the point of confirmation unresolved.

**Confidence** — grounded risk  
**Kind** — meaningful risk  
**Severity** — high  
**Route hint** — `human`

### 10. The remediation closeout does not establish both required original browser journeys

**Claim** — The documented browser proof covers the targeted remediation examples but does not establish the full original acceptance sequence on the remediated build.

**Evidence / location** — `docs/plans/clearance-mvp-remediation.md:55` expressly includes both original journeys. `docs/plans/clearance-mvp.md:65–69,76` identifies the failed-to-corrected specialist evaluation, release and saved specialist brief alongside the original research task.

The remediation closeout (`docs/closeouts/clearance-mvp-remediation.md:53–62`) describes an upgraded store, two research tasks, lost replies, withdrawn permission, an unavailable workflow, and a replacement research agent. It does not report the failed specialist evaluation corrected by customer notes and the resulting specialist brief saved alongside the original research task on this build.

The first closeout reports those exercises against the earlier implementation. Existing platform tests continue to support the underlying behaviours.

**Affected contract** — `docs/plans/clearance-mvp-remediation.md:50–56`, `docs/plans/clearance-mvp.md:65–69,76`.

**Consequence** — The durable proof does not establish complete browser acceptance after changes to evaluation, release, confirmation and client refresh behaviour. The repository cannot distinguish an omitted exercise from an omitted account of that exercise.

**Confidence** — uncertainty  
**Kind** — contract mismatch  
**Severity** — medium  
**Route hint** — `investigate`

## Residual / exclusions

### Assessment of the ten accepted findings

| Original finding | Assessment | Supporting evidence |
|---|---|---|
| 1. Reset overlap | Partially resolved | The demonstration identity and transactional comparison protect the reviewed business writes. Role selection remains outside that protection. See finding 1. |
| 2. Undisclosed proposed use | Resolved | `client/components/ui.tsx:193–211` displays a present proposed use for either handoff. Both the confirmation preview and saved-work reader use this component. The regression exercises the text and source reference for both kinds. |
| 3. Directory permission | Resolved | `server/platform/definitions.ts:218–256` separates permission, operation and connection. `casework.ts:156–164` preserves the permission check for consulted lookups. Independent checks established stale confirmation for match, no match and service failure after permission withdrawal. |
| 4. Unavailable revisions | Partially resolved | An unavailable retained revision remains readable. Absence of a current revision still prevents access. See finding 4. |
| 5. Independent response checks | Resolved for new runs, incomplete across upgrade | `server/platform/checks.ts:79–95,113–131,155–173` rejects unsupported, duplicate and extraneous questions and requires the verified conflict entries. Pending proposals accepted by the reviewed version retain their former authority. See finding 5. |
| 6. One-task restriction | Resolved | The proposal suppression and case-level confirmation restriction have been removed. `server/regressions.test.ts:313–325` exercises two distinct confirmations, repeat confirmation and another subsequent proposal. The unique proposal constraint remains. |
| 7. Directory operation availability | Resolved | Readiness requires a current, available operation of the appropriate kind. The shared runtime and deployment use that check. The regression covers deployment, employee execution, evaluation and publication. |
| 8. Uncertain outcomes | Partially resolved | The new error classification and known-proposal handling correct the original mutation alert. Full-page and session behaviour remain incomplete. See findings 2, 3 and 8. |
| 9. Release refusal evidence | Resolved for the reviewed refusal paths | `server/platform/release.ts:104–134` records thrown release refusals outside the unsuccessful transaction, subject to demonstration continuity. Blocked deployment retains its existing deployment record. Tests establish refusal evidence and unchanged business records. |
| 10. Blank enquiry identifiers | Resolved | `server/platform/runtime.ts:49–58` checks cleaned identifiers for meaningful content. The five regressions cover the original missing-artist forms and corresponding title cases. |

### Assessment of the owner's decisions and disclosed interpretations

| Decision or interpretation | Assessment |
|---|---|
| Separately reviewed research proposals | Faithful to the accepted decision. The database still prevents duplicate work for one proposal. No replacement case-level restriction was introduced. |
| Affected proposal means any consulted directory lookup | Faithful to the explicit remediation contract. The runtime derives `not_needed` from confirmed composition evidence. Match, no match and service failure remain distinguishable and subject to permission at confirmation. |
| Unavailable operation permits retention of an existing result | Faithful to the updated system model. The confirmation exception is confined to availability, with permission checked separately. The automated tests exercise both operation withdrawal and connection loss. |
| Evaluation refused outright when a required resource is unavailable or disallowed | Supported by the updated release-authority rule. `server/platform/evaluation.ts:76–83` performs the readiness check before executing examples. A simulated directory-service outage remains a valid runtime example when the required operation and connection are available. |
| Release refusal events retained without a new history display | Consistent with the accepted requirement to record refusals and the exclusion of new screens. The immediate refusal reason is still delivered to the caller. Existing deployment records remain visible. |
| Keep last known content after refresh failure | Retaining context is compatible with the contract. Its current implementation leaves false or contradictory state assertions visible. See findings 2 and 8. Role and reset uncertainty have separate shortcomings in finding 3. |
| Restored eligibility for an exact definition | Correctly implemented for an unchanged set of requirements and available dependencies. The latest matching evaluation is used, and a missing passing result prevents publication. Findings 6 and 7 qualify the broader claim about current conditions. |
| Local, single-visitor trust boundary | The listener is explicitly bound to `127.0.0.1`, and the Express host check precedes the API and built application (`server/server.ts:7–22,35–43`). Reset remains outside the role-protected routers and requires explicit confirmation. The implementation preserves simulated identity. |

### Regression and upgrade evidence

- **Reset coverage.** The overlap tests exercise nine categories of work and inspect persisted state independently. The loop samples every query position initially, then advances by 37 after the first 40 positions (`server/regressions.test.ts:127–145`). Its comment describes every possible query count more strongly than the implementation supports. The tests also disregard the operation response, so they establish the final database condition at the sampled points without independently proving every required refusal outcome.
- **Response validation.** The focused checks include an empty question, inherited property name, duplicate question, settled question, false outage and incomplete conflict citations. They identify the rejection stage and include a valid positive control. Existing platform tests exercise the actual inference seam and the absence of confirmable work after rejection.
- **Confirmation and lost replies.** The server test deliberately breaks the post-commit read-back and verifies both the committed handoff and idempotent retry. The client tests distinguish refusal, unknown outcome and a refreshed confirmed proposal. Their stand-in case component limits the strength of the full-page claim.
- **Changed existing tests.** Removing the old one-task assertion is supported by the owner's decision and the replacement regression. Changing the disallowed lookup's expected stage to `permission` preserves the deployment refusal assertion. Neither change weakens an accepted product check.
- **Store upgrade.** The new migration adds the demonstration row without rebuilding existing business tables. The automated upgrade test constructs a current store and removes the new table and migration entry, then checks a draft and subsequent evaluation (`server/foundation.test.ts:133–151`). Independently, a store created using the actual `bda6a24` implementation retained the draft, evaluation identity, published version identity, 11 runs, saved handoff and two case-history events after the new migration. That supports the closeout's preservation claim, subject to the pending-proposal issue in finding 5.
- **Execution claims.** The reported clean installation, complete suite, original-version failure count, lint, typecheck, build and browser sessions were treated as existing evidence. They were not mechanically repeated. No separate browser traces, execution reports or product investigations were present.

### Scope and review boundaries

The implementation remains within the local simulated MVP. No manifest, lockfile, provider integration, authentication service, new screen or replacement business restriction appears in the delta. The additional demonstration migration, release events, response validation and local listener changes have direct relationships to accepted decisions.

The closeout's correction of the original one-task rule and its distinction between directory failure and permission withdrawal are supported by the governing evidence. Its broader statements that every invariant is preserved and every finding is shipped are stronger than the implementation establishes.

Ordinary Review is insufficient to establish security assurance for the changed session binding, local request boundary, persistence of untrusted responses and employee-confirmed business writes. Findings 1, 5 and 9 identify specific consequences within those boundaries. No security audit, public-deployment assessment, live-model assessment, dependency advisory investigation or accessibility conformance review was performed.

The review skill's referenced `.agentic-v2/investigations/v2-external-code-review.md` was absent. Its cited workflow, human-authority and artefact-naming documents were available and loaded.

All independent exercises used disposable in-memory state. No repository file or visitor database was modified.

## Unresolved disposition

human not yet decided