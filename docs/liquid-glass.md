# Glass design system — page guide

Visual-only redesign. Do not change copy, data, behaviour, links, aria labels or component APIs.
All classes live in `src/index.css`. Every glass class is in `@layer components`, so **any Tailwind
utility on the same element wins** (`rounded-*`, `p-*`, `bg-*`, `text-*`, `border-*`). Colours come from
CSS variables that flip with `.dark`, so the glass classes need **no `dark:` twins**.

The page sits on a fixed ambient colour field (teal / cyan / violet / amber) painted by `body::before`.
Never give a page wrapper an opaque background (`bg-white`, `bg-slate-50`, `dark:bg-[#060708]`…) or the
field disappears.

## Classes

| Class | Use for | Blur? |
|---|---|---|
| `glass` | Top-level cards and panels on the page (section cards, hero panels, main list containers, sidebars). Default radius 1.75rem. | yes |
| `glass-strong` | More opaque: modals, dialogs, popovers, dropdown menus, sticky/floating bars, sheets. | yes |
| `glass-inset` | Anything **nested inside** a glass card: inner tiles, list rows, stat boxes, code/hash wells, icon wells, table rows. Radius 1.25rem. | no |
| `glass-chip` | Small pill badges, tags, filter chips, counters. Sets size (11px/600), padding, pill radius. | no |
| `glass-selected` | Active state of a pill / tab / segmented control / nav item (bright fill + rim). Add `border` (or `border border-transparent` on the inactive siblings) so the rim shows. | no |
| `glass-btn` | Secondary pill button (sets layout, 13px/600, padding, pill radius, hover lift, press). | no |
| `glass-btn-primary` | Primary action pill (teal glass; white text in light, dark text in dark — AA in both). | no |
| `glass-input` | `input`, `select`, `textarea`, search fields (teal focus halo built in). Radius 0.875rem; add `rounded-full` for pill search. | no |
| `glass-interactive` | Add to clickable cards/tiles/rows: springy lift + specular glint on hover, press-in. Transform/opacity only. Sets `position: relative` + `isolation`. | — |
| `text-glass` / `text-glass-muted` / `text-glass-subtle` | Primary / secondary / tertiary text colour (theme-aware, one class). | — |
| `text-glass-accent` | Teal accent text (teal-700 light / teal-300 dark). | — |
| `border-glass` / `border-glass-strong` / `divide-glass` | Hairline divider colours (use with `border-t`, `divide-y`, …). | — |
| `bg-glass-hover` | Subtle row hover wash (`hover:bg-glass-hover`). | — |
| `scroll-fade-x` | Right-edge fade for horizontal tab/chip scrollers (pair with `pr-10` end padding, `p-1`/`py-1` so focus rings are not clipped, and bleed to the panel edge with `-mx-4 px-4`). Usually `max-sm:scroll-fade-x`; `scroll-fade-x-both` / `scroll-fade-x-start` once the row is scrolled (see `src/lib/useScrollActiveIntoView.ts`). | — |

The old `umbrel-*` classes and legacy `--bg-*`/`--text-*` tokens were removed (nothing used them).

Overlay entrance animations available as arbitrary values: `motion-safe:animate-[glass-pop_0.32s_cubic-bezier(0.34,1.4,0.64,1)]`,
`motion-safe:animate-[glass-fade_0.2s_ease-out]`, `motion-safe:animate-[glass-slide-in_0.4s_cubic-bezier(0.22,1.2,0.36,1)]`.

## Rule: blur only on top-level surfaces

`backdrop-filter` is expensive. Only `glass` / `glass-strong` blur. Use them for the outermost card of a
section, modals and floating bars. **Never nest `glass` inside `glass`** — a card inside a card is
`glass-inset`; a badge is `glass-chip`. A grid of 6–12 sibling cards directly on the page may each be `glass`;
a list of 20+ rows must be one `glass` container with `glass-inset` (or plain divided) rows.
Don't add `backdrop-blur-*` utilities yourself (not even on a modal scrim, see below).

## Mapping: old → new

