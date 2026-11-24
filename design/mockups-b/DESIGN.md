<!-- CANDIDATE: this documents candidate version B ("Ending Credits", design/mockups-b/) and should move to the project root only if the user picks it over version A. -->
---
name: Beatoff
description: a JLR community event. Every edition ends like an anime episode, and every team gets a credit line.
colors:
  night: "#0e1430"
  rig: "#263066"
  credit: "#f2eee4"
  credit-dim: "#aab1d8"
  role: "#7d8bc4"
  role-lit: "#c3cbef"
  sunset: "#ff8f5a"
typography:
  display:
    fontFamily: "Dela Gothic One, Zen Kaku Gothic New, sans-serif"
    fontSize: "clamp(2.125rem, 3.3vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0.005em"
  headline-lg:
    fontFamily: "Dela Gothic One, Zen Kaku Gothic New, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 400
    lineHeight: 1.15
  headline:
    fontFamily: "Dela Gothic One, Zen Kaku Gothic New, sans-serif"
    fontSize: "clamp(1.5rem, 2.4vw, 2rem)"
    fontWeight: 400
    lineHeight: 1.2
  numeral:
    fontFamily: "Dela Gothic One, Zen Kaku Gothic New, sans-serif"
    fontSize: "clamp(1.75rem, 2.8vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.15
    fontFeature: "tnum"
  song:
    fontFamily: "Dela Gothic One, Zen Kaku Gothic New, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.35
  body:
    fontFamily: "Zen Kaku Gothic New, Hiragino Sans, Yu Gothic, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  role:
    fontFamily: "Zen Kaku Gothic New, Hiragino Sans, Yu Gothic, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Zen Kaku Gothic New, Hiragino Sans, Yu Gothic, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1
  small:
    fontFamily: "Zen Kaku Gothic New, Hiragino Sans, Yu Gothic, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: "2px"
spacing:
  gutter: "clamp(20px, 3.4vw, 48px)"
  block: "clamp(48px, 9vh, 88px)"
  credit-column-gap: "28px"
  credit-row: "5px"
  credit-group: "22px"
  head-gap: "26px"
  action-gap: "12px"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.credit}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "12px 22px"
  button-hover:
    backgroundColor: "{colors.credit}"
    textColor: "{colors.night}"
  button-primary:
    backgroundColor: "{colors.credit}"
    textColor: "{colors.night}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "12px 22px"
  button-primary-hover:
    backgroundColor: "transparent"
    textColor: "{colors.credit}"
  button-small:
    padding: "9px 16px"
    rounded: "{rounded.sm}"
  credit-role:
    textColor: "{colors.role}"
    typography: "{typography.role}"
    padding: "5px 0"
  credit-name:
    textColor: "{colors.credit-dim}"
    typography: "{typography.body}"
    padding: "5px 0"
  credit-role-lit:
    textColor: "{colors.role-lit}"
  credit-name-lit:
    textColor: "{colors.credit}"
  lit-band:
    backgroundColor: "{colors.sunset}"
    width: "28px"
    height: "2px"
  credit-block:
    padding: "clamp(48px, 9vh, 88px) 0"
  now-strip:
    backgroundColor: "{colors.night}"
    padding: "10px 16px"
---

# Design System: Beatoff

## Overview

**Creative North Star: "Ending Credits"**

Every edition ends like an anime episode. The ED plays, and every team and member gets the same credit line. The system refuses the leaderboard table and the festival lineup's shrinking-by-rank: a first-place team and a seventeenth-place team occupy the same credit grid, at the same size, and each takes the light in turn.

The page is an episode in two parts. On wide screens a sticky key frame (a flat SVG still of an empty live-house stage after the show, one spotlight lit) holds the left 11/20 of the viewport, carrying the title card; the right 9/20 is the credit column, which scrolls like a credit roll. The ground is night-sky indigo, text is warm credits white, roles are dusk blue, and the only warm color is one thin sunset band that marks what is lit or live. States are flat color swaps with no shadow.

Density is low and rhythmic: generous vertical air between credit blocks, tight 5px rows inside them, and everything hung on one centered axis.

**Key Characteristics:**
- Sticky key frame beside a scrolling credit column; the frame retitles itself to "now playing" for the lit entry.
- One centered credit axis: role right-aligned on the left, name left-aligned on the right.
- Only the credit at the reading line is lit (sunset band, full white); the rest rest dim.
- Song titles always sit in 「 」 brackets.
- Color only in thin bands; flat, shadowless state swaps.

