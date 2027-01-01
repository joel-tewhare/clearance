# Review

Work: clearance-mvp  
Status: complete  
Related: docs/briefs/clearance.md, docs/architecture/system-model.md, docs/plans/clearance-mvp.md, docs/closeouts/clearance-mvp.md  
Supersedes: none

Reviewed: The complete implementation delta, its platform tests, the four disclosed deviations, remaining limitations and supporting closeout claims.  
Branch / base: feat/clearance-mvp / main  
Governing contracts loaded: docs/briefs/clearance.md, docs/architecture/system-model.md, docs/plans/clearance-mvp.md, docs/closeouts/clearance-mvp.md, .agentic-v2/skills/review.md, .agentic-v2/methodology/workflow.md, .agentic-v2/methodology/human-authority.md, .agentic-v2/conventions/artefact-naming.md  
Existing proof: Three platform test files and the closeout’s reported 64 passing tests, clean installation, typecheck, lint, build and browser exercises. Targeted independent checks used isolated, in-memory SQLite databases and the implementation’s actual runtime and rendering components.  
Reviewer: Codex CLI / v2 review (read-only)

## Findings

### 1. An evaluation can survive a confirmed reset and qualify a subsequent draft

**Claim** — Reset does not reliably restore only the baseline when work is already running.

**Evidence / location** — `server/platform/evaluation.ts:79–121` reads the draft and executes the examples before starting the transaction that persists the evaluation. `server/db/baseline.ts:25–30` deletes and reseeds the store transactionally, reusing the seeded identities and example identifiers. `server/platform/release.ts:35–68` subsequently recognises qualifying results by fingerprint.

An independent in-memory exercise started `evaluateDraft` and `resetDemonstration` together. Both completed successfully. The resulting store contained zero drafts, one evaluation and ten runs. Saving the same choices again immediately produced an eligible draft without another evaluation. An overlapping employee investigation also left a run and pending proposal after reset.

The existing reset test exercises sequential operations only (`server/foundation.test.ts:118–131`). The reset control remains available independently of evaluation and investigation progress (`client/components/Layout.tsx:78–117`).

**Affected contract** — `docs/architecture/system-model.md:33–35`, `docs/plans/clearance-mvp.md:45–47,69`, `docs/closeouts/clearance-mvp.md:14,44`.

**Consequence** — A visitor can receive a successful reset and subsequently encounter evidence or proposals from before that reset. Previous evaluation evidence can restore publication eligibility in the supposedly fresh demonstration.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 2. Research tasks can contain customer information omitted from the confirmation preview

**Claim** — The employee can confirm saved content that the handoff preview does not disclose.

**Evidence / location** — Customer notes and research tasks are an explicitly supported combination (`server/release.test.ts:95–101`). `server/platform/inference.ts:53–64` extracts the proposed use whenever the note is available. `server/platform/runtime.ts:270–282` includes that use in both kinds of handoff. `server/platform/casework.ts:109–120,244–254` persists the complete proposal content.

`client/components/ui.tsx:154–181` displays proposed use exclusively for specialist briefs. Both the confirmation preview and the saved-work reader use this component (`client/components/RunResult.tsx:94–113`, `client/components/CaseFile.tsx:196–205`).

An independent exercise evaluated and installed a customer-notes research agent, confirmed its task and rendered the actual preview component. The saved task included the customer’s proposed use and `NOTE-1042`. The rendered preview omitted that content.

**Affected contract** — `docs/briefs/clearance.md:23–25,35–36`, `docs/architecture/system-model.md:22,37`, `docs/plans/clearance-mvp.md:29,38,55`.

**Consequence** — Inspecting the evidence separately does not tell the employee which information will be copied into the task. The confirmation and subsequent read-back conceal part of the saved business record.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 3. Confirmation ignores withdrawal of directory permission as well as connection availability

**Claim** — The disclosed decision to retain a point-in-time directory lead has a broader implementation effect than the closeout describes.

**Evidence / location** — The closeout says the directory is not queried again and internal evidence is compared (`docs/closeouts/clearance-mvp.md:32`). The implementation deliberately excludes directory results from the evidence fingerprint (`server/platform/evidence.ts:106–112`).

However, `server/platform/definitions.ts:219–234` combines lookup permission and connection availability into one readiness check. `server/platform/casework.ts:171–190` disregards every failure at that stage during confirmation.

An independent exercise withdrew Production permission for `rights-holder-lookup` after review. Confirmation still succeeded and saved the lead carrying `DIR-5517`. The stale-confirmation tests cover withdrawn source and workflow permissions, but omit withdrawn lookup permission (`server/casework.test.ts:231–270`).

