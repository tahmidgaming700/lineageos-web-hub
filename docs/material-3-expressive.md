# Material 3 Expressive: design guide

The site's only design system. Everything lives in `src/index.css`; colours come from
`scripts/generate-m3-colors.ts` (seed `#0d9488`, TONAL_SPOT on the 2025 / M3 Expressive spec,
primary chroma 48, violet tertiary). Font: Roboto Flex (variable). Dark mode = `.dark` on `<html>`.

## Tokens → Tailwind classes

**Colour roles** (`bg-*`, `text-*`, `border-*`, `ring-*`, `/opacity` works):
`primary on-primary primary-container on-primary-container secondary … tertiary … error …`,
`surface surface-dim surface-bright surface-container-{lowest,low,(none),high,highest}`,
`on-surface on-surface-variant outline outline-variant inverse-surface inverse-on-surface inverse-primary scrim`.
Extended groups with the same four roles: `success`, `warning`, `info`, `rose`
(e.g. `bg-success-container text-on-success-container`). CSS vars: `--md-sys-color-*`, `--md-ext-color-*`.

**Shape**: `rounded-shape-{none,xs 4,sm 8,md 12,lg 16,lg-plus 20,xl 28,xl-plus 32,2xl 48,full}`
(also `rounded-t-shape-xl`, `rounded-l-shape-lg`, …). Vars `--md-sys-shape-corner-*`.

**Type**: `type-{display,headline,title,body,label}-{lg,md,sm}` + `-emph` (heavier weight for heroes,
key numbers, selected items). Typical: page title `type-headline-lg-emph` (phone `type-headline-md-emph`),
hero `type-display-md-emph sm:type-display-lg-emph`, card title `type-title-md-emph`, body `type-body-md`,
meta `type-body-sm text-on-surface-variant`, buttons/chips use their own label style.

**Elevation**: tonal first (surface-container levels), shadow second: `shadow-elevation-{0..5}`.
**Motion**: `ease-spatial-fast|spatial|spatial-slow` (springy, for size/position/shape, 350/500/650ms),
`ease-effects-fast|effects|effects-slow` (colour/opacity, 150/200/300ms), `ease-emphasized-decelerate`.
Entrances: `motion-safe:animate-m3-{fade-in,scale-in,pop,slide-up,slide-in-right}`. Reduced motion
zeroes the spatial tokens automatically.

## Component classes (put on the element; Tailwind utilities on the same element win)

| Need | Class |
|---|---|
| Buttons | `m3-btn-filled` (THE primary action), `m3-btn-tonal` (secondary), `m3-btn-outlined`, `m3-btn-text` (low emphasis), `m3-btn-elevated`; sizes `m3-btn-xs` 32 / `-sm` 40 (default) / `-md` 56 / `-lg` 96 / `-xl` 136; `m3-btn-square`; toggles: `aria-pressed` |
| Icon buttons | `m3-icon-btn` (standard), `m3-icon-btn-filled`, `-tonal`, `-outlined`; always `aria-label` |
| Groups | `m3-btn-group` (8px gap), `m3-btn-group-connected` (selection rows: give children `aria-pressed`), `m3-split-btn` |
| FAB | `m3-fab` (+ `m3-fab-md`, `m3-fab-lg`, `m3-fab-extended`, colour `m3-fab-primary/secondary/tertiary/surface`) |
| Surfaces | `m3-pane` (page section, surface-container, 28px), `m3-tile` (nested, container-high, 16px) |
| Cards | `m3-card-elevated`, `m3-card-filled`, `m3-card-outlined`; clickable: add `m3-card-interactive` (state layer + shape morph) |
| Icon wells | `m3-icon-well` (secondary) / `-primary` / `-tertiary` / `-surface`; decorative `m3-shape-cookie/clover/sunny/scallop` (sparingly) |
| Chips | `m3-chip` (assist/suggestion), `m3-chip-filter` (+`aria-pressed`), `m3-chip-input`, `m3-chip-elevated` |
| Status labels | `m3-tag` + `m3-tag-{primary,secondary,tertiary,error,success,warning,info,rose,outline}` (not clickable) |
| Lists | `m3-list` > `m3-list-item` (`-two`, `-three`) with `m3-list-leading/-content/-overline/-headline/-supporting/-trailing`; selected `aria-selected`/`aria-current` |
| Text fields | `m3-field-outlined` (default in forms), `m3-field-filled`, `m3-field-search` (pill: search boxes, composers); `m3-field-label`, `m3-field-supporting(-error)`; `aria-invalid` |
| Segmented / tabs | `m3-segmented` > buttons with `aria-pressed`; `m3-tabs` > `m3-tab` (`role="tab" aria-selected`), `m3-tabs-secondary` |
| Overlays | `m3-scrim` (fixed backdrop), `m3-dialog` (+`-headline -body -actions -icon`, `m3-dialog-fullscreen`), `m3-bottom-sheet` + `m3-drag-handle`, `m3-side-sheet` |
| Feedback | `m3-snackbar` (+`m3-snackbar-action`), `m3-tooltip`, `m3-tooltip-rich`, `m3-badge`, `m3-badge-large` |
| Progress | `m3-progress-linear` (child `<span style="width:x%">`, empty = indeterminate), `m3-progress-wavy` (loading), `m3-progress-circular(-sm)` |
| Controls | `m3-switch` on `<input type="checkbox">`; checkbox/radio/range get `accent-color: primary` automatically |
| Misc | `m3-divider`, `m3-state` (state layer on any custom clickable; element must not use `::before`) |
| Shell (done) | `m3-top-app-bar`, `m3-search-bar`, `m3-search-view`, `m3-nav-rail(-item)`, `m3-nav-bar(-item)`, `m3-nav-indicator` |

