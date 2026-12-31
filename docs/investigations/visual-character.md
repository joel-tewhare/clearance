# Investigation: visual character of Clearance

Work: clearance-mvp-visual-character
Status: complete
Related: [DESIGN.md](../../DESIGN.md), [Visual investigation](visual-design.md), [Visual closeout](../closeouts/clearance-mvp-visual.md), [Product brief](../briefs/clearance.md), [UX closeout](../closeouts/clearance-mvp-ux.md)
Supersedes: none

## Question

After Operational studio established a consistent visual system, where does Clearance still lack a distinctive identity, and which original visual directions could give the employee case and developer workbench a shared character appropriate to music-rights research and enterprise agent development, without changing capabilities, architecture, residual engineering limitations or the accepted information hierarchy?

## Evidence

Inspected the built Operational studio application at `http://localhost:3100` on a fresh store. Walked the employee case for *Midnight Avenue* through investigation, then the developer workbench through a saved Brief Builder draft that failed 9 of 10 examples because proposed use was missing. `DESIGN.md` and the current client chrome were read as the accepted visual contract and its implementation. Prior UX hierarchy, operational honesty, supporting evidence and optional engineering notes were treated as accepted constraints, not as a visual identity. Design references were taken from [Refero Styles](https://styles.refero.design/) and related professional workspaces. No product code, `DESIGN.md`, architecture, residual finding, earlier review, investigation or closeout was changed.

### What Operational studio achieved

The first visual pass did what it set out to do. Tokens, type scale, panel padding, button height, focus rings and environment bands are now consistent. The workbench request shares the same column width as Compose, Evaluate and Release. Engineering notes sit on an inset surface and name their subject. Narrow layouts keep the header usable and stack evaluation comparisons. Contrast of the main text pairs meets WCAG AA. The accepted case-first order, permission statement, simulation labels, evidence links and optional notes remain intact.

That consistency is real. It is also the consistency of a well-finished default enterprise surface.

### Where consistency did not become character

`DESIGN.md` specified a light, precise company system and then encoded a conventional SaaS construction:

- White hairline **panels** are the default container. The implementation uses `.panel` for the entrance choices, case list, proposal, evidence, enquiry, saved work, history, request, compose, evaluate and release.
- The **content column** is one `max-w-6xl` stack. Employee and developer pages share the same vertical rhythm of full-width cards.
- **Typography** is the system sans only. Hierarchy is size and weight. There is no record voice, no identifier voice, and no distinction between a case file and a specification sheet beyond the words on the page.
- **Environment colour** is a full header band. That remains a useful operational signal. It is also the main visual identity.
- **Entrance** still uses decorative coloured top edges on two equal cards. That treatment is a familiar AI-generated pattern, not a Clearance-specific one.
- **Records and evidence** remain card contents. Findings sit in a proposal card. Sources sit in a neighbouring disclosure card. Evaluation sits in another full-width card, with the failed comparison stacked as labelled rows inside it.
- **Component presentation** is rounded white surfaces, pill status tags, and quiet links. Whitespace is even padding, not a composed workspace.

The result is aligned, accessible and easier to scan than the pre-studio interface. It still reads as generic modern SaaS. A visitor can tell Production from Development. They cannot yet tell, from the visual system alone, that this is a rights-research register or an agent-development bench.

The first investigation recommended Operational studio because it was the lowest-disruption enterprise finish. That recommendation succeeded on polish and stopped short of identity. Night workbench and Rights desk were considered then; this exploration does not reopen those two surfaces. It asks a different question: how Clearance could look like itself.

### What must stay true

Any new direction still has to keep:

- Two direct entrances into one company, with role and environment visible.
- Case-first employee hierarchy: enquiry, findings, proposal, saved work, history.
- Recording and composition as separate findings. A lead is not confirmed ownership. Permission remains not granted.
- Supporting evidence available and traceable by source identifier.
- Optional engineering notes, closed by default, quieter than the task.
- Developer compose, evaluate and release, including a failed comparison that remains readable.
- Simulation labels, refusals, and status named in words as well as colour.
- Keyboard focus, AA contrast, and usable narrow layouts.
- No new operational capability, dark-theme requirement, Microsoft chrome, or extra explanatory copy.

### References used

These references informed original directions. They are not templates to reproduce. Conventional SaaS dashboards already used for Operational studio were treated as contrast, not as the research set.

Research and evidence workspaces:

- [OpenAI](https://styles.refero.design/style/0433fa1a-7859-4f98-9663-b0a4a5b1eb19): research-lab notebook; hairline structure; type does the work.
- [Heptabase](https://styles.refero.design/style/7368cfab-6313-4e50-97e5-c3318c52e7fe): research desk; documents and windows rather than a dashboard shell.
- [Readwise](https://styles.refero.design/style/34c8dbee-f5d9-4495-a0e0-a25c6ca4b95b): source reading; a functional mark on what matters.
- [Dovetail](https://styles.refero.design/style/6f9452a4-3b64-4c6f-a05e-528d7a586f24): evidence command-center density. The dark blueprint surface is not a theme to copy.
- [Notion](https://styles.refero.design/style/2bf4c61f-de10-4614-ba1b-20c0453bd2a9): ruled notebook sections. Coloured feature cards are a pattern to avoid.

Records, legal and verification:

- [Legora](https://styles.refero.design/style/f89bad29-019a-48d7-9724-c40a0d7d8171): journal restraint; rules and tinted washes rather than card walls.
- [Baselayer](https://styles.refero.design/style/0c55e725-e933-41b6-9fb7-2505a6659ee5): institutional ledger notation; status rows and registration marks.
- [Spellbook](https://styles.refero.design/style/9dced8d7-3d19-45d3-9dc5-e5906c3e1578): legal review as annotated document. The midnight courtroom surface is not a theme to copy.

Enterprise, catalogue and studio:

- [teenage engineering](https://styles.refero.design/style/ced22f54-921e-4cf3-bce5-fc54269fbed9): industrial catalogue; the object is dense, the chrome is quiet; zero decoration.
- [Visitors](https://styles.refero.design/style/e7876363-181a-44a9-9e5c-2255cf98aea5): white engineering blueprint; hairline tables.
- [Balsa](https://styles.refero.design/style/ebbfbc6a-988b-4f33-b261-d431b2327545): engineering notebook; margin notes beside the working object.
- [Cursor](https://styles.refero.design/style/4e3b4717-84c8-4599-baaf-a343c3d619b6): parchment atelier; mono for metadata. Not a surface to copy.
- [Airtable](https://styles.refero.design/style/f4ef80f4-f6e5-4aea-8045-f99efaf208b8): records workshop. Colour-coded chapters are a pattern to avoid.
- [Steep](https://styles.refero.design/style/5edfff70-2510-4254-8337-d069fb651bb6) and [Seline](https://styles.refero.design/style/7967c6d9-e50c-42b5-b4d1-74003ba41781): analytical desks where type hierarchy replaces equal-weight cards.

Useful lessons, not borrowed skins: records can be ruled rows rather than cards; evidence can sit beside the finding rather than under it; identifiers can have their own voice; a workspace can be an index plus a dossier; a catalogue can make the case or specification the only dense object.

## Classification

Likely depth: Local. Visual identity, layout composition, type and component presentation. No operational architecture, capability or residual-finding change.

## Options

Three original propositions. Comparison mockups use the same entrance, the same *Midnight Avenue* proposal, and the same Brief Builder evaluation failure. They differ in layout, density, type, navigation, record treatment, whitespace, and how the two roles share one company.

### A. Case register

A rights office and specification register. Cool ledger paper, ruled rows, a persistent index, and identifiers in a mono voice. Informed by OpenAI’s notebook restraint, Visitors’ hairline tables, Baselayer’s ledger notation and Legora’s journal rules.

- **Layout.** Employee work is an index of open enquiries beside a dossier. Developer work is an index of Request, Compose, Evaluate and Release beside a specification sheet. The page is a register, not a stack of cards.
- **Density.** Compact rows. The title and permission line stay open; findings, sources and evaluation comparisons tighten into ledgers.
- **Type.** System sans for reading. Mono for `CASE-1042`, `REC-2210` and evaluation fields. Titles stay sans, slightly tighter.
- **Navigation.** The index is the workspace. The header becomes a thin company line. Environment remains a named stamp, not a decorative band.
- **Records and evidence.** Findings are ledger rows: subject, finding, status word, source. Evidence is a citation list on the dossier, not a neighbouring card. Evaluation is a ruled comparison sheet. A failed row is named Failed and Not met.
- **Whitespace.** Tight between rows, open around the record title. No rounded card wall.
- **Shared identity.** One register. Tomás reads cases. Priya reads specifications. Same rules, same identifier voice, different index.

Strengths: closest to the actual work of reconciling records; replaces the card stack with a domain structure; keeps evaluation dense enough to inspect. Trade-off: a careless ledger can look like an admin table. Accessibility: status stays in words; mono identifiers must keep AA contrast; the index must remain reachable on a narrow screen by stacking above the dossier.

### B. Evidence desk

A research desk with the sources kept in view. Warm stone, three working regions, compact sans, and evidence as a permanent inspector rather than a closed card. Informed by Heptabase’s research desk, Dovetail’s evidence density, Readwise’s source reading and Balsa’s margin notes.

- **Layout.** Left rail for context or workbench steps. Centre for the operational object. Right inspector for the records consulted. Employee and developer share the furniture; the contents of the panes change.
- **Density.** Medium workspace density. The proposal or failed example stays in the centre. Sources stay open on the right.
- **Type.** Compact sans. Mono for identifiers. No display face.
- **Navigation.** Slim top chrome plus the left rail. Environment is a named mark in the chrome.
- **Records and evidence.** Findings stay in the centre. The inspector shows `COM-2210`, `REC-2210`, procedure, previous case and directory listing as source documents. On the workbench, the inspector holds the failed comparison and retrieved evidence.
- **Whitespace.** Pane padding and rules, not card stacks. The desk uses the full width.
- **Shared identity.** One desk. The employee desk inspects a case. The developer bench inspects a draft. Same panes, different instruments.

Strengths: answers the vertical-stack critique directly; makes supporting evidence a first-class region; suits both research and evaluation. Trade-off: three-pane desks are a familiar research-tool pattern and must not become an IDE replica; narrow screens must stack without hiding evidence. Accessibility: pane order must remain logical for keyboard and screen-reader users; the inspector cannot be the only place a status word appears.

### C. Clearance score

An annotated score and industrial catalogue. Cream paper, serif titles, a wide citation margin, and the case or specification as the only dense object. Informed by teenage engineering’s catalogue, Readwise’s functional mark, Steep’s editorial hierarchy and Cursor’s metadata voice.

- **Layout.** One document column with a citation margin. Entrance is two ruled invitations on the page, not two cards. Case and workbench are scores: the work in the body, sources and status in the margin.
- **Density.** Spacious. Fewer containers. Evaluation remains a readable sheet inside the document.
- **Type.** System serif for titles. Sans for controls and tables. Mono for identifiers. No webfont.
- **Navigation.** A sparse top line. Destinations are few. Environment is named in the line.
- **Records and evidence.** Findings are sentences with footnote sources. Unresolved composition can carry a functional wash, with the word Unresolved still present. Evidence is the margin and a short appendix. Evaluation is a score sheet; the failed bar is marked in words.
- **Whitespace.** Generous. Hairline rules replace cards. Engineering notes remain a quiet disclosure at the foot of the score.
- **Shared identity.** One catalogue. The employee reads a case score. The developer reads a specification score. Same paper, same margin, different document.

Strengths: the strongest departure from SaaS chrome; music-rights work can feel like annotated source material; the catalogue restraint suits a portfolio piece. Trade-off: can read as editorial rather than an enterprise agent environment; dense evaluation tables need the sans face and careful narrow stacking. Accessibility: body and table text stay sans; the wash is never the only unresolved signal; margin citations must remain in reading order on a narrow screen.

## Non-decisions

This investigation does not lock a palette, typeface, `DESIGN.md`, layout implementation, dark mode, or any product change. It does not reopen findings 1–9, alter architecture, or expand MVP capabilities. `DESIGN.md` stays the accepted Operational studio contract until a new direction is accepted. The three propositions are original compositions, not reproductions of the referenced products.

## Conclusion

**Decide**

Operational studio made Clearance consistent. It did not make Clearance distinctive, because the accepted specification treated white cards, a single vertical column and system-sans hierarchy as the visual system. Character now depends on a spatial and typographic identity, not another token pass.

Recommended direction: **A. Case register**, because Clearance’s distinctive job is reconciling records, sources and unresolved rights. A register gives the employee case and the developer specification one company language without cards, coloured edges or a generic dashboard. **B. Evidence desk** is the stronger alternative if the owner wants evidence permanently beside the task. **C. Clearance score** is the stronger alternative if the owner wants the greatest departure from software chrome.

`Next: human decision`
