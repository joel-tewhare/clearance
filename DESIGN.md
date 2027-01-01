# Clearance visual specification

Status: accepted
Related: [Alternative art direction](docs/investigations/alternative-art-direction.md), [Design fundamentals investigation](docs/investigations/design-fundamentals.md), [Visual character investigation](docs/investigations/visual-character.md), [Product brief](docs/briefs/clearance.md), [UX closeout](docs/closeouts/clearance-mvp-ux.md)

Accepted direction: **Press sheet**. Clearance is a printed rights sheet. Employee cases and developer drafts share one cream canvas, coffee ink, cobalt strike and oversized sans titles. The mockups established the direction and the accepted component evolution; they are not a pixel-level specification. It is a local demonstration inspired by Microsoft Power Platform, not a Fluent or Power Apps replica.

## Principles

- Keep the operational task first. Visual hierarchy follows the accepted case-first order.
- Present records as ruled rows on the sheet. Selection, evaluation, release and employee rights findings may use refined component treatments without becoming a generic card dashboard.
- Give identifiers their own voice. Case, record and source identifiers use the system monospace stack.
- Use colour with a job. Cobalt marks the index and the primary action. Environment and semantic state carry meaning.
- Share one press-sheet language across the employee case and the developer workbench.
- Keep Production and Development named and distinct.
- Keep permission, uncertainty, evaluation, refusal and simulation readable without relying on colour alone.
- Keep supporting evidence and engineering notes available, quieter than the task.
- Prefer alignment, type, rules and spacing over extra headings, labels or explanatory copy.
- Preserve the established index, scannable columns, reading measure and word-first status.
- Do not add a dark theme, a reviewer application, a webfont, or a component dependency.
- Pale selected backgrounds, cobalt selection indicators, visual result scores, progression marks and pale semantic finding backgrounds are accepted Press sheet treatments.
- Do not return to rounded white panels, coloured card edges, pill-first status chrome, or a generic dashboard stack.

## Reference rationale

The direction is original. These references informed atmosphere, not a surface to copy:

