# Changelog

## 1.1.0 (Jan 1, 2027)

- The menu button's four brackets now open out to the corners of the screen and fold back into the button on close. The close button shows the X alone.
- The open frame brackets are 3px (the button's are 2px). New variable: `--scd-frame-weight`.
- The "Scroll, drag or use the arrow keys" line pulses softly until the visitor first turns the dial. New setting: `hintPulse`.
- Fix: dragging the dial with a mouse no longer selects the page names, and no longer starts the browser's own link drag.

## 1.0.1 (Dec 31, 2026)

- Fix: on phones, the two lines in the header menu button took the body text colour and disappeared on dark headers. They now use the header's navigation link colour, the same as the native burger. New variable: `--scd-trigger-color`.

## 1.0.0 (Dec 31, 2026)

First release. Built and tested on a client staging site.

- Full-screen camera-dial menu: half split, dial bleeding off the left (or right) edge, page photo on the other half.
- Pages come from a native Auto Layout list section on one hidden page (default `/dial-menu`).
- Heroicons page badges (or mode-dial letters) along the radius; the name shows for the active page and on hover.
- Endless turning like a camera dial (`loop: true`), each page shown once. `loop: false` gives end stops.
- Page ticks run slightly past the ring's border.
- Viewfinder-bracket or 6-blade aperture trigger and transition.
- Scroll, drag, swipe, click and arrow keys. Focus trap, Esc to close, live region announcements.
- Optional haptics and click sound. Reduced-motion support.