## Mapping: glass → M3

| Old | New |
|---|---|
| `glass` (top-level panel/section) | `m3-pane` (+ padding); a standalone card in a grid → `m3-card-elevated` or `m3-card-outlined` |
| `glass glass-interactive` (clickable card) | `m3-card-outlined m3-card-interactive` (or `m3-card-elevated m3-card-interactive`); drop hover translate/border-colour hacks |
| `glass-strong` (modal/popover/bar) | `m3-dialog` / `m3-side-sheet` / `m3-bottom-sheet` / menu: `bg-surface-container shadow-elevation-2 rounded-shape-sm` |
| `glass-inset` (nested tile/row) | `m3-tile` (or `bg-surface-container-high rounded-shape-md`); rows in a list → `m3-list-item` |
| `glass-chip` (badge/label) | `m3-tag` (+ tone); clickable chip → `m3-chip` / `m3-chip-filter` |
| `glass-selected` (active pill/tab) | `m3-chip-filter`/`m3-segmented`/connected group child with `aria-pressed="true"`, tab with `aria-selected="true"`; plain highlight → `bg-secondary-container text-on-secondary-container` |
| `glass-btn` | `m3-btn-tonal` (or `m3-btn-outlined`/`m3-btn-text` for low emphasis); icon-only → `m3-icon-btn(-tonal)` |
| `glass-btn-primary` | `m3-btn-filled` (one per region) |
| `glass-input` | `m3-field-outlined`; search/filter boxes → `m3-field-search` |
| `glass-interactive` alone | `m3-state` or `m3-card-interactive` |
| `text-glass` / `text-glass-muted` / `-subtle` | `text-on-surface` / `text-on-surface-variant` / `text-on-surface-variant` |
| `text-glass-accent`, `text-teal-*` | `text-primary` (on surfaces) / `text-on-primary-container` (on primary-container) |
| `border-glass` / `-strong`, `divide-glass` | `border-outline-variant` / `border-outline`, `divide-outline-variant` |
| `bg-glass-hover`, `hover:bg-white/50` | remove; use `m3-state` (state layer) |
| `var(--glass-*)` arbitrary values | the matching role var (`--md-sys-color-surface-container-high`, …) |
| `animate-[glass-fade…]` / `glass-pop` / `glass-slide-in` | `animate-m3-fade-in` / `animate-m3-pop` or `-scale-in` / `animate-m3-slide-in-right` |

## Mapping: leftover Tailwind colours → roles

| Old | New |
|---|---|
| `bg-white`, `bg-white/xx`, `dark:bg-[#…]`, `bg-slate-50/100` | `bg-surface-container-low` … `-highest` by depth (page = `surface`) |
| `bg-slate-800/900`, `dark:bg-black/…` panels | same surface-container level (dark is automatic) |
| `text-slate-900`, `dark:text-white`, `text-[#f3f4f6]` | `text-on-surface` |
| `text-slate-500/600/700`, `dark:text-[#a1a8b3]`, `dark:text-slate-300/400` | `text-on-surface-variant` |
| `border-slate-200/300`, `border-white/10`, `ring-black/5` | `border-outline-variant` (decorative) / `border-outline` (input edges) |
| `bg-teal-600 text-white`, gradient teal buttons | `m3-btn-filled` or `bg-primary text-on-primary` |
| `bg-teal-500/10 text-teal-800` tints | `bg-primary-container text-on-primary-container` (or secondary-container) |
| emerald/green success | `success` group (`m3-tag-success`, `text-success`) |
| amber/orange/yellow warnings | `warning` group |
| red/rose errors, destructive | `error` group (`text-error`, `bg-error-container`) |
| blue info / Pixel UI accent | `info` group |
| violet / Experience UI accent | `tertiary` group |
| red dotOS accent | `rose` group |
| `shadow-[…rgba…]`, inset highlight shadows | remove, or `shadow-elevation-1..3` |
| `backdrop-blur*`, `bg-gradient` glints | remove |
| `dark:` colour variants | delete them: roles switch with the theme |

