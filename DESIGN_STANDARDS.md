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

## Navigation

- Header and menu are white with black text.
- The menu icon stays black in every state and animates into an X when open.
- The selected menu item gets a solid accent fill with black text.
- The page behind the open menu or full bag must not scroll.
