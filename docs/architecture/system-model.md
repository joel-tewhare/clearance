# Clearance system model

Status: living
Related: [Product brief](../briefs/clearance.md)

## Intent

A visitor composes and evaluates an agent inside an established company. As an employee, they can see how the released choices change evidence and internal work on a real, persisted fictional case. This is a local demonstration; “Production” means the company's simulated operational environment.

## Capabilities

### Compose a solution

The company supplies rights records, procedure, permitted supplementary sources, curated instructions, reusable task prompts and two handoff workflows. The developer selects resources and a handoff, not code or permissions. The default and visitor agents are definitions interpreted by the same runtime. Their names and origins do not select behaviour. Development evaluations exercise that runtime against Development resources.

### Evaluate and release

Compatibility asks whether a definition can run. Evaluation asks whether it meets a business expectation using Development examples. For example, a structurally valid specialist brief can fail because it omits the proposed use available in the customer notes. A correctly refused unsupported claim can pass. Neither result measures a live model.

### Investigate and hand off

Retrieve authorised evidence, assemble the actual task, and inspect the simulated response. Check structure, claims against the cited evidence and permitted actions independently. The employee reviews a proposal and confirms a research task or specialist brief. The case shows what was saved and what remains unresolved.

## Boundaries and invariants

- Recording and composition findings remain distinct. A lead is not confirmed ownership. Neither ownership nor an internal handoff grants permission.
- Instructions, simulated output and UI controls grant no authority. A malformed, unsupported or prohibited proposal cannot change business records. Rejection evidence is separate from business work.
- Development runs cannot act on employee cases. Deployment changes the executable definition, not the target's business records or permissions. Draft edits cannot change an installed agent.
- Identity provider, inference and directory service are simulated locally. No real providers, outbound correspondence or credentials.

## Authority and state

**Local isolation.** One local installation for one visitor. Reuse the existing React client, Express server and Knex/SQLite tooling, with logically separated environments in one store. The visitor selects a seeded persona; the server establishes the active identity and checks every operation and resource in context. Developers can release but cannot inspect Production cases. Employees cannot publish. Shared read-only company guidance is distinct from environment-specific records, run evidence and tasks. Work survives restart until an explicit, confirmed demo reset. This models role enforcement, not proof of a visitor's real identity.

**Local trust boundary.** The person at this computer is the only visitor. The server accepts connections and requests addressed to this machine only. Reset belongs to that person, not to a persona, so it needs explicit confirmation but no role.

**Demonstration context.** A reset ends the current demonstration and begins another. Work started before a reset cannot be saved after it: no evaluation, proposal, handoff, release, session or record crosses over.

**Authority at commitment.** Choosing a role, saving, evaluating, publishing, deploying, investigating, confirming and declining are interactive operations. Each commits only if the demonstration it began in is still current and, where it acts for a role, the session that requested it is still active and still holds that role. Authority is checked when the change is committed, not only when the request arrives. A refused operation changes nothing.

**What the visitor is told.** A page reports what saved state shows, not what a request hoped for. When a change's outcome is unknown, the page says so and then shows the saved state once it can read it. When it cannot read current state, it does not present what it last saw as current, and never claims that nothing was saved. A later failed read does not restore an earlier view over state that was already established. An absent role is not evidence that a reset happened.

**Release authority.** The developer may publish a fixed version only after every required example passes for that exact definition, including its instructions, prompt and workflow revisions. Edits require fresh evaluation; earlier results remain evidence about the earlier definition. Returning to an exact definition restores the eligibility its latest evaluation earned, provided every current required example passed, the resources it depends on are still available and permitted, and the evaluation belongs to the current demonstration. An evaluation is evidence only for the contract it was run against. That contract is the exact definition, each required example with the case it runs on, its enquiry and its expectation, and the Development evidence that definition supplies to that case. A material change to any of those inputs means the earlier evaluation no longer qualifies the definition, though it stays on record as it was. A change to company data the evaluation did not use does not. The evaluation records the definition, requirements and inputs it actually used, read together with the run rather than before it. Publication and deployment establish that qualification again when they commit, including the latest evaluation and its results. Unavailable resources block evaluation and release, but never hide earlier results or the means to choose differently. An earlier result is shown as describing the current draft only when the draft's definition can be resolved and matches it. Deployment separately checks target policy and resolves allowed resources there, and checks them again as it installs. It installs the published version alongside the default or replaces only the visitor's prior version. A failed deployment leaves the previous installation intact. Read back the installed definition to verify the result.

**Resource availability.** A company resource is available for use only while the revision the company currently offers is available. An older revision that is still marked available does not stand in for a withdrawn current one. Definitions keep the exact revisions they were built with, and those revisions stay readable as history.

**Operational authority.** The server retains the reviewed proposal against its case, evidence and deployed version. At confirmation, recheck identity, permissions, environment, current business conditions, evidence and installed version. If relevant facts changed, require fresh review. Repeating the same confirmation must not duplicate work. That rule is about one proposal: separately reviewed proposals may each be confirmed, even for the same case and kind of work. The employee sees everything a confirmation will save. Read back the saved handoff and case, keeping the run and its outcome traceable without treating a conversation or success message as the record.

**Preserved is not authorised.** Keeping a record through an upgrade, a reset or a change of rules does not keep its authority. A pending proposal may be confirmed only if its stored response still passes the current checks and its content is what that response supports. Whether the proposal consulted the directory, and what confirmation saves, come from the run and the checked response, not from preserved proposal content. An evaluation may qualify a release only under the requirements now in force.

## Read-only directory connector

The definition refers to a lookup operation, not a Development connection. Resolve a permitted local connection in the executing environment. A missing required connection prevents deployment. At runtime distinguish a possible representative, no match and service failure. Never convert a failure into a negative finding, use another environment's connection or treat a lead as ownership. The connector cannot contact anyone or write business records.

**Availability is not authority.** Three facts are checked separately: whether the company still offers the operation, whether this environment permits it, and whether its connection is available. All three are required to deploy or run an agent. At confirmation, a directory result already retrieved may stand as a historical, advisory lead while the operation or connection is unavailable. If permission has been withdrawn, a proposal that consulted the directory cannot be confirmed and needs fresh review under current authority.

Reference points only: Microsoft Learn on [solutions](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/solutions-overview) and [connection references](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/create-connection-reference). No Microsoft dependency or product parity is implied.