| Old pattern | New |
|---|---|
| Top-level card: `bg-white dark:bg-[#0F1113] border border-slate-200 dark:border-white/10 rounded-2xl/3xl shadow-xs` | `glass rounded-[1.75rem]` (drop bg/border/shadow classes) |
| Same with `dark:bg-[#1B2122]`, `dark:bg-[#171D1E]`, `dark:bg-[#121417]`, `dark:bg-[#14171A]` + `dark:border-slate-800` | `glass` |
| Hero / big feature panel | `glass rounded-[2rem]` |
| Inner tile: `bg-slate-50 dark:bg-[#17191D]`, `bg-slate-100 dark:bg-slate-800/40|60`, `dark:bg-[#15171A]`, `dark:bg-[#1E2226]` (+ border) | `glass-inset` (keep its `p-*`; `rounded-xl` is fine for small tiles) |
| Neutral badge: `px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] …` | `glass-chip` (+ keep `text-[10px]`/`font-mono` if it had them) |
| Dark primary button: `bg-slate-900 dark:bg-white text-white dark:text-black rounded-full …` or `bg-teal-600 hover:bg-teal-700 text-white` | `glass-btn-primary` (keep sizing utilities like `px-4 py-2 text-xs`) |
| Secondary button: `bg-slate-100 dark:bg-[#15171A] hover:bg-slate-200 border … rounded-full` / `bg-white border border-slate-200` | `glass-btn` |
| Tab / segmented / filter pill — active `bg-slate-900 text-white` / inactive `bg-slate-100` | active `glass-selected text-slate-900 dark:text-white`; inactive `border border-transparent text-slate-600 dark:text-[#a1a8b3] hover:bg-white/55 dark:hover:bg-white/[0.06]` |
| Input/select: `bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:border-teal-500` | `glass-input rounded-xl` (drop bg/border/focus classes) |
| Dividers `border-slate-200 dark:border-slate-800`, `dark:border-white/10` | `border-glass` (keep `border-t`/`border-b`) ; `divide-slate-*` → `divide-glass` |
| Clickable card `hover:border-teal-500/50 transition-all` | `glass glass-interactive` (a coloured hover border may stay) |
| Modal scrim `bg-black/60 backdrop-blur-xs` | `bg-slate-900/25 dark:bg-black/55` — **no** `backdrop-blur` on a scrim that wraps the panel: an ancestor with backdrop-filter becomes the panel's backdrop root and the panel's own blur stops working. (A `<dialog>` may blur its `::backdrop`, which is not an ancestor.) Render fixed overlays via `createPortal(…, document.body)` (or `<dialog>.showModal()`) when they live inside a glass bar: a backdrop-filter ancestor also becomes the containing block of `position: fixed` children. |
| Modal panel | `glass-strong rounded-[1.75rem]` |
| Code / hash / terminal wells | `glass-inset font-mono` — or keep an intentionally dark terminal (`bg-slate-950/90 text-slate-100`) |

Intentionally dark showcase panels (e.g. a black device hero, a "terminal") may stay dark in both themes;
give them `rounded-[2rem]`, `border border-white/10` and `shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]` so they sit in the system.

## Coloured / status badges

Keep the semantic hue but make it translucent glass:
`glass-chip bg-emerald-500/12 border-emerald-600/25 text-emerald-800 dark:bg-emerald-400/12 dark:border-emerald-300/25 dark:text-emerald-200`.
Same recipe for amber, rose/red, blue, violet, teal. Text must be the **-700/-800 shade in light** and **-200/-300 in dark**
(the -500/-600 shades fail AA at 10–12px). Brand accents (dotOS red, Pixel blue, Experience violet) follow the same rule.

## Text on glass (AA)

- Headings/body: `text-slate-900 dark:text-white` (or `text-glass`).
- Secondary: `text-slate-600 dark:text-[#a1a8b3]` (or `text-glass-muted`). **Never `text-slate-400` for text in light mode**,
  and `text-slate-500` only for ≥14px bold / non-essential captions. In dark, `#8E95A0`/`slate-400` only for ≥14px or non-essential text; small text uses `#a1a8b3`.
- Teal text: `text-teal-700 dark:text-teal-300` (not teal-500/600 on small text). Links likewise.
- White text on a solid fill needs ≥ teal-700 / emerald-700 / amber-700 / rose-600 / blue-600; teal-600 + white is only 3.7:1.

## Radius scale

`2rem` hero/page panels · `1.75rem` top-level cards & modals (glass default) · `1.25rem` inset tiles (glass-inset default) ·
`0.875rem`–`rounded-xl` small tiles, icon wells, inputs · `rounded-full` buttons, chips, pills, search fields.
Nested radius = outer radius − padding (e.g. card `1.75rem` with `p-3` → inner `1rem`).

## Spacing

Glass needs air: cards `p-5 sm:p-6` (heroes `p-6 sm:p-8`), grid gaps `gap-4 sm:gap-5`, inset tiles `p-3`–`p-4`,
sections `space-y-10`–`space-y-16`. Don't let glass cards touch each other.

## Do / Don't

- Do drop `shadow-*`, `ring-*` utilities on glass elements — they replace the built-in rim/depth stack (box-shadow).
- Do keep `transition-colors` on simple links; use `glass-interactive` instead of `hover:scale-*` on cards.
- Do keep visible focus: the base layer adds a teal `:focus-visible` outline; don't add `outline-none` without a replacement.
- Don't add `bg-white`, `dark:bg-[#…]`, `bg-slate-50` to page roots or section wrappers.
- Don't nest `glass` in `glass`; don't put `backdrop-blur` on rows/chips.
- Don't put a `bg-*` colour on `glass-btn-primary` (its fill is a gradient image); for a destructive action use
  `glass-btn text-rose-700 dark:text-rose-300 border-rose-500/30`.
- Don't use `animate-pulse`/`animate-ping` without `motion-safe:`.
- Don't add logos, product names or new visible text; "liquid glass" is a code-comment term only.