**Affected contract** — `docs/architecture/system-model.md:37,41`, `docs/plans/clearance-mvp.md:55–57,80`, `docs/briefs/clearance.md:44`.

**Consequence** — A temporary directory outage and a policy withdrawal receive identical treatment. Retaining a historical lead without making a fresh request is consistent with the connector’s advisory purpose. Whether previously retrieved directory evidence remains usable after permission is withdrawn is a separate authority decision. The governing documents do not establish that exception.

**Confidence** — confirmed defect in the distinction between the two checks. The intended treatment of retained evidence remains unresolved.  
**Kind** — contract mismatch  
**Severity** — high  
**Route hint** — `architect`

### 4. An unavailable revision prevents inspection of historical evidence and recovery through the workbench

**Claim** — The unavailable-revision behaviour extends beyond preventing an invalid release.

**Evidence / location** — `server/platform/draft.ts:21–34` requires the current draft’s revisions to load successfully before returning a fingerprint. `server/platform/definitions.ts:108–119` throws when a revision is unavailable.

Both `workbenchView` and `evaluationDetail` depend on that successful resolution (`server/platform/release.ts:72–90`, `server/platform/evaluation.ts:161–169`). The client replaces the whole workbench with an error when retrieval fails (`client/components/Workbench.tsx:14–39`).

After evaluating and publishing a research agent, an independent exercise marked its current workflow revision unavailable. Both workbench retrieval and retrieval of the already-persisted evaluation failed with the missing-revision refusal.

The existing deployment test verifies that the installation remains unchanged, without checking subsequent access to the workbench or historical evidence (`server/release.test.ts:190–216`).

**Affected contract** — `docs/architecture/system-model.md:35`, `docs/plans/clearance-mvp.md:46,53–57,67`, `docs/closeouts/clearance-mvp.md:12,38`.

**Consequence** — The developer loses access to the very evidence needed to understand the block, inspect earlier results or select another available workflow through the interface. Historical records remain stored but inaccessible through their intended views.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 5. Independent response validation accepts unsupported questions and incomplete evidence for conflicts

**Claim** — Some malformed or misleading responses pass all five checks and become confirmable proposals.

**Evidence / location** — `server/platform/checks.ts:73–82` uses the truthiness of the first unknown question code to determine whether validation failed. An empty string consequently passes. `server/platform/checks.ts:135–152` verifies that required questions are present without checking whether additional questions contradict established facts.

For conflicting findings, `server/platform/checks.ts:100–111` accepts any cited entry about the right, including a single entry or no references. The conflict itself is derived from the full retrieved evidence (`server/platform/findings.ts:25–37`).

Independent exercises using the existing inference-provider seam reproduced all of the following:

- An empty question code passed and was persisted as `null` in a confirmed handoff.
- A confirmed recording acquired the unsupported question “Which recording entry is correct?”
- A successful directory match acquired the question about the directory being unavailable.
- A conflicting composition finding passed while citing only `COM-2418-A`, although the disagreement depends on both entries.

The existing response tests include omission of a required question, but do not cover these cases (`server/casework.test.ts:153–212`).

**Affected contract** — `docs/briefs/clearance.md:25,45`, `docs/architecture/system-model.md:22,27`, `docs/plans/clearance-mvp.md:28,52`, `server/db/baseline.ts:56–66`.

**Consequence** — The validator can endorse contradictory uncertainty or a finding whose cited evidence cannot establish it. A malformed question can reach saved business work. The seeded inference provider ordinarily produces valid answers, which limits present visitor exposure but does not establish the claimed independent validation boundary.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — high  
**Route hint** — `local-fix`

### 6. The one-task rule introduces a business invariant beyond confirmation idempotency

**Claim** — The disclosed rule is implemented accurately, but its authority and full effect are absent from the accepted contract.

**Evidence / location** — `docs/closeouts/clearance-mvp.md:28–31` describes one open research task per case, with accumulating briefs. `server/platform/casework.ts:26–31,83–89,192–196` suppresses subsequent research proposals and rejects independently reviewed proposals once any research task exists on the case.

The handoff table has no open or closed status (`server/db/migrations/20261223000000_clearance.js:191–201`). Every saved research task therefore counts as open for the lifetime of that demonstration. The implementation checks the case and handoff kind, without comparing the question, evidence or agent. The test explicitly exercises two distinct proposals (`server/casework.test.ts:283–290`).

