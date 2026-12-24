/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/** Pure helpers for the Experience Desktop OS page (unit-tested in tests/run-tests.ts). */

import type { ReleaseAsset } from '../data/experienceAppsData';
import type { ReleaseState } from './githubRelease';

export type DesktopOsReleaseView =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'missing' }
  | {
      kind: 'published';
      prerelease: boolean;
      date?: string;
      /** The ISO (one file) or its parts, in order. Empty if the release has neither. */
      iso: ReleaseAsset[];
      assets: ReleaseAsset[];
    };

export function desktopOsReleaseView(state: ReleaseState, isoPattern: RegExp): DesktopOsReleaseView {
  if (state.status === 'loading') return { kind: 'loading' };
  if (state.status === 'error') return { kind: 'error' };
  if (state.status === 'missing') return { kind: 'missing' };
  const { release } = state;
  const matches = release.assets.filter((a) => isoPattern.test(a.name));
  const whole = matches.filter((a) => !/\.part\d+$/.test(a.name));
  const parts = matches.filter((a) => /\.part\d+$/.test(a.name)).sort((a, b) => a.name.localeCompare(b.name));
  return {
    kind: 'published',
    prerelease: release.prerelease === true,
    date: release.published_at ? release.published_at.slice(0, 10) : undefined,
    iso: whole.length > 0 ? whole.slice(0, 1) : parts,
    assets: release.assets,
  };
}

const PLACEHOLDER = 'BOOT_TEST_RESULT';

/**
 * The CI boot test line of the release notes, as plain text: the first non-empty quoted line after
 * "CI boot test result for this build:" (docs/releases/experience-desktop-os-1.0.md in Experience-Ui-Apps,
 * whose BOOT_TEST_RESULT line the release workflow fills in). Null when the notes have none or still hold the unfilled placeholder,
 * so the page never shows a result the workflow did not write. [heading] and [placeholder] select another
 * result line of the same shape (Altura OS also has "CI install test result for this build:" / INSTALL_TEST_RESULT).
 */
export function bootTestLine(body?: string, heading: RegExp = /boot test result for this build/i, placeholder: string = PLACEHOLDER): string | null {
  if (!body) return null;
  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  const start = lines.findIndex((l) => heading.test(l));
  if (start < 0) return null;
  for (const raw of lines.slice(start + 1, start + 8)) {
    const quoted = /^\s*>/.test(raw);
    const text = raw
      .replace(/^\s*>\s?/, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\*\*|__|`/g, '')
      .trim();
    if (!text) continue;
    if (!quoted || text.startsWith('- ')) return null;   // the next bullet: no result line was written
    if (text.includes(placeholder)) return null;
    return text.length > 400 ? `${text.slice(0, 399)}…` : text;
  }
  return null;
}
