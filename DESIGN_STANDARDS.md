# OxyGym Design Standards

Required rules for this site. Every change must follow them. (Mirrors the "Design Standards"
section of the OxyGym AI Context File.)

## Standard 1: Text Animation

- Any animation that affects text may only **move** it (translate) and **fade** it (opacity).
- **No color changes** on text during an animation or transition: no `transition: color`, no
  color keyframes, no animated hover or tap colors.
- **No scale changes** on text: no `scale()` on buttons, links, labels, badges, prices,
  quantities or the logo, or on any container whose scaling would scale text inside it.
- Press/tap feedback on text elements: a small `translateY` or an opacity fade.
- When a displayed value changes (prices, quantities, totals, counts), the new value slides in
  **horizontally** while fading in. Never vertically.
- Icons and photos without text may scale or rotate (e.g. the menu icon morphing into an X).
- All motion respects `prefers-reduced-motion`.

## Standard 2: Blue Usage

- **No layered blues.** Never put blue on blue: no blue text, icons, badges, borders or
  outlines on a blue surface, and no blue element overlapping another. Anything on a blue fill
  is black or white.
- **No partial-opacity blues.** Blue is always solid: no `rgba()` blues, no light-blue tints or
  washes, no blue overlays or shadows.
- Only two blues: `--accent` `#2FD3FF` (fills, with black text) and `--accent-ink` `#0A9FD0`
  (blue text on white).
- An element containing blue may fade in/out as a whole during an animation; that brief fade
  doesn't count as partial-opacity blue.

## Standard 3: Terminology

- Call the active ingredients **proteins**, never "enzymes", anywhere (copy, labels, code
  comments shown to users, marketing). Laundry Lift's protein blend is six proteins: Lipase,
  Protease, Amylase, Lactase, Cellulase and Pectinase.
- Never use the term **"gym kit"** (or "your kit") anywhere. Use "gear", "training gear" or
  "gym clothes" instead.

## Navigation

- Header and menu are white with black text.
- The menu icon stays black in every state and animates into an X when open.
- The selected menu item is shown in blue text (`#0A9FD0`) with no background highlight.
- The page behind the open menu or full bag must not scroll.
