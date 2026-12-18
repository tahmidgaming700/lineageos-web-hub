/**
 * Prints the Material 3 Expressive colour scheme used in src/index.css.
 *
 *   npx tsx scripts/generate-m3-colors.ts > /tmp/m3-colors.css
 *
 * Uses @material/material-color-utilities (Apache-2.0), a devDependency only.
 *
 * The output is pasted into src/index.css as static CSS: the site has no runtime colour dependency.
 * Run it under tsx (not plain node): the library's 0.4.x ESM build has extension-less imports.
 *
 * Scheme: Variant.TONAL_SPOT on the 2025 colour spec (the M3 Expressive spec), seed #0d9488 (the
 * site's teal). Palettes are vibrant-leaning: primary chroma 48 (TonalSpot default is 32), and the
 * tertiary hue is rotated to violet (286) instead of TonalSpot's blue, for an expressive accent that
 * echoes the Experience UI hub. Extended groups (success, warning, info, rose) use the same rules
 * with their own hue, so every status colour has colour / on-colour / container / on-container roles.
 *
 * Containers: the 2025 spec puts light-theme containers at very high chroma (neon cyan, salmon,
 * orange) and keeps tertiary-container light in dark mode. Long notice banners and icon wells read
 * as neon with those, so every *container* role (primary, tertiary, error and the extended groups)
 * is pinned to the calm baseline tones instead: container tone 90 / on-container tone 30 in light,
 * container tone 30 / on-container tone 90 in dark, and light
 * containers are capped at chroma 30. Secondary keeps the scheme's own (already calm)
 * values. The contrast report below checks every on-container pair stays above 4.5:1.
 */
import {
  DynamicScheme,
  Hct,
  TonalPalette,
  Variant,
  argbFromHex,
  hexFromArgb,
  Contrast,
} from '@material/material-color-utilities';

const SEED = '#0d9488';
const seed = Hct.fromInt(argbFromHex(SEED));

const PALETTES = {
  primary: { hue: seed.hue, chroma: 48 },
  secondary: { hue: seed.hue, chroma: 20 },
  tertiary: { hue: 286, chroma: 40 },
  neutral: { hue: seed.hue, chroma: 6 },
  neutralVariant: { hue: seed.hue, chroma: 10 },
};

/** Extended (custom) colour groups. Seeds are hue/chroma pairs; tones come from the scheme rules. */
const EXTENDED: Record<string, string> = {
  success: '#1e8e3e',
  warning: '#b06000',
  info: '#1a73e8',
  rose: '#d93052',
};

function scheme(isDark: boolean, primary = PALETTES.primary) {
  return new DynamicScheme({
    sourceColorHct: seed,
    variant: Variant.TONAL_SPOT,
    contrastLevel: 0,
    isDark,
    specVersion: '2025',
    primaryPalette: TonalPalette.fromHueAndChroma(primary.hue, primary.chroma),
    secondaryPalette: TonalPalette.fromHueAndChroma(PALETTES.secondary.hue, PALETTES.secondary.chroma),
    tertiaryPalette: TonalPalette.fromHueAndChroma(PALETTES.tertiary.hue, PALETTES.tertiary.chroma),
    neutralPalette: TonalPalette.fromHueAndChroma(PALETTES.neutral.hue, PALETTES.neutral.chroma),
    neutralVariantPalette: TonalPalette.fromHueAndChroma(PALETTES.neutralVariant.hue, PALETTES.neutralVariant.chroma),
  });
}

const ROLES = [
  'primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer',
  'secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer',
  'tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer',
  'error', 'onError', 'errorContainer', 'onErrorContainer',
  'primaryFixed', 'primaryFixedDim', 'onPrimaryFixed', 'onPrimaryFixedVariant',
  'background', 'onBackground',
  'surface', 'surfaceDim', 'surfaceBright',
  'surfaceContainerLowest', 'surfaceContainerLow', 'surfaceContainer', 'surfaceContainerHigh', 'surfaceContainerHighest',
  'onSurface', 'surfaceVariant', 'onSurfaceVariant',
  'outline', 'outlineVariant',
  'inverseSurface', 'inverseOnSurface', 'inversePrimary',
  'surfaceTint', 'scrim', 'shadow',
] as const;

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