The accepted requirement concerns repeated confirmation of **one proposal** (`docs/architecture/system-model.md:37`, `docs/plans/clearance-mvp.md:55,69`). The methodology reserves new invariants and product behaviours for human acceptance (`.agentic-v2/methodology/human-authority.md:64–72,79–89`).

**Affected contract** — Operational authority, visitor choice and the plan’s stop conditions (`docs/plans/clearance-mvp.md:20,80`).

**Consequence** — A newly deployed research agent cannot prepare another research task on a previously investigated case, even when its supplementary evidence differs. A second independently reviewed proposal can become stale solely because another task was confirmed. This is a consequential product rule beyond retry protection. The rationale may be reasonable, but the repository contains no governing acceptance of it.

**Confidence** — confirmed implementation behaviour and contract extension  
**Kind** — contract mismatch  
**Severity** — medium  
**Route hint** — `human`

### 7. Directory operation availability is not enforced

**Claim** — The catalogue can mark the required lookup operation unavailable while deployment and execution continue to succeed.

**Evidence / location** — The catalogue explicitly models operation resources and their availability (`server/db/migrations/20261223000000_clearance.js:25–41`, `server/db/baseline.ts:179–185`). The definition names the operation (`server/platform/definitions.ts:90–101`).

Readiness checks catalogue availability for sources and pinned revisions, but the lookup check consults only environment policy and the connection (`server/platform/definitions.ts:173–197,219–234`). Runtime subsequently resolves the connection directly (`server/platform/runtime.ts:167–184`).

An independent exercise marked the `rights-holder-lookup` catalogue entry unavailable after publication. Deployment succeeded and an employee run returned a directory match.

**Affected contract** — `docs/architecture/system-model.md:35,41`, `docs/plans/clearance-mvp.md:45–46,54–57,74`.

**Consequence** — An unavailable required resource can remain executable despite the catalogue expressing otherwise. The existing tests distinguish missing connections and disallowed operations, leaving this separate state uncovered (`server/release.test.ts:177–216`).

**Confidence** — confirmed implementation behaviour. The intended distinction between catalogue withdrawal and environment policy is not explicitly documented.  
**Kind** — meaningful risk  
**Severity** — medium  
**Route hint** — `architect`

### 8. A failed confirmation response can produce a false statement about saved work

**Claim** — The employee interface asserts that nothing was saved whenever confirmation or decline returns an error, including when the server’s final state is uncertain.

**Evidence / location** — The confirmation transaction completes before the separate saved-handoff read-back (`server/platform/casework.ts:205–271`). A read-back error can therefore follow a committed handoff. The HTTP client also reports a lost response as an error (`client/apis/clearance.ts:28–42`).

`client/components/RunResult.tsx:50–55,81–83` renders “Nothing was saved” for every such error. The same component can simultaneously display a refreshed confirmed proposal (`client/components/RunResult.tsx:125–129`). The case refetch occurs through `client/components/CaseFile.tsx:48–49,173–174`.

The platform rollback test exercises failure inside the transaction (`server/casework.test.ts:272–281`), a different failure boundary.

**Affected contract** — `docs/briefs/clearance.md:25`, `docs/architecture/system-model.md:37`, `docs/plans/clearance-mvp.md:29,55,61`.

**Consequence** — A committed handoff followed by a failed read-back or lost response can leave the employee with contradictory information about whether work was saved. Retry protection limits duplication but does not remove that confusion.

**Confidence** — grounded risk  
**Kind** — concrete defect  
**Severity** — medium  
**Route hint** — `local-fix`

### 9. Some rejected release attempts leave no durable rejection evidence

**Claim** — The rejection record is incomplete across the release workflow.

**Evidence / location** — `server/platform/release.ts:99–119` throws on an ineligible publication before recording an event. An unknown deployment version also throws before the deployment record is established (`server/platform/release.ts:145–157,195–217`). The route error handler returns the refusal without recording it (`server/routes/api.ts:136–149`).

An independent exercise attempted publication after renaming a passing draft. Publication was correctly refused, while the persisted event count remained unchanged.

Other rejection paths do retain evidence, including wrong-role access, stale confirmation and failed deployment readiness (`server/platform/session.ts:85–96`, `server/platform/casework.ts:228–235`, `server/platform/release.ts:219–220`).

**Affected contract** — `docs/architecture/system-model.md:27`, `docs/plans/clearance-mvp.md:29,54`.

**Consequence** — A refused publication can disappear from the durable history even though the interface explains that refusal at the time. The record cannot consistently distinguish an attempted release from one that was never attempted.

**Confidence** — confirmed defect  
**Kind** — contract mismatch  
**Severity** — medium  
**Route hint** — `local-fix`

