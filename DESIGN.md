# Clearance visual specification

Status: accepted
Related: [Visual character investigation](docs/investigations/visual-character.md), [Visual investigation](docs/investigations/visual-design.md), [Product brief](docs/briefs/clearance.md), [UX closeout](docs/closeouts/clearance-mvp-ux.md)

Accepted direction: **Case register**. Clearance is a rights office and specification register. Employee cases and developer drafts share one ruled workspace. The mockups established the direction; they are not a pixel-level specification. It is a local demonstration inspired by Microsoft Power Platform, not a Fluent or Power Apps replica.

## Principles

- Keep the operational task first. Visual hierarchy follows the accepted case-first order.
- Present records as ruled rows, not as a wall of cards.
- Give identifiers their own voice. Case, record and source identifiers use the system monospace stack.
- Use colour sparingly. Environment and semantic state carry meaning. Decoration does not.
- Share one register language across the employee case and the developer workbench.
- Keep Production and Development named and distinct.
- Keep permission, uncertainty, evaluation, refusal and simulation readable without relying on colour alone.
- Keep supporting evidence and engineering notes available, quieter than the task.
- Prefer alignment, type, rules and spacing over extra headings, labels or explanatory copy.
- Do not add a dark theme, a reviewer application, a webfont, or a component dependency.
- Do not return to rounded white panels, coloured card edges, pill-first status chrome, or a generic dashboard stack.

## Reference rationale

The direction is original. These references informed restraint, not a surface to copy:

- [OpenAI](https://styles.refero.design/style/0433fa1a-7859-4f98-9663-b0a4a5b1eb19): research-lab notebook; hairline structure; type does the work.
- [Visitors](https://styles.refero.design/style/e7876363-181a-44a9-9e5c-2255cf98aea5): white engineering blueprint; hairline tables.
- [Baselayer](https://styles.refero.design/style/0c55e725-e933-41b6-9fb7-2505a6659ee5): institutional ledger notation; status rows.
- [Legora](https://styles.refero.design/style/f89bad29-019a-48d7-9724-c40a0d7d8171): journal restraint; rules rather than card walls.

Operational studio remains the previous accepted system. Evidence desk and Clearance score were considered and not accepted.

## Tokens

| Token | Value | Role |
| --- | --- | --- |
| `page` | `#e7e6df` | Ledger canvas |
| `surface` | `#f3f2ec` | Fields, dialogs, selected rows |
| `index` | `#deddd6` | Register index rail |
| `ink` | `#1b211c` | Primary text, primary buttons |
| `muted` | `#4a524c` | Secondary text, help, metadata |
| `line` | `#b7b8ae` | Rules and dividers |
| `inset` | `#dddcd4` | Engineering-notes surface |
| `production` | `#0f4f40` | Production stamp and employee selection |
| `development` | `#3a3278` | Development stamp and developer selection |
| `confirmed` | `#17663a` | Confirmed findings, passed checks, successful install |
| `unresolved` | `#8a4f00` | Permission not granted, unsaved edits, unresolved findings |
| `conflict` | `#a12626` | Failures, refusals, blocked deployment |

Text pairs must meet WCAG AA. Status is also named in words.

## Typography

Use the existing system sans stack for reading and controls. Use the system monospace stack for identifiers, environment stamps, source references and evaluation field labels. Do not add a webfont.

- Body: 16px, regular, comfortable line height.
- Page title: about 28px, semibold, slightly tight tracking.
- Section title: 18px, semibold.
- Supporting text: 14px.
- Metadata, stamps and identifiers: 12px monospace.
- Headings use weight and size. Do not add display faces or extra heading levels.

## Spacing and layout

- Working area: 80rem (`max-w-register`), with 16px side padding.
- Desktop workspace: a register index beside the dossier or specification. The index is about 14rem wide.
- Narrow workspace: the index stacks above the dossier.
- Section rhythm: ruled blocks, not stacked cards. Major blocks meet on a rule.
- Record padding: 16px on narrow screens, 20px from `sm`.
- Radius: 0 on records, controls, fields, dialogs and notes.
- Workbench sections share one specification width.
- Reading measure stays on long explanatory sentences. It does not shrink whole operational records.

## Components

**Header.** A thin company line on the ledger canvas. Brand, current role, destination and a named environment stamp remain visible. Production and Development stamps use their environment colour. The header is not a full-width coloured band.

**Index.** The employee case keeps an index of open enquiries. The workbench keeps an index of Request, Compose, Evaluate and Release. The current item is marked in weight and a rule, not by a card. Index links keep a 40px target.

**Navigation and links.** In-page movement uses an ink link with a visible hover and focus state. Source identifiers are monospace and underlined where they help tracing.

**Records.** Ruled blocks on the ledger canvas. No white card fill, no rounded border, no coloured top edge, no shadow.

**Buttons.** Square. Secondary: surface fill, ink border. Primary: ink fill, white text. Minimum height 40px. Hover, focus, disabled and pending states remain distinct.

**Fields and choices.** Square fields with an ink or muted border. Choices are ruled rows. The selected agent or configuration uses the current environment colour as a left rule and named selected state.

**Status.** Confirmed, Unresolved, Conflicting records, Passed, Failed, Met and Not met are words first. Colour supports the word. Simulation stays named and muted. Do not rely on pill chrome.

**Disclosures.** Evidence, response checks and compatibility summaries remain native disclosures. Optional engineering notes sit on the inset surface, closed by default, with a square rule and a label that names their subject.

**Tables.** Findings and evaluation comparisons are ruled tables on wide screens. On a narrow screen each comparison stacks Compared, Expected, Observed and Result so the result does not require horizontal scrolling.

**Problems.** Refusals and blocked actions keep a conflict rule and a titled alert.

## Responsive behaviour

- Narrow layouts stack the register index, case columns, choices and release actions.
- The header keeps environment, role and the main destination reachable.
- Evaluation results remain fully readable at 390px without page-level horizontal overflow.
- Touch targets stay at least 40px high.

## Accessibility

- Visible focus on every interactive control, including header links and index items.
- Semantic colour is never the only signal.
- Disclosures keep a keyboard-operable summary.
- Contrast of muted text, unresolved text and stamp text stays at AA or better.
- Engineering notes remain optional and do not hide operational honesty.
- Index order stays before the dossier in the document, so keyboard and screen-reader users meet the register first.

## Out of scope

New capabilities, dark mode, Microsoft product chrome, extra explanatory copy, and changes to runtime, evaluation, release, confirmation or persistence.