## Colors

A cold night palette of indigo steps and cool whites, broken by a single warm sunset mark.

### Primary
- **Sunset Band** (`sunset`): the one warm color. It appears only as thin marks and states: the 28x2px lit band, the 2px focus outline, the text caret, and text selection. It is never a surface, a fill for a button, or a text color for running copy.

### Neutral
- **Night** (`night`): the ground for every page, the key frame backdrop, and the mobile now-strip. Button text on inverted (filled) buttons.
- **Rig** (`rig`): hairlines only. Separators between credit blocks, the credit column's left rule, the now-strip's bottom rule, the scrollbar thumb. At 1.46:1 on night it must never carry text.
- **Credits White** (`credit`): lit text. Headings, the brand mark, the lit credit's names, button outlines and fills.
- **Resting Names** (`credit-dim`): names in credits at rest, the brand byline, nav links at rest, meta lines under titles, quotes at rest.
- **Role Column** (`role`): the right-aligned role column, cite lines, the colophon, the countdown remainder, unlit rank lines.
- **Lit Role** (`role-lit`): the role column when its block is lit. Currently a hard-coded value in the stylesheet, not a custom property.

The key frame SVG carries its own internal indigo steps (wall, truss, grille, par cans) between night and rig; those belong to the illustration and are not UI tokens.

### Named Rules
**The One Thin Band Rule.** Sunset appears only as a thin mark or a state cue (band, focus ring, caret, selection). If sunset fills an area larger than a 2px line, it is wrong.

**The Rig Is Wire Rule.** Rig draws lines; it never colors text.

## Typography

**Display Font:** Dela Gothic One (with Zen Kaku Gothic New, sans-serif)
**Body Font:** Zen Kaku Gothic New (with Hiragino Sans, Yu Gothic, sans-serif)

**Character:** Dela Gothic One is the title card: heavy, rounded-shouldered Japanese display type, always at its single weight (400). Zen Kaku Gothic New is the credit roll: quiet, even, legible at small sizes.