### 10. The enquiry parser misclassifies some missing identifiers

**Claim** — The supported sentence form can produce an unknown-recording refusal when an artist is actually missing.

**Evidence / location** — `server/platform/runtime.ts:49–55,115–140` accepts non-empty regex captures before cleaning them, without subsequently requiring meaningful title and artist values. Independent exercises returned `unknown_recording` for both `Can we sample Midnight Avenue by ?` and `Can we sample Midnight Avenue by ""?`.

The interface invites the visitor to try omitting the artist (`client/components/CaseFile.tsx:100–104`). Existing tests cover omission of the whole artist clause (`server/casework.test.ts:106–121`).

**Affected contract** — `docs/plans/clearance-mvp.md:51`, `docs/closeouts/clearance-mvp.md:43,51`.

**Consequence** — A visitor receives an assertion that the register lacks a recording when identification is incomplete. No handoff is created.

**Confidence** — confirmed defect  
**Kind** — concrete defect  
**Severity** — low  
**Route hint** — `local-fix`

## Residual / exclusions

### Assessment of the disclosed decisions

| Decision | Fit with governing documents | Accuracy and completeness of disclosure |
|---|---|---|
| Rehearse a missing connection | Fits the accepted demonstration of blocked deployment. The check remains restrictive and the real connection is preserved (`docs/plans/clearance-mvp.md:40,54,67`). | Accurate. The server can withhold a connection but cannot supply one through rehearsal. The rehearsal is labelled and retained in deployment history (`server/platform/release.ts:189–220`, `client/components/ReleasePanel.tsx:79–100,143–165`, `server/release.test.ts:218–232`). |
| One open research task per case | Extends the accepted business contract. Distinct-proposal suppression is separate from confirmation idempotency. | Accurate in describing the asymmetry between tasks and briefs. Incomplete about the absence of task closure, suppression across agents and rejection of previously reviewed proposals. See finding 6. |
| No fresh directory request at confirmation | A recorded advisory lead is consistent with the brief’s statement that neither handoff requires a positive match (`docs/briefs/clearance.md:44`). The permission boundary remains unresolved. | Accurate about retrieval and internal evidence comparison. Incomplete about ignoring withdrawn lookup permission as well as unavailable connections. See finding 3. |
| Agent name included in the evaluated definition | Consistent with the exact-definition rule. The name does not select runtime behaviour, preserving `docs/architecture/system-model.md:14,35`. The contract does not explicitly require cosmetic edits to invalidate evaluation. | Accurate, subject to an important qualification. Publication eligibility is fingerprint-based. Reverting a rename restores the earlier qualifying result, as the browser proof acknowledges (`docs/closeouts/clearance-mvp.md:33,41`, `server/platform/definitions.ts:90–101,135–138`, `server/platform/release.ts:35–68`). Independently reproduced. |

The closeout’s assertion that there were no scope deviations and that the system model needs no update (`docs/closeouts/clearance-mvp.md:28,56–58`) is too strong. The task restriction introduces a lasting product rule. The treatment of withdrawn directory permission introduces an unresolved evidence-authority distinction. Neither has durable acceptance in the governing documents.

### Additional release semantics

The implementation uses the latest evaluation of each fingerprint, permits a previously evaluated exact definition to regain eligibility after intervening edits, and prevents publishing the same fingerprint twice (`server/platform/release.ts:30–68`, `server/db/migrations/20261223000000_clearance.js:126–133`). These choices are compatible with interpreting qualification as belonging to the exact definition. The distinction between a changed definition and an intervening edit is demonstrated in the closeout, although the latest-result and single-publication rules are not separately disclosed.

### Assessment of remaining limitations

