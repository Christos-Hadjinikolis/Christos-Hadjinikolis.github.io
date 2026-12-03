# Website contribution guidance

## Layout and visual balance

- Design each page around its content and reader's task. Avoid stretching short
  panels to match substantially taller neighbours or leaving an empty grid cell.
  Reorganise related sections, allow content-sized panels, or use an appropriate
  responsive layout while preserving logical reading and keyboard order.
- Review desktop, tablet and mobile layouts in both light and dark themes when
  changing shared presentation. Check wrapping, content clipping, legibility,
  whitespace, focus states and horizontal overflow. Avoid adding filler content
  merely to occupy space.
- Design for wide desktop screens as well as mobile: use available width where
  it improves presentation, maintain comfortable reading lengths and type sizes,
  and adapt columns, spacing and images deliberately at smaller viewports.
- Preserve the user's established branding and the canonical Friggeri CV design.
  Keep current claims accurate and distinguish team delivery and UAT from
  completed production outcomes.
- Run `PATH=/Users/chadjinik/.rbenv/versions/3.1.2/bin:$PATH make audit` and
  inspect generated output before publication. Raw CV context, internal notes,
  working drafts and screenshots must not enter the public build.
