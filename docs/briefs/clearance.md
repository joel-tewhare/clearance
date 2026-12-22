# Clearance

Work: clearance
Status: accepted
Related: Clearance: Project Inception Brief (supplied by the project owner)
Supersedes: none

## Intent

Let a visitor improve how a fictional music rights company handles a sample enquiry, then experience the result as an employee. The test of Clearance as a platform is whether the visitor can change what evidence an agent uses and what useful work it can prepare, without changing application code.

In the fictional company, a researcher has to reconcile a customer message, rights records and company guidance, then copy findings into a handoff. Clearance should save that repeated work while making gaps easier for the next person to spot. It is a local demonstration, not a Microsoft implementation or a licensing service.

## Users

- **Solution developer:** given a business need and existing company resources, configure an agent, examine failures and release a suitable version.
- **Employee:** start immediately with a company agent, check its findings and decide whether to act. No builder knowledge required.

One visitor can try either role first and switch between them. Each role has distinct permissions.

## Success

- On the same enquiry, a visitor can explain why two deployed agents offer different help, inspect their sources and find the resulting work on the case after a refresh.
- A developer can see a configuration pass compatibility checks yet fail a business example, understand why, change a selection and rerun it. An unreleased edit has no effect on employees.
- An employee can tell what the company knows, what remains uncertain, what was proposed and what actually changed. A refused or failed action leaves no misleading success message or unintended business change.

## Core flow

1. **Experience an agent.** Open the default Rights Research Agent with an editable starter enquiry: “Can we sample *Midnight Avenue* by The Satellites?” The fictional register names Northline Records for this recording. The underlying composition is unresolved. Inspect a simulated directory lookup for possible leads, check each finding against its source, then confirm creation of a research task to establish who represents the composition. Reopen the case to see the task and the still-unresolved request.
2. **Build an agent.** Compose a new agent from company resources, not a copy of the default. For example, a specialist needs the proposed use, supporting records and unanswered questions together. Choose the evidence to consult and the kind of handoff to prepare. Inspect the curated agent instructions, reusable task prompt, structured inputs and expected output, then see the actual task assembled with retrieved evidence.
3. **Evaluate and release.** Try the draft on Development examples without touching employee cases. For example, a prior case may offer a useful research lead but cannot describe this customer's intended use. A specialist handoff missing that detail fails the example even if it is technically valid. Include the customer notes, rerun and inspect the difference. Show what prevents release. Publish and deploy the evaluated version when eligible.
4. **Check the difference.** Switch to the employee view. The new agent appears alongside the original. On the same enquiry, review and save an internal specialist brief instead of opening another research task. Check the saved brief, its origin and the outstanding rights question. Neither action grants permission.

## UX shape

Offer two direct entrances into one recognisable company. Keep role and environment visible. Give the developer a workbench with the business request, choices and inspectable run results together. Give the employee a case file with the enquiry, separate recording and composition findings, linked evidence, a proposed action and a history of completed work. Put the case first, not a transcript. Label simulations and supported inputs plainly.

## Scope

**First version**

- One fictional organisation, local Development and Production contexts, a ready-to-use company configuration and a separately releasable visitor configuration. Both use the same resources and execution path.
- Start with two independent decisions: supplementary evidence (previous cases or customer notes) and handoff (research task or specialist brief). Keep current rights records and company procedure available to both. History offers leads, not proof of current ownership.
- Include one simulated, read-only rights-holder lookup. Show the difference between a possible contact, no match and an unavailable service. The lookup supplies context, not permission or an external action. Neither internal handoff requires a positive match.
- Real retrieval, role and policy checks, evaluation, release, employee-confirmed internal handoffs and execution evidence. Simulate inference and external identity. Independently check the structure, evidence and permitted actions of simulated responses. Make malformed results, conflicting evidence, unsupported requests, fabricated claims and denied actions observable. A safe refusal can be a passing evaluation.
- Keep work across refreshes, role changes and restarts; offer an explicit reset to the known starting point.

**Out**

Free-form instruction or prompt editing, real providers, outbound correspondence, negotiation, permission decisions, arbitrary workflows or app design, tenant administration and a full release pipeline. Simulated results cannot measure real model quality or prove better prompting.

## Open questions

None outstanding for the first version.

## Domain basis

For a direct sample of an existing recording, [APRA AMCOS NZ's sampling guidance](https://www.apraamcos.co.nz/resources/creativity/sampling) distinguishes the recording from the underlying work. Its [ownership search guidance](https://www.apraamcos.co.nz/music-licences/select-a-licence/find-a-copyright-owner) distinguishes identifying a rights holder from obtaining authorisation. The example, handoffs and evaluation expectations above are fictional proposals, not industry requirements.
