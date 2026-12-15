/**
 * Support / donation options for DroidROM Web Hub.
 *
 * The list is intentionally EMPTY: no donation account has been set up yet, and the site must
 * never show a link or number that does not belong to the owner. To add one, append a single
 * line to SUPPORT_OPTIONS, for example:
 *
 *   { kind: 'kofi', label: 'Ko-fi', url: 'https://ko-fi.com/<your-handle>' },
 *   { kind: 'github-sponsors', label: 'GitHub Sponsors', url: 'https://github.com/sponsors/<your-handle>' },
 *   { kind: 'bkash', label: 'bKash (personal)', number: '01XXXXXXXXX' },
 *
 * The Support page and the footer pick it up automatically; nothing else needs to change.
 */

export type SupportKind =
  | 'github-sponsors'
  | 'kofi'
  | 'buymeacoffee'
  | 'bkash'
  | 'nagad'
  | 'paypal'
  | 'other';

interface SupportOptionBase {
  kind: SupportKind;
  /** Text shown on the button, e.g. "Ko-fi". */
  label: string;
  /** Optional one-line note, e.g. "Send Money, personal account". */
  note?: string;
}

/** A donation page reached by a link (Ko-fi, GitHub Sponsors, PayPal.me, ...). */
export interface SupportLinkOption extends SupportOptionBase {
  url: string;
  number?: never;
}

/** A mobile wallet that takes a number instead of a link (bKash, Nagad). */
export interface SupportNumberOption extends SupportOptionBase {
  number: string;
  url?: never;
}

export type SupportOption = SupportLinkOption | SupportNumberOption;

/** Real donation options only. Empty until the owner adds one (see the comment above). */
export const SUPPORT_OPTIONS: SupportOption[] = [];

export const SUPPORT_KIND_LABEL: Record<SupportKind, string> = {
  'github-sponsors': 'GitHub Sponsors',
  kofi: 'Ko-fi',
  buymeacoffee: 'Buy Me a Coffee',
  bkash: 'bKash',
  nagad: 'Nagad',
  paypal: 'PayPal',
  other: 'Donate',
};

export const PROJECT_REPO_URL = 'https://github.com/tahmidgaming700/Experience-Ui-Apps';
export const WEBSITE_REPO_URL = 'https://github.com/tahmidgaming700/lineageos-web-hub';

/** Ways to help that are always valid, even with no donation account. */
export const SUPPORT_ACTIONS = [
  {
    id: 'star',
    label: 'Star the project on GitHub',
    description: 'Stars help other Android enthusiasts find Experience UI and DroidROM Web Hub.',
    url: PROJECT_REPO_URL,
  },
  {
    id: 'issues',
    label: 'Report a problem or suggest a build',
    description: 'Open an issue with your device model, build name and what happened.',
    url: `${PROJECT_REPO_URL}/issues`,
  },
] as const;

/** Only options with a usable https link or a non-empty number are shown. */
export const isUsableSupportOption = (option: SupportOption): boolean => {
  if (typeof option.url === 'string') {
    try {
      return new URL(option.url).protocol === 'https:';
    } catch {
      return false;
    }
  }
  return typeof option.number === 'string' && option.number.trim().length > 0;
};

export const usableSupportOptions = (options: SupportOption[] = SUPPORT_OPTIONS): SupportOption[] =>
  options.filter(isUsableSupportOption);
