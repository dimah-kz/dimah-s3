# Accessibility checklist

We test every release against WCAG 2.2 AA. Run through this list before a
feature ships.

## Keyboard

- [ ] Every control is reachable with Tab and has a visible focus ring.
- [ ] Arrow keys move through lists and grids; Enter opens; Escape closes.
- [ ] Focus returns to the control that opened a dialog when it closes.
- [ ] No keyboard trap, except inside an open modal dialog.

## Screen readers

- [ ] Each button and field has a name that says what it does.
- [ ] Progress, success, and errors are announced in a live region.
- [ ] Icons that carry meaning have text alternatives; decorative ones are hidden.

## Visual

- [ ] Text contrast is at least 4.5:1 (3:1 for large text and icons).
- [ ] Nothing relies on color alone, such as an error shown only in red.
- [ ] Layout holds at 200% zoom and at 320 px wide.
- [ ] Motion respects `prefers-reduced-motion`.

## Content

- [ ] Headings form an outline, one `h1` per page.
- [ ] Link text makes sense out of context: no "click here".
- [ ] Error messages say what went wrong and how to fix it.

Tools: axe DevTools, the browser's accessibility tree, VoiceOver, and NVDA.
