# Investigation: design fundamentals and visual critique

Work: clearance-mvp-design-fundamentals
Status: complete
Related: [DESIGN.md](../../DESIGN.md), [Visual character investigation](visual-character.md), [Visual character closeout](../closeouts/clearance-mvp-visual-character.md), [Product brief](../briefs/clearance.md), [UX closeout](../closeouts/clearance-mvp-ux.md)
Supersedes: none

## Question

After Case register established a more distinctive visual identity, where do familiar AI-generated interface conventions remain in Clearance, particularly in page composition, information presentation, typography hierarchy and repeated content structures? Can established visual design fundamentals explain those remaining weaknesses, and what would a more deliberately composed interface need to decide, without changing capabilities, architecture, residual engineering limitations, the accepted information hierarchy or the agentic methodology?

## Evidence

Inspected the built Case register application at `http://localhost:3100` on a fresh store, at 1440×900 and 390×844. Walked the entrance, case register, *Midnight Avenue* through a company-agent proposal, then the developer workbench through a previous-cases specialist brief that failed 9 of 10 examples because proposed use was missing. `DESIGN.md` and the current client chrome were read as the accepted visual contract and its implementation. Prior UX hierarchy, operational honesty, supporting evidence and optional engineering notes were treated as accepted constraints. No product code, `DESIGN.md`, architecture, residual finding, earlier review, investigation, closeout or methodology file was changed.

### Research basis

