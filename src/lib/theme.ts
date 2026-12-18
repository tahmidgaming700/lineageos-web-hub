export type ThemeMode = 'light' | 'dark' | 'system';

/** M3 surface colours (keep in sync with --md-sys-color-surface in src/index.css). */
export const THEME_SURFACE = { light: '#f4fbf8', dark: '#090f0e' } as const;

export function applyTheme(theme: ThemeMode) {
  const root = document.documentElement;
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  // Browser / status bar colour = the M3 surface role (src/index.css, --md-sys-color-surface).
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? THEME_SURFACE.dark : THEME_SURFACE.light);
  }
}

export function initThemeWatcher(onThemeChange: () => void) {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const listener = () => {
    onThemeChange();
  };
  mediaQuery.addEventListener('change', listener);
  return () => mediaQuery.removeEventListener('change', listener);
}