/** Calm baseline tones for container roles (see header comment). */
const containerTone = (isDark: boolean) => (isDark ? 30 : 90);
const onContainerTone = (isDark: boolean) => (isDark ? 90 : 30);
const LIGHT_CONTAINER_CHROMA = 30;

/** A role's ARGB value, with the container roles pinned to the baseline tones. */
function role(s: any, r: string, isDark: boolean): number {
  const pinned: Record<string, [TonalPalette, number]> = {
    primaryContainer: [s.primaryPalette, containerTone(isDark)],
    onPrimaryContainer: [s.primaryPalette, onContainerTone(isDark)],
    tertiaryContainer: [s.tertiaryPalette, containerTone(isDark)],
    onTertiaryContainer: [s.tertiaryPalette, onContainerTone(isDark)],
    errorContainer: [s.errorPalette, containerTone(isDark)],
    onErrorContainer: [s.errorPalette, onContainerTone(isDark)],
  };
  const p = pinned[r];
  if (!p) return s[r];
  // Light containers: cap chroma too, so hues that stay vivid at tone 90 (teal, green) are not neon.
  const palette = isDark || r.startsWith('on') ? p[0] : TonalPalette.fromHueAndChroma(p[0].hue, Math.min(p[0].chroma, LIGHT_CONTAINER_CHROMA));
  return palette.tone(p[1]);
}

function block(isDark: boolean): string[] {
  const s = scheme(isDark);
  const lines = ROLES.map((r) => `  --md-sys-color-${kebab(r)}: ${hexFromArgb(role(s, r, isDark))};`);
  for (const [name, hex] of Object.entries(EXTENDED)) {
    const h = Hct.fromInt(argbFromHex(hex));
    const e = scheme(isDark, { hue: h.hue, chroma: Math.max(40, Math.min(56, h.chroma)) });
    lines.push(
      `  --md-ext-color-${name}: ${hexFromArgb(e.primary)};`,
      `  --md-ext-color-on-${name}: ${hexFromArgb(e.onPrimary)};`,
      `  --md-ext-color-${name}-container: ${hexFromArgb(role(e, 'primaryContainer', isDark))};`,
      `  --md-ext-color-on-${name}-container: ${hexFromArgb(role(e, 'onPrimaryContainer', isDark))};`,
    );
  }
  return lines;
}

/** WCAG contrast of the role pairs the site relies on, so a regenerated scheme can be checked. */
function report(isDark: boolean) {
  const s: any = scheme(isDark);
  const pairs: [string, string][] = [
    ['onPrimary', 'primary'], ['onPrimaryContainer', 'primaryContainer'],
    ['onSecondaryContainer', 'secondaryContainer'], ['onTertiaryContainer', 'tertiaryContainer'],
    ['onErrorContainer', 'errorContainer'], ['onSurface', 'surface'],
    ['onSurfaceVariant', 'surface'], ['onSurfaceVariant', 'surfaceContainerHighest'],
    ['primary', 'surface'], ['primary', 'surfaceContainerHigh'], ['tertiary', 'surfaceContainer'],
  ];
  for (const [fg, bg] of pairs) {
    const ratio = Contrast.ratioOfTones(Hct.fromInt(role(s, fg, isDark)).tone, Hct.fromInt(role(s, bg, isDark)).tone);
    console.error(`${isDark ? 'dark ' : 'light'} ${fg} on ${bg}: ${ratio.toFixed(2)}`);
  }
  for (const [name, hex] of Object.entries(EXTENDED)) {
    const h = Hct.fromInt(argbFromHex(hex));
    const e = scheme(isDark, { hue: h.hue, chroma: Math.max(40, Math.min(56, h.chroma)) });
    const ratio = Contrast.ratioOfTones(Hct.fromInt(role(e, 'onPrimaryContainer', isDark)).tone, Hct.fromInt(role(e, 'primaryContainer', isDark)).tone);
    console.error(`${isDark ? 'dark ' : 'light'} on-${name}-container on ${name}-container: ${ratio.toFixed(2)}`);
  }
}

console.log(`/* Generated by scripts/generate-m3-colors.ts — seed ${SEED}, TONAL_SPOT, spec 2025. */`);
console.log(':root {');
console.log(block(false).join('\n'));
console.log('}');
console.log('.dark {');
console.log(block(true).join('\n'));
console.log('}');
report(false);
report(true);
