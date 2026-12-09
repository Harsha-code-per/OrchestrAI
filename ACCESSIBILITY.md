# Accessibility

Targets WCAG 2.2 AA. axe-core runs in the end-to-end tests on the idle screen and on a finished plan, on desktop and on a Pixel 7 profile, and must report zero violations.

- **Structure**: one `h1` per page, ordered headings, landmarks, a "Skip to the page" link first in the tab order, and a sidebar `nav` that marks the current page with `aria-current`.
- **Moving between pages**: the tab title names the page and focus moves to the new page's heading, so a screen-reader user is told where they landed; the first load leaves the browser's own focus alone.
- **Forms**: every field has a visible label and hint; errors are listed in a summary that takes focus, links to each field, and each field is marked `aria-invalid` and described by its error. Event type is a radio group.
- **Focus**: visible focus ring everywhere (no `outline: none`); when a plan arrives focus moves to its heading; a plan restored on page load does not steal focus.
- **Live updates**: the agents' progress and the "copied" and "downloaded" confirmations are announced through status regions.
- **Colour**: tokens pair every colour with an on-colour at 4.5:1 or better; severity and status are always written in words ("Blocking", "Fixed by the Workhorse"), never colour alone.
- **Meaning without sight of the chart**: budget bars are `<meter>` elements with the amount and share in text.
- **Motion**: CSS animation only, and `prefers-reduced-motion` shows the end states with no movement.
- **Touch and zoom**: targets are at least 44 px, the layout reflows to a 390 px phone with no horizontal scroll, and the page is not zoom-locked.
- **Print**: a print stylesheet hides controls and prints the plan.
