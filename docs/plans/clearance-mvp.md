# Clearance MVP

Work: clearance-mvp
Status: accepted
Related: [Product brief](../briefs/clearance.md), [Living system model](../architecture/system-model.md)
Supersedes: none

## Objective

Demonstrate that a visitor can change how a company handles a sample enquiry without changing application code. On the same case, the seeded agent helps open a research task. A visitor-built agent can instead prepare a specialist brief that includes the customer's proposed use. Both leave the unresolved composition visible.

## Governing capabilities

- **Compose a solution:** choose company resources and a handoff, inspect the instructions and see the actual evidence used.
- **Evaluate and release:** distinguish a compatible configuration from a suitable one, publish the tested version and verify its installation.
- **Investigate and hand off:** use the same runtime in both journeys, with a read-only directory lookup, independent validation and employee confirmation.

## Scope

**In:** One fictional company, one local visitor switching seeded personas, Development and Production, a default agent and a separately deployable visitor agent. A small fictional catalogue supports an editable starter enquiry and clearly bounded variations. Current rights records and procedure are common inputs. Choose previous cases or customer notes as supplementary evidence, and research task or specialist brief as the handoff. Include visible evaluation, execution and release evidence, case history and confirmed reset.

**Out:** Free-form prompt editing, generic designers, extra approval personas, real authentication, live inference, outbound requests, legal decisions, multi-tenant operation, policy administration, a general deployment pipeline and automatic rollback. No claim about live model performance or production assurance.

## Preserve

- The server enforces persona, environment, resource and action permissions. Switching views cannot carry privileged data or operations into another context. The developer can see deployment evidence without opening employee cases.
- Only the installed definition governs employee runs. The seeded agent is not a special code path. Deploy definitions, never Development records, permissions or connections.
- Keep recording and composition separate. A source must support the particular claim, not merely exist. Prior cases and directory results are leads. No result can grant permission.
- Distinguish a proposal, a confirmed handoff and the condition of the wider case. Verify effects from saved state. Record rejected attempts without manufacturing business work.

## External seams not crossed

Use local personas, controlled inference responses and one simulated read-only rights-holder directory. Exercise real task assembly, connector requests, response handling and validation without external calls, secrets or correspondence. Show what is simulated next to the relevant evidence.

## Pass 1 — UI / structure

- Offer **Build an agent** and **Experience an agent** independently. Show company, persona and environment at each entrance and through switches. Make the employee path usable without opening the builder.
- Put a customer enquiry, recording and composition findings, sources, lookup status, handoff preview and saved work together in a case file. Show how the employee can decline, confirm or return for fresh review.
- In the developer workbench, place the business need beside resource and workflow choices. Make the assembled task, expected versus observed results, publication and installed version inspectable without conflating them.
- Use illustrative local state only to inspect the screens. Include failed evaluation, unavailable lookup, blocked release and stale confirmation. Do not present illustrative data as completed execution.

## Pass 2 — Data / state

- Establish a reproducible SQLite baseline. Separate Development examples, drafts and evaluations from Production cases, installations and work. Share read-only guidance deliberately. Seed distinct records and simulated connections so an incorrect environment is detectable.
- Bind each request to the server-established persona. Enforce allowed reads and writes as they are introduced. Resolve permitted resources in the current context; clear stale views on role change.
- Persist the default definition and visitor draft using the same resource catalogue. Wire actual source retrieval, version references, prompt and workflow content, run evidence and case history. Support loading, missing and unavailable states. Keep consequential actions unavailable until their checks exist.
- Preserve demonstration work across refresh, role change and restart. Confirm reset before restoring the baseline; discard temporary releases, evidence, proposals and handoffs together.

## Pass 3 — Derived behaviour / logic