| Disclosed limitation | Assessment |
|---|---|
| Simulated AI, directory, sign-in and Production | Accurate and expressly within scope (`docs/briefs/clearance.md:42–50`, `docs/architecture/system-model.md:8,29–33`). The directory has separate local listings and the server establishes seeded identities (`server/platform/directory.ts:13–50`, `server/platform/session.ts:18–68`). |
| Instructions do not determine simulated answers | Accurate. The assembled request contains the curated text, while the deterministic response uses evidence, lookup status and expected action (`server/platform/runtime.ts:187–206`, `server/platform/inference.ts:44–69`). Revision changes affect qualification independently (`server/release.test.ts:141–152`). The limitation is compatible with the accepted simulation boundary. The workbench’s description that the instructions guide the AI is less precise than the closeout (`client/components/Workbench.tsx:185–194`). |
| One supported enquiry form | Substantially accurate. The parser allows minor variations, including “Can I”, quoting and optional punctuation (`server/platform/runtime.ts:49–55`). The restriction fits the bounded catalogue. Finding 10 concerns classification within that boundary. |
| No complete keyboard-only or screen reader session, independent review or human use | The absence of those activities before closeout is an implementer-reported limitation. The code contains focus management and a reset warning (`client/components/ui.tsx:52–69`, `client/components/Layout.tsx:87–119`). Repository evidence cannot independently establish the extent of the reported manual exercises. Human use was explicitly expected after closeout (`docs/plans/clearance-mvp.md:76`). |
| Existing dependency advisories | The branch delta contains no manifest or lockfile changes, supporting the no-dependency-change claim (`docs/closeouts/clearance-mvp.md:16,53`). Advisory presence and exposure were not independently assessed. Continuous assurance and a dependency security audit are outside this review. |
| Approximately 575 kB client bundle | Supported by the existing local build output, whose JavaScript asset measures 574,896 bytes. The warning is plausible. The build was not independently regenerated, so correspondence between that ignored output and a clean branch build was not established (`docs/closeouts/clearance-mvp.md:37,54`, `package.json:15–17`). |

The limitations are candid about simulation and proof coverage. They do not disclose the behavioural gaps established in the findings.

### Supported implementation claims

- **Shared execution.** Both employee and Development runs invoke the same runtime. The baseline agent uses the same definition resolution as visitor agents (`server/db/baseline.ts:222–237`, `server/platform/casework.ts:66–80`, `server/platform/evaluation.ts:91–102`).
- **Evidence-driven evaluation.** The specialist-brief example compares the proposed use actually produced. Removing that fact from customer notes causes failure with unchanged choices (`server/platform/evaluation.ts:65–71`, `server/release.test.ts:58–100`). This supports the central product demonstration.
- **Release separation.** Publication and deployment are distinct. Visitor replacement is transactional, preserves the default installation and performs read-back (`server/platform/release.ts:94–123,223–265`, `server/release.test.ts:234–260`).
- **Confirmation idempotency.** The confirmed-proposal path, transactional save and database uniqueness constraint support one saved handoff per proposal (`server/platform/casework.ts:205–209,244–271`, `server/db/migrations/20261223000000_clearance.js:191–200`, `server/casework.test.ts:222–229`).
- **Rights separation.** The seeded evidence, runtime and ordinary response checks preserve the distinction between recording, composition, leads and permission. The default task and subsequent specialist brief are exercised on the same case (`server/casework.test.ts:51–104,309–329`). Finding 5 qualifies the broader validation claim.
- **Directory outage.** The closeout’s statement that an outage saved nothing describes a possible browser interaction, not a general prohibition on saving work (`docs/closeouts/clearance-mvp.md:43`). Independent confirmation of a task during the seeded outage succeeded. This fits the brief’s explicit allowance for handoffs without a positive match (`docs/briefs/clearance.md:44`).

### Proof and review boundaries

The closeout is the only discovered execution report. No separate product investigations, pass reports or browser proof artefacts were present. The absence of pass reports is disclosed (`docs/closeouts/clearance-mvp.md:16`). The review skill’s referenced `.agentic-v2/investigations/v2-external-code-review.md` was absent. Its cited methodology and naming files were available and loaded.

The accepted plan differs from the base only in its status transition from draft to accepted. The branch contains no implementation-time changes to the brief or living system model.

The reported clean installation, complete test run, lint, typecheck, build and browser observations were treated as existing evidence. They were not independently repeated. The restart test specifically verifies a draft and session across database reopening (`server/foundation.test.ts:133–149`). Saved handoff persistence across a new server process is supported by the closeout’s reported browser observation (`docs/closeouts/clearance-mvp.md:44`), without an independently preserved browser trace.

All independent implementation exercises used disposable in-memory state. No visitor database or repository file was modified.

**Trust boundary.** Ordinary Review is insufficient to establish security assurance for this implementation. It introduces server-managed role enforcement, persistent visitor input and employee-confirmed business writes. In particular, the reset endpoint accepts its confirmation value outside the role-protected routers (`server/routes/api.ts:54–70`), and the server does not explicitly restrict its listener to loopback (`server/index.ts:5–12`). The governing model assumes one local visitor and simulated identity (`docs/architecture/system-model.md:33`). Whether the actual access boundary satisfies that assumption is a human trust decision. No external exposure or exploitation is asserted. No security audit was performed.

The implementation remains a local, simulated Contractual MVP. This review makes no production-readiness, live-model quality, accessibility conformance or Assured verification claim.

## Unresolved disposition

human not yet decided