## Rules

1. Only role colours for surfaces, text, borders and icons. No `white`, `black`, `slate-*`, hex or `dark:` colour
   pairs. Exceptions: OS logos (`src/components/brand`), device photos, the dark device showcase,
   and real data swatches.
2. Pair text with its role: `on-X` on `X`, `on-surface(-variant)` on surfaces. `text-primary` is fine on
   surface/surface-container*. Never `on-surface-variant` below 12px.
3. Status = containers: `bg-{success,warning,error,info}-container text-on-…-container`; foreground-only
   status text uses the base colour (`text-error`).
4. Cards: outlined for dense grids, elevated for featured items, filled for the emphasised one; `m3-pane`
   for page sections; nest at most surface → container → container-high.
5. Buttons: one `m3-btn-filled` per region (the main action); tonal for secondary; outlined/text for the rest.
   Icon-only buttons are `m3-icon-btn*` with `aria-label`. Don't hand-style buttons with `px/py/rounded`.
6. Radius scale only (`rounded-shape-*`): chips/fields 4–8, tiles 12–16, cards 16, panes/dialogs 28, heroes 28–48,
   buttons are pill (built in). No `rounded-[1.75rem]`-style one-offs.
7. Spacing 4/8/12/16/24 (`gap-1/2/3/4/6`, `p-4`/`p-6`); sections `space-y-6`–`space-y-12`.
8. Typography via `type-*` utilities; avoid `text-[10px]`/`text-[11px]` + `font-extrabold`.
   Smallest text: `type-label-sm` (11px) / `type-body-sm` (12px).
9. Interactive custom elements get a state layer (`m3-state`) and stay keyboard reachable; the focus ring
   (3px secondary, offset 2) is global: don't remove outlines.
10. Motion: springs for shape/size, effects easing for colour. Wrap entrance animations in `motion-safe:`.
11. Shapes (`m3-shape-*`) are decoration: one per view at most (e.g. a hero badge or avatar).

## Do / don't

- Do: `className="m3-card-outlined m3-card-interactive p-5"`; don't: `glass glass-interactive hover:border-teal-500/50`.
- Do: `m3-tag m3-tag-success`; don't: `bg-emerald-500/10 text-emerald-700 dark:text-emerald-300`.
- Do: `<button className="m3-btn-tonal m3-btn-xs">`; don't: `glass-btn px-2 py-1 text-[10px]`.
- Do keep visible text, aria attributes and behaviour exactly as they are when converting.
- Don't add `backdrop-filter`, gradients that imitate glass, or new colour hexes.

Every page is converted and the temporary glass aliases are gone from `src/index.css`; the old glass
class names no longer exist (`npm test` fails if one comes back).

## Colour containers

Container roles (primary, tertiary, error and the success / warning / info / rose groups) are pinned to
calm tones by `scripts/generate-m3-colors.ts`: tone 90 (chroma capped at 30) in light, tone 30 in dark,
with on-container at tone 30 / 90 (at least 7:1). They suit full-width notices, tags and icon wells. Do
not hand-edit the hex values: change the script, run it and paste its output.

## Layout, touch and dialogs

- Window classes: below `md` (768px) the phone navigation bar (5 destinations + **More**, a modal sheet
  with every section); from `md` the collapsed 96px rail; from `lg` the rail can also be expanded
  (272px, remembered). Navigation uses monochrome glyphs; coloured OS logos stay in page content and in
  the rail's ecosystem group.
- Touch targets: on `pointer: coarse` every `m3-btn-*`, `m3-icon-btn*` and chip gets an invisible
  48 x 48px hit area (`::after`); add `m3-touch` to any other small control. Text-link lists use
  `pointer-coarse:min-h-12` rows (see the footer).
- Custom (non-`<dialog>`) modal dialogs and sheets use `useModalDialog` from
  `src/lib/useModalDialog.ts`: focus moves in, Esc closes, Tab stays inside, focus returns to the opener.
- Filled buttons: one per region. Per-card actions in grids and tables are tonal (or text).
