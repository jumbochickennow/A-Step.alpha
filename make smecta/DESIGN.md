# A-Step design

## Direction

Keep the current A-Step identity: dark navy public pages, blue and coral accents, clear guidance, and light backgrounds on Contact, Consultation, and Resources. Improve feedback and loading states without changing the page designs.

## Existing foundations

- Colors and focus rings: `src/styles/tokens.css`.
- Latin font: A-Step Latin (local Inter variable); Arabic font: A-Step Arabic (local Cairo variable). Font loading: `src/styles/fonts.css`.
- Content container: `.container-shell` in `src/styles/globals.css` (`1280px` maximum, responsive side padding).
- Buttons: `src/components/common/Button.tsx`; navigation: `src/components/layout/Navbar.tsx`.

## Interaction rules

- Navigation hover and keyboard focus may preload the linked public route's existing lazy chunk. Navigation remains usable if a speculative download fails.
- Route loading uses a lightweight shape matching the destination page and its light or dark surface. Loading shapes are decorative; the localized loading status is announced once.
- Keep animation brief and tied to an action. Respect `prefers-reduced-motion` and leave content visible without animation.
- Opportunity cards open a compact detail dialog: 40vw on desktop, inset on mobile, with scroll confined to the dialog. Keep the card summary short, show the complete localized description inside, and reveal gallery images only after opening.
- Gallery image changes happen in six named admin slots. Preview each slot, resize large photos before upload, and keep add, replace, and remove actions explicit.
- Preserve visible focus states, labels, keyboard navigation, and usable touch targets in all three languages.

## Last updated

- 2026-09-27: Documented the existing design and the route loading and preloading behavior.
- 2026-09-27: Added brief action feedback for the mobile drawer, consultation tabs, guide filtering, and form success; reduced-motion users see the final state immediately.
- 2026-09-27: Clarified the guide, consultation, and contact journeys in English, French, and Arabic; guide downloads prefer the available language matching the page.
- 2026-09-27: Added compact opportunity details and a six-image admin gallery while preserving the existing card layout and palette.
- 2026-09-28: Give the fixed navbar an opaque light surface after scrolling; resync it after tab restoration. Keep entrance content readable while observer and scroll animations wait for a resumed tab. The mobile drawer opens with a short animation and closes immediately so a suspended tab cannot leave a closed overlay blocking the menu.
- 2026-12-11: Replaced the Home hero with a sky-image hero, a looping row of four feature folders (Guides, Resources, Consultation, Opportunities) that pauses on hover, focus and touch, coral and white pill CTAs and a single-line trust row. The intro plays once per visit; reduced-motion users get a static row (snap row on mobile). The navbar is now a centred pill with three surfaces: glass on Home, dark on the other dark pages, solid white after scrolling and on Contact, Consultation and Resources.
- 2026-12-11: Loop copy folders are clickable (no inert; still aria-hidden and out of the Tab order). Contact is the fifth desktop navbar link; the desktop pill sizes to its content. The Contact page opens with a "Reach us directly" band (WhatsApp card plus social and email icon buttons); social links come from one SOCIAL_LINKS list shared with the footer and schema.org.
