# Investigation: visual design of Clearance

Work: clearance-mvp-visual
Status: complete
Related: [Product brief](../briefs/clearance.md), [System model](../architecture/system-model.md), [UX investigation](ux-information-hierarchy.md), [UX closeout](../closeouts/clearance-mvp-ux.md)
Supersedes: none

## Question

After the UX presentation improvements, what is the current visual design of Clearance, and which bounded visual directions could improve cohesion, polish and portfolio character without changing capabilities, architecture, residual engineering limitations or the established information hierarchy?

## Evidence

Inspected the built application at `http://localhost:3100` on a fresh store, including both original visitor journeys and a 390×844 layout. Prior UX artefacts were treated as accepted hierarchy, not as a visual specification. Design references were taken primarily from [Refero Styles](https://styles.refero.design/). Microsoft Fluent 2 was consulted only as context for the Power Platform inspiration, not as a surface to copy.

### What is true now

The application is usable and operationally clear. The visual system is a small Tailwind token set: system sans (`ui-sans-serif`), cool gray page `#eef1f4`, white panels, ink `#1b2230`, muted `#566072`, production `#0b6350`, development `#4a3c9c`, and semantic confirmed / unresolved / conflict colours. There is no custom typeface, no elevation, and no shared treatment for disclosures beyond native `summary` markers.

Typography is 16px body, 24px page titles, 18px section titles, weight 600. Hierarchy is mostly size and weight. Case titles, workbench titles and entrance copy do not yet feel like one designed voice.

Colour already carries operational meaning. Production and Development are full header bands. Permission is unresolved amber. Confirmed, unresolved and conflicting findings use outlined tags. Passed and Failed use green and red text. Simulation uses a dashed muted tag. Contrast of current text pairs meets WCAG AA: muted on page 5.59:1, unresolved on page 5.79:1, white on production 7.20:1.

Spacing is regular: `max-w-6xl`, `space-y-5`, panel padding 16–20px, 4–6px radii, 40px minimum button height. The employee case and developer workbench share the same panel, button, field and tag vocabulary, which is consistent but generic.

Established visual issues, distinct from the accepted UX hierarchy:

- The interface reads as a competent default admin surface. It does not yet have a distinctive portfolio character.
- The workbench request panel is `max-w-prose`, while Compose, Evaluate and Release span the full column. The page therefore looks assembled rather than aligned.
- Engineering notes sit as muted text on the page background, with no surface of their own. On a case there are two identical “Engineering notes” disclosures, one for the investigation and one for the case.
- Primary movement still relies on underlined text links (`All enquiries`, `Cases`, `Read it`).
- At 390px the header wraps to three lines. The evaluation comparison table is 512px wide inside a 324px scroller, so Observed and Result require horizontal scrolling.
- Focus rings, labelled controls, status text and simulation labels are present. Visual polish is the gap, not basic accessibility.

The accepted UX improvements remain visible: case-first order, findings once, saved work labelled as saved, compatibility summarised, unsaved edits distinguished, simulation and permission preserved.

### References used

- [Attio](https://styles.refero.design/style/08c8700c-f278-42bc-812e-f60dc6ce996e): light architectural SaaS, one accent, compact cards.
- [Vercel](https://styles.refero.design/style/f24daf3a-d43f-4dec-85a9-8ac1d5148a03): monochrome precision, hairline borders, type hierarchy over decoration.
- [Ramp](https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825): warm off-white operational desk, flat bordered cards.
- [Linear](https://styles.refero.design/style/90ce5883-bb24-4466-93f7-801cd617b0d1): dark precision instrument, sparse accent.
- [Mercury](https://styles.refero.design/style/3172cd4d-118a-4a16-a259-6b634d32322e): dark banking surfaces, one cobalt action.
- [Perplexity](https://styles.refero.design/style/81afaa5c-73ac-4ef4-9a99-296da325ea6c): warm research parchment, restrained teal.
- [Intercom](https://styles.refero.design/style/12255b63-e506-4bc1-a4cd-d05487de32f3): cream editorial canvas, sharp corners.
- [Superhuman](https://styles.refero.design/style/418b374a-be64-44f0-b17e-1d45308c7e62): warm paper dashboard, quiet type.
- [Fluent 2 tokens](https://fluent2.microsoft.design/design-tokens) and [Power Apps modern look](https://learn.microsoft.com/en-us/power-apps/user/modern-fluent-design): enterprise theming context only.

These references informed original directions. They are not templates to reproduce.

## Classification

Likely depth: Local. Visual tokens, type, spacing and component chrome. No operational architecture, capability or residual-finding change.

## Options

Three original propositions. Comparison mockups used the same Midnight Avenue proposal and Brief Builder evaluation failure.

### A. Operational studio

Light, precise company software. Cool paper, tighter type, aligned panels, environment colour kept in the header, semantic status colours retained. Informed by Attio, Vercel and Ramp.

Employee case: record-like header, permission still amber, proposal as the main card, engineering notes in a quiet inset. Developer workbench: same chrome, request panel aligned with Compose, failed comparison remaining expanded.

Strengths: credible enterprise environment; lowest disruption; current contrast roles can be preserved. Trade-off: less immediately distinctive than a dark or editorial system. Accessibility: keep AA text contrast and visible focus.

### B. Night workbench

Dark operational surfaces, hairline borders, lime reserved for the primary action, environment as a coloured label rather than a full band. Informed by Linear and Mercury.

Employee case and workbench share the dark chassis. Strengths: strong portfolio presence; the developer path feels native. Trade-offs: long case reading on dark; every status, simulation and refusal colour must be retuned; environment is less immediately obvious. Accessibility: muted gray on near-black is easy to get wrong; this mockup’s muted pair is about 7:1 and would still need a full audit.

### C. Rights desk

Warm paper, serif titles, sans controls, forest ink header. Informed by Perplexity, Intercom and Superhuman.

Employee case feels like a rights record. Workbench uses the same paper system so the product remains one company. Strengths: distinctive music-rights character. Trade-offs: can read as editorial rather than an agent-development environment; serif in dense evaluation tables needs care. Accessibility: keep body and table text in the sans face; check warm muted text on parchment.

## Non-decisions

This investigation does not lock a palette, typeface, `DESIGN.md`, dark mode, or any product change. It does not reopen findings 1–9, alter architecture, or expand MVP capabilities. `DESIGN.md` and implementation wait for an accepted direction.

## Conclusion

**Decide**

The current visual system is coherent enough to use and too generic for the portfolio intent. A bounded visual pass can stay inside presentation: tokens, type, alignment, component chrome and the engineering-notes surface.

Recommended direction: **A. Operational studio**, because it keeps Clearance looking like a credible enterprise agent environment while giving the existing hierarchy a more deliberate finish. B and C remain valid if the owner wants stronger developer-tool or rights-desk character.

`Next: human decision`