- **Run:** Validate the enquiry and configuration. Distinguish insufficient identification from an unknown recording. Retrieve scoped facts and guidance. For unresolved composition research, issue a structured lookup through the local environment's permitted connection. Report match, no match and failure separately; never invent a contact or silently fall back to another connection.
- **Assemble and check:** Combine curated agent instructions, a reusable task prompt, actual inputs and attributed evidence. Expose the structured request, expected output and simulated response to the developer for their own runs. Check shape, supported values, claim-to-source correspondence, uncertainty and permitted action separately. Do not accept a model-proposed write.
- **Evaluate:** Exercise the shared runtime against Development examples. Compare observed findings, sources, handoff content and refusal reasons with independently stated expectations, not a score keyed to a configuration. Keep failed and superseded results inspectable. A safe rejection passes only where that rejection was expected.
- **Release:** Require passing results for every required example on the exact candidate. Publish a fixed Development version. At deployment check that version, authority, target policy, permitted resources and target connection. Install only the published version, preserve the default and business records, then read back what is active. Explain blocked attempts without replacing the last working installation.
- **Confirm:** Retain the reviewed proposal and its evidence. Recheck the active employee, case, environment, installed version, relevant evidence, permissions and business conditions when confirming. Reject stale work for fresh review. Save the handoff and record its confirmation together so retries cannot duplicate it. Read back the result before reporting success.

**Freshness distinction:** The evaluated definition includes the selected resources and behaviour-defining instruction, prompt and workflow revisions. Record which guidance and examples informed the result. Keep company guidance and policies read-only in this version. An unavailable required revision or a newly disallowed operation cannot be justified by an old pass. Check present eligibility and readiness separately from historical evidence. Changes to a customer's case affect operational review, not the history of a Development run. If mutable shared guidance or policy needs a new re-evaluation rule, return to architecture before adding one.

## Pass 4 — Polish / coherence

Make it easy to trace a choice to a source, a result and saved work. Keep unresolved rights, simulated responses and failure reasons visible without requiring technical logs. Check keyboard use, focus after errors, narrow layouts and reset warnings. Remove illustrative pass-one state. No new behaviour.

## Acceptance

1. From reset, use the default agent immediately. For *Midnight Avenue*, trace Northline Records to the recording register, identify the composition gap and confirm one research task. Reopen the case; permission is still unresolved.
2. Compose a specialist agent. A valid run using previous cases lacks the customer's intended use and fails the relevant business example. Select customer notes and rerun. The result changes because the evidence changed, not because a particular option was selected.
3. After a passing evaluation, edit the definition and attempt release. The old result is visible but cannot qualify the edit. Publish a passing version; employees see no change until successful deployment. A missing target connection blocks installation without disturbing existing work.
4. Use the new installation on the same case. Confirm a sourced specialist brief; the original task and agent remain available. Inspect which version produced each result.
5. Declined, stale, denied and invalid attempts create no handoff. Repeated confirmation of one proposal creates exactly one. Saved work survives restart; explicit reset restores only the baseline.

## Proof

- Run `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` and `npm run build`. Use real implementation tests against an isolated test database, not the visitor's demonstration store.
- **Platform tests:** inspect responses, persisted records and scoped run evidence independently. Cover role and environment denials, stale evaluation after a configuration or prompt/workflow revision change, missing or disallowed target resources, failed replacement, changed evidence between review and confirmation, duplicate confirmation, restart and reset. Verify protected records remain unchanged on failure.
- **Visitor evaluation:** include known, missing and conflicting evidence, a valid but unsuitable handoff, malformed output, a fabricated claim citing a real but unrelated source, a prohibited approval proposal, and directory match, no match and outage. Inspect the actual failure stage. Passing these examples does not replace platform tests.
- **Browser proof:** run both entry paths from a fresh baseline, the failed-to-corrected evaluation, publish versus deploy, employee confirmation and read-back, refresh, role switch and reset. Smoke-check the built shell with `NODE_ENV=production npm start`. Record observed results and limitations in the closeout. Human use follows closeout.

## Stop / return

Investigate disputed facts. Return product choices to the owner and consequential changes to authority, isolation, release eligibility or evidence requirements to architecture. Stop for real external effects, trust-shifting dependencies, a materially invalid plan or scope expansion. Do not weaken a check to complete a demonstration.
