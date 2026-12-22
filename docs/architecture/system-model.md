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

**Release authority.** The developer may publish a fixed version only after every required example passes for that exact definition, including its instructions, prompt and workflow revisions. Edits require fresh evaluation; earlier results remain evidence about the earlier definition. Deployment separately checks target policy and resolves allowed resources there. It installs the published version alongside the default or replaces only the visitor's prior version. A failed deployment leaves the previous installation intact. Read back the installed definition to verify the result.

**Operational authority.** The server retains the reviewed proposal against its case, evidence and deployed version. At confirmation, recheck identity, permissions, environment, current business conditions, evidence and installed version. If relevant facts changed, require fresh review. Repeating the same confirmation must not duplicate work. Read back the saved handoff and case, keeping the run and its outcome traceable without treating a conversation or success message as the record.

## Read-only directory connector

The definition refers to a lookup operation, not a Development connection. Resolve a permitted local connection in the executing environment. A missing required connection prevents deployment. At runtime distinguish a possible representative, no match and service failure. Never convert a failure into a negative finding, use another environment's connection or treat a lead as ownership. The connector cannot contact anyone or write business records.

Reference points only: Microsoft Learn on [solutions](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/solutions-overview) and [connection references](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/create-connection-reference). No Microsoft dependency or product parity is implied.
