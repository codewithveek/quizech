# Design

## Theme

Light, warm, and game-forward. The interface uses a soft cream base with amber-copper accents, creating a friendly quiz atmosphere that still feels polished and readable in a real app context.

## Color Strategy

Restrained, with a clear primary accent for actions and focus states. The current palette is anchored in OKLCH tokens and uses warm neutrals plus a bronze-accent primary to keep the UI approachable.

### Core palette

- Background: oklch(0.98 0.014 78)
- Foreground: oklch(0.18 0.03 45)
- Card: oklch(0.995 0.004 80)
- Primary: oklch(0.62 0.185 36)
- Accent: oklch(0.68 0.22 142)
- Muted: oklch(0.93 0.012 78)
- Border: oklch(0.87 0.014 78)

## Typography

- Body: Instrument Sans
- Display / headings: Space Grotesk
- Scale should stay compact and readable, with strong heading contrast and clean label hierarchy.

## Layout & Components

- Rounded cards and pill-shaped actions are used to keep the interface playful but structured.
- The app shell uses a sticky top bar, bottom nav on mobile, and framed panels for content blocks.
- Buttons, chips, quiz answer cards, and leaderboard rows should preserve the same visual vocabulary across screens.

## Motion

Favor short, purposeful transitions. Avoid animated layout shifts; use state feedback and hover/focus cues instead of decorative motion.

## Implementation Notes

The current design system is already expressed in Tailwind variables through src/app/globals.css, with tokens for surface, primary, muted, accent, and shadow. Future UI work should build on those existing tokens rather than inventing new color names.