### Hierarchy
- **Display** (400, `display`): the title card in the key frame (theme name, or the lit entry's 「song」). Max 16ch, balanced wrap.
- **Headline Large** (400, `headline-lg`): the next-episode title on the end card. Max 18ch.
- **Headline** (400, `headline`): credit block heads ("The credits", "Previously on Beatoff", past edition themes).
- **Numeral** (400, `numeral`, tabular): the Overall score and the countdown's days. The one place a number gets display weight.
- **Song** (400, `song`): song titles inside the credit grid and the player, always in 「 」.
- **Body** (400, `body`): names in the credit grid, quotes (max 40ch), meta lines.
- **Role** (400, `role`): the role column, nav links, rank lines, player text.
- **Label** (500, `label`): button text.
- **Small** (400, `small`): brand byline, cite lines, colophon. Mobile now-strip meta drops to 0.8125rem.

### Named Rules
**The Bracket Rule.** A song title is always set in 「 」 brackets, wherever it appears: credit grid, title card, player, play buttons, now-strip.

**The Title Card Rule.** Dela Gothic One is used for titles, songs, scores and the brand mark only; it never sets running text or roles.

**The Tabular Rule.** Scores, counts and countdowns use tabular numerals.

## Layout

The episode is a two-column grid (`11fr | 9fr`). The left column is the key frame, sticky at the top at full viewport height (100dvh) with the brand top-left and the title card bottom-left over a scrim; the right column is the credit column, separated by a rig hairline, with nav at the top right (84px tall) and a centered roll capped at 560px.

Credit blocks stack vertically with `block` padding and a rig hairline between consecutive blocks. Inside a block: centered head, 26px to the credit grid, rows at 5px vertical padding, 22px extra before each new group (members, scores), actions 26px below, centered, 12px apart. The end card gets more air (clamp(72px, 14vh, 140px) top). The `gutter` clamp sets brand, title card and player insets.

At 880px and below the episode collapses to one column: the still sits on top (54svh, min 360px, reframed onto the guitar), the title card flows below it in normal flow, the credits roll below that with 16px side padding, and a fixed now-strip slides down from the top to carry the lit entry and its Play button. The credit grid keeps its two columns at 18px gap; the colophon centers.

### Named Rules
**The One Axis Rule.** Every credit, on every page, sits on one centered axis: role right-aligned in the left half, name left-aligned in the right half (`1fr | 1fr`, 28px gap). The colophon follows the same axis. No tables, no cards, no rank-scaled sizes.

## Elevation & Depth

The system has no shadows. Depth comes from tonal night steps, scrims, and stage light: the key frame is a flat illustration whose only light is a translucent beam (6% and 5% white polygons) and pool under one lit par can; a bottom-left gradient scrim (night at 97% fading to 0) lets the title card read over the still; on phones, night gradients fade the top and bottom of the still into the ground. The player stand-in is outlined with a rig hairline, not lifted.

### Named Rules
**The Flat Swap Rule.** States change color, never elevation. No `box-shadow`, no drop shadows, no lifts on hover or focus. Scrims and the stage beam are illustration, not elevation, and remain allowed.

## Shapes

Square-edged and linear. Buttons carry a barely-softened 2px corner; everything else (player, frame, strips) is square. Form is drawn with 1px hairlines and the 2px sunset band rather than with filled containers.

## Components

### Buttons
Flat, outlined, and inverting.
- **Shape:** near-square (2px, `rounded.sm`), 1px credits-white border.
- **Default (outline):** transparent fill, credits-white text, 12px 22px padding, 500 weight at 1rem. Hover inverts to a credits-white fill with night text.
- **Primary:** credits-white fill with night text; hover inverts back to outline. One primary per block (Submit your entry, Go to Beatoff #4).
- **Small:** 9px 16px padding, 0.9375rem; used for Play, Watch the credits, Sign in with Discord, Close.
- **Transitions:** background, color and border color at 160ms. Focus is the global 2px sunset outline at 4px offset.
- **Icon:** Play buttons carry a 14px inline SVG triangle in currentColor, 10px from the label.

### Navigation
Right-aligned in the credit column header, 24px apart, role size. Links rest in resting-names color with no underline, go to credits white on hover and for the current page. The sign-in button sits in the nav as a small outline button. On phones the gap is 20px and the edition link hides.

### Credit Grid (signature)
A definition list on the One Axis: role (`dt`) right-aligned in role color, name (`dd`) left-aligned in resting-names color, both transitioning color at 300ms. Song names use the song style in 「 」; numbers are tabular; the Overall score uses the numeral style. Groups are separated by 22px extra top padding.

### Lit Credit Block (signature)
Each entry is a credit block. When it crosses the reading line (roughly mid-viewport), only that block is lit: names go to credits white, roles to lit role, the rank line and quote go to credits white, and its 28x2px sunset band becomes visible beside the first role. All other blocks rest dim with their bands hidden.

### Title Card (signature)
Bottom-left of the key frame: display title, then a meta line in resting-names color led by the sunset band. When a block is lit, the default card cross-fades (400ms) to a "now playing" card for that entry, with its own Play button on results. On first open, the stage light flickers on (1600ms) and the card blurs in (1100ms), only when motion is allowed.

### Now-Strip (phones)
A fixed night bar under a rig hairline: sunset band, the lit entry's title and meta (ellipsized), and a small Play button. It slides down in 280ms when a block is lit and hides when none is.

### Player
Opens over the key frame as a 16:9 well with a rig hairline, centered text with the 「song」 and team, and a small Close button top-right. On phones it docks 16px from the bottom of the still.

### End Card
"Next time on Beatoff": the next theme in the headline-large style, a resting-names line with the closing date, and a single primary button. Followed by the colophon on the One Axis in small role-color type.

## Do's and Don'ts

### Do:
- **Do** set every credit on the One Axis: role right in role color, name left in resting-names color, 1fr | 1fr with a 28px gap.
- **Do** light only the block at the reading line: credits-white names, lit-role roles, visible 28x2px sunset band.
- **Do** wrap every song title in 「 」.
- **Do** change state by flat color swap: buttons invert credits white and night at 160ms.
- **Do** separate blocks and columns with 1px rig hairlines.
- **Do** gate every animation and smooth scroll behind `prefers-reduced-motion: no-preference`.

### Don't:
- **Don't** use sunset as a fill, surface, or text color; it is a thin band or a state cue only.
- **Don't** use `box-shadow` or drop shadows on any state.
- **Don't** set text in rig; it is a hairline color.
- **Don't** scale credits by rank. First and last place share the same grid and type sizes; there is no leaderboard table.
- **Don't** set running text or roles in Dela Gothic One.
