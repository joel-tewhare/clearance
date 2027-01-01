# Closeout: Clearance MVP

Work: clearance-mvp
Status: complete
Related: [Plan](../plans/clearance-mvp.md), [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md)
Supersedes: none

## Shipped

- A visitor can enter as a rights researcher or a solution developer, in either order, and switch between them. The server decides what each may read and do.
- The researcher can investigate a sample enquiry with the company's agent, trace each finding to a record, see what is unresolved, and confirm or decline the proposed work.
- The developer can compose an agent from company resources, inspect its instructions, evaluate it on ten Development examples, publish the exact definition that passed, and deploy it beside the company's agent.
- Both agents run through one runtime. A brief built from previous cases fails evaluation because its evidence lacks the customer's proposed use. Choosing customer notes supplies it, and the brief passes.
- Work persists in SQLite across restarts until a confirmed reset.

All four passes ran continuously, so there are no separate pass reports. No dependencies changed.

## Not touched

`.agentic-v2/`, the unused Auth0 scaffolding, and everything the plan lists as out of scope.

## Invariants

Preserved. Recording and composition stay separate, leads are never confirmed holders, nothing grants permission, model output cannot write, and deployment moves definitions only.

## Deviations

None from the plan's scope. Four choices go beyond its wording and are worth a look:

- **Rehearse a missing connection.** This control lets a visitor see a blocked deployment. It can only make the connection check fail, never pass.
- **One open research task per case.** A second would ask the same question. Briefs may accumulate.
- **The directory is not asked again at confirmation.** Its answer is a lead recorded with the run. Internal evidence is re-read and compared.
- **The agent's name is part of its definition.** Renaming a draft therefore requires a new evaluation.

## Proof

- From a clean copy: `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (64 tests) and `npm run build` all pass.
- **Platform tests** use in-memory databases, plus a temporary file for the restart test. They cover role and environment denials, stale evaluation after an edit or a revision, blocked and failed deployments, rejected responses at each check, changed evidence before confirmation, simultaneous repeat confirmations, rollback, restart and reset.
- **Browser proof** ran against the built app with `NODE_ENV=production npm start` and a fresh store:
  - The company agent produced `TASK-1042-1` on *Midnight Avenue*, with the composition still unresolved.
  - A brief using previous cases passed 9 of 10 examples and could not be published. With customer notes it passed 10. Renaming it removed eligibility, and undoing the rename restored it.
  - The rehearsed deployment was blocked. Employees saw the new agent only after the real deployment, then saved `BRIEF-1042-1` beside the earlier task.
  - An incomplete enquiry, an approval request, a directory outage, a decline and an out-of-date confirmation each behaved as intended and saved nothing.
  - Saved work was present from a new server process. Reset restored the baseline and ended the session.
  - At 390px wide, the case file and workbench did not scroll sideways. Focus moved to errors, and to the safe option in the reset warning.

## Remaining limitations

- AI responses, the directory, sign-in and the Production environment are simulated. The checks are real, but nothing here shows how a live model would perform.
- The simulated AI follows the evidence and the requested action. It does not interpret the wording of the instructions, so revising them requires re-evaluation but would not change its answers.
- Enquiries are understood in one sentence form.
- There was no complete keyboard-only or screen reader session, no independent code review, and no human use yet.
- `npm ci` reports existing advisories in the dependency tree. They were not assessed here.
- The client bundle is about 575 kB before compression, which triggers Vite's size warning.

## Architecture

System model still accurate. No update needed.