Katherine Dillon’s publicly documented NYU teaching areas were used as a starting map, not as a personal aesthetic and not as a source of unverified principles. The [Visual Language](https://itp.nyu.edu/itp/cl-visual-language/) outline names principles of visual communication, typography, letterforms, color, composition, logo and brand design, and information design. [Design Fundamentals](https://itp.nyu.edu/ima_course_listings/design-fundamentals/) adds color mechanics and perception, shapes, composition and layout, information systems and environmental graphics. The [faculty profile](https://itp.nyu.edu/itp/katherine-dillon/) records that she also teaches UX Design and Information Design. Those pages establish the teaching areas. They do not publish a complete critique method.

The critique therefore uses established design-education sources for the named areas:

- Ellen Lupton and Jennifer Cole Phillips, *Graphic Design: The New Basics*: hierarchy as order made visible through scale, value, color, spacing and placement; scale as relationship; framing through margins; grids as structures that organise both content and white space.
- Ellen Lupton, *Thinking with Type*: letter, text, hierarchy and grid as the working units of typographic communication.
- Matthew Butterick, *Practical Typography*: body text first; line length of about 45–90 characters; headings distinguished by space and modest size change; monospaced type reserved for code-like material; grids as a guide, with the eye as the final judge; foreground and background kept distinct.
- Edward Tufte is relevant to information design, but this investigation did not treat a data-visualisation programme as a requirement for Clearance.

These sources are used to judge composition and information presentation. They are not a brief to copy a school style.

### What Case register already achieved

The accepted identity is visible. The ledger palette, monospace identifiers, ruled records, square controls and absence of conventional cards distinguish Clearance from the earlier Operational studio surface. Production and Development remain named. Permission, Confirmed, Unresolved, Passed, Failed, Met and Not met stay readable in words. The employee case and developer workbench share an index beside the working record. On a narrow screen the index stacks and evaluation comparisons remain readable.

That achievement is real. It changed the surface language. It did not yet compose the pages as deliberately as a register, dossier or specification sheet.

### Page composition

Most pages still follow one generated-interface grammar: a thin header, then a vertical sequence of similarly padded blocks. Case register replaced cards with rules. The sequence itself stayed.

- The entrance still presents two equal invitations side by side. Removing the cards did not remove the familiar two-path landing. The opening statement sits in a left prose measure, then the invitations stretch across the working width. A large unused field remains below.
- The case register is closer to the accepted character: ruled rows, identifiers, saved-work counts. Each row is stretched across about 1248px, with the title on the left and “No work saved yet” pushed to the far edge. The eye has to travel a long empty span to finish a short record.
- The employee case has a genuine register composition: a 14rem index beside a dossier. Inside the dossier the page returns to a stack. On an empty case the enquiry form, empty investigation, saved work, history and engineering notes follow one another as similar ruled bands.
- After an investigation, the proposal uses a 3:2 split. When evidence is closed, the right column holds a single disclosure and a large empty field. When evidence is opened, the same split becomes useful. The grid is present, but it is not yet composing the page.
- The workbench uses the same index-and-record frame, then stacks Request, Compose, Evaluate and Release as a long specification. The page was about 2070px before evaluation and about 3360px after it. The index rail is a short block of about 208px. Below that block the left side of the workspace is empty canvas. On scroll the rail sticks, which helps navigation, but it remains a compact panel rather than a full register column.
- At 390px the case is usable, but the first screen is mostly the stacked index. The case title, permission and proposal begin only after that register. The rest of the page is the same repeated blocks in one column.

Lupton’s grid argument is relevant here: a grid should organise white space as well as content, and should make asymmetrical composition possible. Clearance now has columns. It still fills the main column with a uniform stack, and it leaves several large fields unused rather than composed.

### Information presentation

The strongest information design on the site is the evaluation comparison. Compared, Expected, Observed and Result are separate columns. The failed row is inspectable. Met and Not met are words first. That table is the closest thing Clearance has to a designed record.

Other records are weaker:

- A pending proposal presents Recording, Composition, Leads, Directory lookup and Still unanswered as the same definition-list pattern: a monospace label, then holder, status and source on one line. Confirmed and Unresolved are readable, but they are harder to scan than a column of status words. A findings table exists only when no proposal is present, so the more scannable structure disappears at the moment a person most needs to review work.
- Evidence, once opened, is a readable source list. Closed, it is a disclosure sitting in an otherwise empty column.
- The case list repeats the same saved-work sentence on every row. The register is orderly, but it does not yet use alignment to make identifier, customer and saved state easy to compare.
- Release is a numbered settings sequence: explanation, disabled or primary button, then the next numbered step. The operational meaning is intact. The presentation is a familiar configuration page.
- Engineering notes appear as the same inset bar on the entrance, case, investigation, draft, example and release. The accepted UX decision to keep them optional remains right. Visually they are a repeated container that interrupts the ruled system.

Butterick’s foreground and background distinction is only partly achieved. Permission, Failed and Not met come forward. Case title, “Ready for your review” and the proposal title sit close together in weight and size, so the review task does not become the clear foreground of the dossier.

### Typography hierarchy

The type system is consistent and mostly too even.

Measured on the built pages:

- Operational `h1` is 28px semibold. Entrance `h1` is 32px.
- Operational `h2` is 18px semibold. Entrance `h2` is 20px.
- The proposal title is an `h3` at 18px, the same size and weight as “Ready for your review”.
- Form labels and legends are 16px semibold, close to body text and close to section titles.
- Identifiers, stamps and some field labels are 12px monospace.
- Body text is 16px with a 24px line height.

Hierarchy is carried mainly by a small size step and semibold weight. Lupton’s hierarchy depends on clear marks of separation: scale, spacing, placement and value. Clearance uses few of those marks. Butterick’s advice is similar: fewer heading levels, modest size changes, and space above and below as the quieter form of emphasis. The current pages have many heading-like labels and little spatial distinction between them.

Line length is uneven. Some explanatory sentences are held to about 655px, roughly 91 characters, near the top of Butterick’s 45–90 range. Other operational sentences run the full dossier width of about 976px, roughly 136 to 155 characters. The evaluation result sentence, the failed-example explanation and several workbench notes do this. Long lines make a dense operational page harder to read, even when the words themselves are right.

Monospace identifiers are doing useful work. They give case, source and stamp material a record voice. Butterick’s warning against monospaced body text still applies: the identifier voice should stay with identifiers, not spread into ordinary reading.

### Repeated content structures

Repetition is part of a system. The remaining problem is undifferentiated repetition.

- `.record` is the default section. Title, help, form, result, history and notes all arrive as the same ruled band.
- Agent and configuration choices repeat the same full-width radio row.
- Evaluation repeats ten Passed or Failed disclosures.
- Engineering notes repeat the same closed bar.
- Primary and secondary buttons repeat the same square pair.

This is orderly. It is also the pattern of a generated interface: one module, applied everywhere, with content swapped inside it. A register can repeat rows. Those rows still need a designed internal structure, and the page still needs a composed relationship between index, primary record, supporting evidence and action.

### What applying fundamentals would change

The fundamentals do not require a new brand, a webfont, dark mode or a return to cards. They ask for more deliberate composition inside the accepted Case register character:

- Compose each page as a field with a primary record, not as a stack of equivalent sections.
- Give findings, case-list rows and evaluation results a scannable information structure, with status and source in stable positions.
- Hold reading text to a comfortable measure, while letting operational records use a designed width rather than the leftover column.
- Use the existing grid actively: keep the index as a register column, and do not leave a supporting column empty when its content is closed.
- Separate heading levels by space, role and measure, not only by 28px and 18px.
- Keep repetition where records are genuinely the same kind of thing, and vary structure where the task changes.

These are critique findings, not an implementation list.

## Classification

Likely depth: Local. This is presentation and composition. It does not change runtime, evaluation, release, confirmation, persistence or the living system model. Any later visual change would still be a consequential identity decision, because page composition is now part of Clearance’s character.

## Options

These paths are listed without choosing.

1. **Compositional refinement within Case register.** Keep the accepted palette, identifier voice, ruled records and square controls. Recompose entrance, case, proposal, workbench and evaluation using hierarchy, measure, grid and information structure.
2. **Information-design pass only.** Leave page composition largely as it is. Redesign the records a person must scan: findings, case-list rows, evaluation comparisons and release state.
3. **Keep the current Case register implementation.** Treat the remaining conventions as acceptable for the local MVP, and leave further visual work until a later portfolio pass.

## Non-decisions

This investigation does not lock a new visual direction, a type scale, a grid, a webfont, or any change to `DESIGN.md`. It does not authorise implementation. It does not reopen the accepted UX hierarchy, residual findings 1 to 9, or the agentic methodology. It does not treat Dillon’s courses as a personal style to reproduce. Findings are not tickets.

## Conclusion

**Decide**

The owner’s observation is supported. Case register gave Clearance a distinctive surface language. Familiar generated-interface conventions remain in the page stack, the shallow type hierarchy, the stretched or empty columns, and the repeated section module. Established fundamentals of hierarchy, scale, measure, grid and information design explain those weaknesses without requiring a new identity.

Whether to recompose the interface, limit the work to information design, or keep the current implementation is a human visual decision.

`Next: human decision`
