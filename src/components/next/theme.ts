/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';

/**
 * Light / dark for the next-version preview. A theme the visitor picked on the current
 * site (saved by src/lib/preferences.ts under PREFS_KEY) wins; otherwise the system setting.
 * Kept free of CSS so the gate can use it for its loading background.
 */

export type NxTheme = 'light' | 'dark';

/** Same key and shape as the current site's saved preferences (read only). */
export const PREFS_KEY = 'lineage_web_hub_user_prefs';

/** Browser bar colours, equal to --nx-bg in next.css. */
export const THEME_COLOR: Record<NxTheme, string> = { light: '#f6f4ef', dark: '#0d0c12' };

export const savedThemeChoice = (): 'light' | 'dark' | 'system' => {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    const theme = raw ? (JSON.parse(raw) as { theme?: unknown }).theme : undefined;
    return theme === 'light' || theme === 'dark' ? theme : 'system';
  } catch {
    return 'system';
  }
};

const systemTheme = (): NxTheme =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export const resolveTheme = (): NxTheme => {
  const choice = savedThemeChoice();
  return choice === 'system' ? systemTheme() : choice;
};

/** Resolved theme that follows system changes, and keeps the browser bar colour in step. */
export const useNxTheme = (): NxTheme => {
  const [theme, setTheme] = useState<NxTheme>(resolveTheme);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const onChange = () => setTheme(resolveTheme());
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const previous = meta.getAttribute('content');
    meta.setAttribute('content', THEME_COLOR[theme]);
    return () => {
      if (previous !== null) meta.setAttribute('content', previous);
    };
  }, [theme]);

  return theme;
};