- [Superlocal](https://styles.refero.design/style/a865ac1d-a4c2-425b-90db-2a7ec6d461a3): cream sheet, one cobalt strike, printed-poster rhythm.
- [DICE](https://styles.refero.design/style/f4af4c42-2cba-4aa6-8d06-2f728bce702d): gig-flyer contrast; loud title, quiet remainder.
- [Instrument](https://styles.refero.design/style/dcd215e5-3511-4e40-87ff-95c095f44ad6): broadsheet scale and editorial pacing.

Case register remains the previous accepted system. Night pressing and Specimen catalogue were considered and not accepted.

## Tokens

| Token         | Value     | Role                                                       |
| ------------- | --------- | ---------------------------------------------------------- |
| `page`        | `#f4efe3` | Cream sheet                                                |
| `surface`     | `#fbf7ee` | Fields, dialogs, unselected rows                           |
| `selected`    | `#e7eefc` | Pale selected choice background                            |
| `index`       | `#1a4fd6` | Cobalt index rail                                          |
| `ink`         | `#24180c` | Primary text, rules, secondary buttons                     |
| `muted`       | `#5c4a36` | Secondary text, help, metadata                             |
| `line`        | `#24180c` | Rules and dividers                                         |
| `inset`       | `#ebe4d4` | Engineering-notes surface                                  |
| `production`  | `#0f4f40` | Production stamp                                           |
| `development` | `#1a4fd6` | Development stamp                                          |
| `confirmed`   | `#1b6b3a` | Confirmed findings, passed checks, successful install      |
| `unresolved`  | `#9a4a00` | Permission not granted, unsaved edits, unresolved findings |
| `conflict`    | `#a12626` | Failures, refusals, blocked deployment                     |

Text pairs must meet WCAG AA. Status is also named in words. Index text on cobalt is white.

## Typography

Use the existing system sans stack for reading and controls. Use the system monospace stack for identifiers, environment stamps, source references and evaluation field labels. Do not add a webfont.

- Body: 16px, regular, comfortable line height.
- Page title: about 34px, semibold, tight tracking.
- Section title: 18px, semibold.
- Supporting text: 14px.
- Metadata, stamps and identifiers: 12px monospace.
- Headings use weight, size and space. Do not add display faces or extra heading levels.
- Poster scale must not crowd rights findings or a failed evaluation.

## Spacing and layout

- Working area: 80rem (`max-w-register`), with 16px side padding.
- Desktop workspace: a cobalt index beside the dossier or specification. The index is about 14rem wide.
- Narrow workspace: the index stacks above the dossier.
- The workbench request sits above the index and operational column, centred, with a controlled reading measure and deliberate space. The Agent workbench heading then introduces the tool.
- Section rhythm: ruled blocks on the sheet. Major blocks meet on a coffee rule.
- Record padding: 16px on narrow screens, 20px from `sm`.
- Radius: 0 on records, controls, fields, dialogs and notes.
- Workbench sections share one specification width.
- Reading measure stays on long explanatory sentences. It does not shrink whole operational records.

## Components

**Header.** Operational pages keep a cream company line with a coffee rule and a small crop mark. Brand, current role, destination and a named environment stamp remain visible. Production and Development stamps use their environment colour. The entrance uses the company name as the page heading and has no navbar.

**Index.** The employee case keeps an index of open enquiries. The workbench keeps an index of Configure, Evaluate and Release. How your agent works belongs inside Configure. The rail is cobalt with white text. The current item is marked in weight and a rule. Index links keep a 40px target.

**Navigation and links.** In-page movement uses an ink link with a visible hover and focus state. Source identifiers are monospace and underlined where they help tracing.

**Records.** Ruled blocks on the cream sheet. No white card fill, no rounded border, no coloured top edge, no shadow. Employee rights findings may use a pale semantic background with a fine border.

**Buttons.** Square. Secondary: surface fill, ink border. Primary: cobalt fill, white text. Minimum height 40px. Hover, focus, disabled and pending states remain distinct.

**Fields and choices.** Square fields with an ink or muted border. Equivalent selection controls share one treatment: a square row with a fine border, comfortable internal spacing, and a circular selection indicator. Unselected rows use a muted filled mark. Selected rows use a pale cobalt background, a cobalt border and a cobalt outline mark with a cobalt check. Do not use a coloured side rule. Native radio semantics remain. The check mark is the non-colour selection signal.

**Status.** Confirmed, Unresolved, Conflicting records, Passed, Failed, Met and Not met are words first. Colour supports the word. Simulation stays named and muted. After evaluation, the numerical score is the dominant result, supported by a compact pass-and-fail bar and a worded publication-readiness indicator. Ready to publish includes a check with the words. Readiness follows server-established eligibility, not pass count alone. Do not rely on pill chrome.

**Case register.** Open sample enquiries read as a compact register. Each row groups the recording title, artist, case reference and customer, with saved-work status and a right-edge chevron. Saved work may use a check with the words. Do not invent new business statuses.

**Rights findings.** After investigation, recording and composition are the principal focal point. Each finding is a square record with a fine border, a pale semantic background, a status icon and the worded status, the holder or the absence of a confirmed holder, and the source reference. Permission sits with those findings and remains ungranted. Leads, directory results, outstanding questions and supporting evidence stay distinguishable. A lead is not a confirmed holder. Saved findings stay labelled as saved. A later investigation outcome does not imply that earlier findings were verified again.

**Disclosures.** Evidence, response checks, compatibility summaries and engineering notes remain native disclosures. Summaries use a restrained chevron at the right edge. Titles and supporting descriptions stay aligned, with finer rules and a quieter inset. Optional engineering notes sit on the inset surface, closed by default, with a square rule and a label that names their subject.

**Release progression.** Qualification, publication and deployment read as one sequence. Completed steps stay quiet and named, with an outline check. The current actionable operation is prominent, with a filled cobalt mark. Other versions, deployment history, the missing-connection exercise and engineering evidence remain accessible.

**Tables.** Evaluation comparisons are ruled tables on wide screens. On a narrow screen each comparison stacks Compared, Expected, Observed and Result so the result does not require horizontal scrolling. Employee rights findings use the finding records above.

**Problems.** Refusals and blocked actions keep a conflict rule and a titled alert.

## Responsive behaviour

- Narrow layouts stack the register index, case columns, finding records, choices and release actions.
- On reopening a case, saved work and the latest known rights findings come before the enquiry form. The form is named for the current case state.
- Operational pages keep environment, role and the main destination reachable. The entrance remains a heading, introduction and two equal choices.
- Evaluation results remain fully readable at 390px without page-level horizontal overflow.
- Touch targets stay at least 40px high.

## Accessibility

- Visible focus on every interactive control, including header links and index items. Focus on the cobalt rail uses a light outline.
- Semantic colour is never the only signal.
- Disclosures keep a keyboard-operable summary. The chevron is decorative; the native summary remains the control.
- Selection indicators are decorative. The native radio remains the control. Selection is also named in text for assistive technology, and the check mark is the visible non-colour signal.
- Contrast of muted text, unresolved text, stamp text and index text stays at AA or better.
- Engineering notes remain optional and do not hide operational honesty.
- On the workbench, the request is met before the index. Index order stays before the dossier, so keyboard and screen-reader users meet the register before the operational record.

## Out of scope

New capabilities, dark mode, Microsoft product chrome, extra explanatory copy, and changes to runtime, evaluation, release, confirmation or persistence.
