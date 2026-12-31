# Clearance visual specification

Status: accepted
Related: [Visual investigation](docs/investigations/visual-design.md), [Product brief](docs/briefs/clearance.md), [UX closeout](docs/closeouts/clearance-mvp-ux.md)

Accepted direction: **Operational studio**. Clearance should feel like deliberately designed, modern enterprise software: light, precise and professional. It is a local demonstration inspired by Microsoft Power Platform, not a Fluent or Power Apps replica.

## Principles

- Keep the operational task first. Visual hierarchy follows the accepted case-first order.
- Use colour sparingly. Environment and semantic state carry meaning. Decoration does not.
- Share one component language across the employee case and the developer workbench.
- Keep Production and Development visually distinct in the header.
- Keep permission, uncertainty, evaluation, refusal and simulation readable without relying on colour alone.
- Keep supporting evidence and engineering notes available, quieter than the task.
- Prefer alignment, type and spacing over extra headings, labels or explanatory copy.
- Do not add a dark theme, a reviewer application, or a new type or component dependency.

## Reference rationale

The direction is original. These references informed restraint, not a surface to copy:

- [Attio](https://styles.refero.design/style/08c8700c-f278-42bc-812e-f60dc6ce996e): light architectural software, one quiet accent, compact cards.
- [Vercel](https://styles.refero.design/style/f24daf3a-d43f-4dec-85a9-8ac1d5148a03): type hierarchy and hairline structure over decoration.
- [Ramp](https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825): a precise operational desk with flat bordered surfaces.

Dark precision systems and warm editorial desks were considered and not accepted.

## Tokens

| Token | Value | Role |
| --- | --- | --- |
| `page` | `#f4f6f8` | Application canvas |
| `surface` | `#ffffff` | Panels, fields, dialogs |
| `ink` | `#172033` | Primary text, primary buttons |
| `muted` | `#4f5b6b` | Secondary text, help, metadata |
| `line` | `#d5dce4` | Hairline borders and dividers |
| `inset` | `#eef2f6` | Engineering-notes surface |
| `production` | `#0f5c4c` | Production header and employee selection |
| `development` | `#3d348b` | Development header and developer selection |
| `confirmed` | `#17663a` | Confirmed findings, passed checks, successful install |
| `unresolved` | `#8a4f00` | Permission not granted, unsaved edits, unresolved findings |
| `conflict` | `#a12626` | Failures, refusals, blocked deployment |

Text pairs must meet WCAG AA. Status is also named in words.

## Typography

Use the existing system sans stack. Do not add a webfont.

- Body: 16px, regular, comfortable line height.
- Page title: about 28px, semibold, slightly tight tracking.
- Section title: 18px, semibold.
- Supporting text: 14px.
- Metadata and tags: 12px.
- Headings use weight and size. Do not add display faces or extra heading levels.

## Spacing and layout

- Content column: `max-w-6xl`, with 16px side padding.
- Section rhythm: 20px between major blocks.
- Panel padding: 16px on narrow screens, 20px from `sm`.
- Base radius: 8px on panels, 6px on controls.
- Workbench sections share one column width. The business request is not a narrower card.
- Reading measure stays on long explanatory sentences. It does not shrink whole operational panels.

## Components

**Header.** Full-width environment band: Production green or Development violet, white text. Brand, current role and navigation remain visible. On a narrow screen the header uses two compact rows rather than three wrapping lines.

**Navigation and links.** In-page movement uses a quiet link treatment with a visible hover and focus state. Underlines are reserved for inline source links where they help tracing.

**Panels.** White surface, hairline border, no shadow.

**Buttons.** Secondary: white fill, ink border. Primary: ink fill, white text. Minimum height 40px. Hover, focus, disabled and pending states remain distinct.

**Fields and choices.** White fields with a muted border. Selected agent or configuration choices use the current environment colour.

**Tags.** Outlined status tags keep their words: Confirmed, Unresolved, Conflicting records. Simulation tags stay dashed and muted.

**Disclosures.** Evidence, response checks and compatibility summaries remain native disclosures. Optional engineering notes sit on the inset surface, closed by default, with a label that names their subject, such as the case, the investigation, the draft, the example or release.

**Tables.** Evaluation comparisons remain a table on wide screens. On a narrow screen each comparison stacks Compared, Expected, Observed and Result so the result does not require horizontal scrolling.

**Problems.** Refusals and blocked actions keep a conflict border and a titled alert.

## Responsive behaviour

- Narrow layouts stack case columns, choice cards and release actions.
- The header keeps environment, role and the main destination reachable.
- Evaluation results remain fully readable at 390px without page-level horizontal overflow.
- Touch targets stay at least 40px high.

## Accessibility

- Visible focus on every interactive control, including header links on the environment band.
- Semantic colour is never the only signal.
- Disclosures keep a keyboard-operable summary.
- Contrast of muted text, unresolved text and header text stays at AA or better.
- Engineering notes remain optional and do not hide operational honesty.

## Out of scope

New capabilities, dark mode, Microsoft product chrome, extra explanatory copy, and changes to runtime, evaluation, release, confirmation or persistence.
