/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

/**
 * Real, official logos of the operating systems featured on the site.
 * Files live in public/assets/logos/ (sources and licences: see LOGO_CREDITS).
 *
 * "pixelui" is this site's name for its PixelOS section (every build listed there
 * is PixelOS), so it renders the PixelOS logo. There is no separate "Pixel UI" mark.
 */
export type OsId = 'lineageos' | 'dotos' | 'pixelos' | 'pixelui' | 'experienceui' | 'android';

interface LogoSpec {
  file: string;
  name: string;
  /** Tile behind the mark, chosen so the unaltered mark keeps its contrast in both themes. */
  tile: string;
  /** Inner padding as a fraction of the tile size. */
  pad: number;
}

/**
 * Glass system: dark tiles get a faint specular top edge (inset highlight) so they sit with the
 * translucent surfaces around them. The tile colours themselves are unchanged, so every mark keeps
 * its contrast; the marks are never recoloured or filtered.
 */
const DARK_TILE_EDGE = 'shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]';

const LOGOS: Record<OsId, LogoSpec> = {
  // Official mark already sits on its own LineageOS-teal square.
  lineageos: { file: 'lineageos.svg', name: 'LineageOS', tile: '', pad: 0 },
  // Monochrome white mark (as shipped in dotOS) on a dark tile.
  dotos: { file: 'dotos.svg', name: 'dotOS', tile: `bg-[#202124] ring-1 ring-inset ring-white/10 ${DARK_TILE_EDGE}`, pad: 0.18 },
  // Dark grey mark on a light tile.
  pixelos: { file: 'pixelos.svg', name: 'PixelOS', tile: 'bg-white ring-1 ring-inset ring-black/10', pad: 0.12 },
  pixelui: { file: 'pixelos.svg', name: 'PixelOS', tile: 'bg-white ring-1 ring-inset ring-black/10', pad: 0.12 },
  // Light tonal shapes, drawn for black as in the Experience UI boot animation.
  experienceui: { file: 'experienceui.svg', name: 'Experience UI', tile: `bg-black ring-1 ring-inset ring-white/10 ${DARK_TILE_EDGE}`, pad: 0.08 },
  // Official Android robot (flat head), green on a light tile.
  android: { file: 'android.svg', name: 'Android', tile: 'bg-white ring-1 ring-inset ring-black/10', pad: 0.12 },
};

export const osLogoUrl = (os: OsId): string => `${import.meta.env.BASE_URL}assets/logos/${LOGOS[os].file}`;

interface OsLogoProps {
  os: OsId;
  /** Rendered size of the square tile in CSS pixels. */
  size?: number;
  className?: string;
  /**
   * Alt text. Defaults to "" (decorative) because almost every logo sits next to
   * text that already names the project. Pass e.g. "LineageOS logo" where the
   * logo stands alone.
   */
  alt?: string;
  /** Use 'eager' for logos visible on first paint (header, navigation). */
  loading?: 'lazy' | 'eager';
  /** 'rounded' (default) or 'circle'. */
  shape?: 'rounded' | 'circle';
}

export const OsLogo: React.FC<OsLogoProps> = ({
  os,
  size = 20,
  className = '',
  alt = '',
  loading = 'lazy',
  shape = 'rounded',
}) => {
  const spec = LOGOS[os];
  const inner = Math.round(size * (1 - spec.pad * 2));
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden align-middle ${spec.tile} ${className}`}
      style={{ width: size, height: size, borderRadius: shape === 'circle' ? '9999px' : '22%' }}
    >
      <img
        src={osLogoUrl(os)}
        alt={alt}
        width={inner}
        height={inner}
        loading={loading}
        decoding="async"
        draggable={false}
        className="block object-contain select-none"
        style={{ width: inner, height: inner }}
      />
    </span>
  );
};

/**
 * Adapter for icon slots that expect a component taking `className` (navigation lists, tabs).
 * Those slots always sit next to a text label, so the image is marked decorative (alt="").
 */
export const osIcon = (os: OsId, size = 16): React.FC<{ className?: string }> => {
  // Rendered as a block-level flex box so it lines up with the lucide icons it replaces
  // (an inline box leaves a descender gap below it).
  const Icon: React.FC<{ className?: string }> = ({ className = '' }) => (
    <OsLogo os={os} size={size} loading="eager" alt="" className={`flex! ${className}`} />
  );
  Icon.displayName = `OsIcon(${os})`;
  return Icon;
};

/** Where each logo file came from, for the credits page. */
export const LOGO_CREDITS: { os: string; file: string; source: string; licence: string }[] = [
  {
    os: 'LineageOS',
    file: 'lineageos.svg',
    source: 'https://lineageos.org/assets/favicons/favicon.svg',
    licence: 'Trademark of The LineageOS Project; official logo from lineageos.org, used unmodified (viewBox added) only to identify the project.',
  },
  {
    os: 'dotOS',
    file: 'dotos.svg',
    source:
      'https://github.com/DotOS/android_packages_apps_Customizations/blob/0eaaa9cf99048597c56034303db40ee73130058e/app/src/main/res/drawable/ic_rom_logo.xml',
    licence: '© The dotOS Project (2020), Apache License 2.0 per the file header; Android vector drawable converted to SVG, path data unchanged.',
  },
  {
    os: 'PixelOS',
    file: 'pixelos.svg',
    source: 'https://pixelos.net/_next/static/media/logo.0de62gs9ir51k.svg',
    licence: 'PixelOS logo from the official site; trademark of the PixelOS project, used unmodified only to identify it (no licence published).',
  },
  {
    os: 'Android',
    file: 'android.svg',
    source: 'https://developer.android.com/static/images/brand/android-head_flat.svg',
    licence:
      'The Android robot is reproduced or modified from work created and shared by Google and used according to terms described in the Creative Commons 3.0 Attribution License.',
  },
  {
    os: 'Experience UI',
    file: 'experienceui.svg',
    source:
      'https://github.com/tahmidgaming700/Experience-Ui-Apps/blob/8655620f8d776f5be8028323a713d1608cc66165/scripts/rom/generate-assets.py (MARK: the four-shape 2x2 Experience mark)',
    licence: "The Experience UI project's own artwork (same owner as this site; no licence file in that repository); exported to SVG from the shape definitions in that file.",
  },
];
