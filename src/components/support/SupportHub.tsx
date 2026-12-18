import React, { useState } from 'react';
import { Check, Copy, ExternalLink, GitBranch, Heart, MessageSquareWarning, Star } from 'lucide-react';
import {
  SUPPORT_ACTIONS,
  SUPPORT_KIND_LABEL,
  SupportOption,
  usableSupportOptions,
} from '../../data/support';

/* Material 3 Expressive: sections are m3-pane, options are m3-tile rows with a state layer.
   Focus uses the global M3 focus ring (src/index.css), so no ring utilities here. */

const NumberOption: React.FC<{ option: SupportOption & { number: string } }> = ({ option }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(option.number);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* Clipboard blocked: the number is still visible to copy by hand. */
    }
  };
  return (
    <div className="m3-tile flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <div className="type-title-sm-emph text-on-surface">{option.label || SUPPORT_KIND_LABEL[option.kind]}</div>
        <div className="font-mono type-body-md text-on-surface break-all">{option.number}</div>
        {option.note && <div className="type-body-sm text-on-surface-variant mt-0.5">{option.note}</div>}
      </div>
      <button
        type="button"
        onClick={copy}
        className="m3-btn-tonal m3-btn-xs shrink-0"
        aria-label={`Copy ${option.label} number`}
      >
        {copied ? <Check /> : <Copy />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
};

const LinkOption: React.FC<{ option: SupportOption & { url: string } }> = ({ option }) => (
  <a
    href={option.url}
    target="_blank"
    rel="noopener noreferrer"
    className="m3-tile m3-state flex items-center justify-between gap-3 p-4"
  >
    <div className="min-w-0">
      <div className="type-title-sm-emph text-on-surface">{option.label || SUPPORT_KIND_LABEL[option.kind]}</div>
      {option.note && <div className="type-body-sm text-on-surface-variant mt-0.5">{option.note}</div>}
    </div>
    <ExternalLink className="w-5 h-5 shrink-0 text-on-surface-variant" />
  </a>
);

/** Compact card for the dashboard or other pages. */
export const SupportCard: React.FC<{ onOpen: () => void }> = ({ onOpen }) => (
  <section className="m3-pane p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="flex items-start sm:items-center gap-4">
      <div className="m3-icon-well w-12 h-12 rounded-shape-lg bg-rose-container text-on-rose-container">
        <Heart className="w-6 h-6" />
      </div>
      <div>
        <h2 className="type-title-md-emph text-on-surface">Support DroidROM Web Hub</h2>
        <p className="type-body-md text-on-surface-variant">Star the project, report issues, or donate when options are available.</p>
      </div>
    </div>
    <button
      type="button"
      onClick={onOpen}
      className="m3-btn-tonal bg-rose-container text-on-rose-container self-start sm:self-auto shrink-0"
    >
      <Heart /> Support
    </button>
  </section>
);

export const SupportHub: React.FC = () => {
  const options = usableSupportOptions();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header className="space-y-2">
        <h1 className="type-headline-md-emph sm:type-headline-lg-emph text-on-surface text-balance flex items-center gap-3">
          <span className="m3-icon-well w-12 h-12 rounded-shape-lg bg-rose-container text-on-rose-container shrink-0" aria-hidden="true">
            <Heart className="w-6 h-6" />
          </span>
          <span>Support DroidROM Web Hub</span>
        </h1>
        <p className="type-body-md sm:type-body-lg text-on-surface-variant">
          DroidROM Web Hub and Experience UI are free, independent community projects built in spare time. If they helped you, here is how you
          can help back.
        </p>
      </header>

      <section aria-labelledby="donate-heading" className="m3-pane p-4 sm:p-6 space-y-4">
        <h2 id="donate-heading" className="type-title-lg-emph text-on-surface">Donate</h2>
        {options.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-shape-lg border border-dashed border-outline-variant px-4 py-8 text-center">
            <div className="m3-shape-cookie w-16 h-16 bg-rose-container text-on-rose-container flex items-center justify-center" aria-hidden="true">
              <Heart className="w-7 h-7" />
            </div>
            <p className="type-body-md text-on-surface-variant">
              Donation options coming soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {options.map((option, i) =>
              typeof option.url === 'string' ? (
                <LinkOption key={`${option.kind}-${i}`} option={option as SupportOption & { url: string }} />
              ) : (
                <NumberOption key={`${option.kind}-${i}`} option={option as SupportOption & { number: string }} />
              ),
            )}
          </div>
        )}
      </section>

      <section aria-labelledby="help-heading" className="m3-pane p-4 sm:p-6 space-y-4">
        <h2 id="help-heading" className="type-title-lg-emph text-on-surface">Other ways to help</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {SUPPORT_ACTIONS.map((action) => (
            <a
              key={action.id}
              href={action.url}
              target="_blank"
              rel="noopener noreferrer"
              className="m3-tile m3-state flex items-start gap-4 p-4"
            >
              <div className={`m3-icon-well ${action.id === 'star' ? 'm3-icon-well-tertiary' : ''}`}>
                {action.id === 'star' ? <Star className="w-5 h-5" /> : <MessageSquareWarning className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <div className="type-title-sm-emph text-on-surface inline-flex items-center gap-1.5">
                  {action.label} <ExternalLink className="w-3.5 h-3.5 text-on-surface-variant" />
                </div>
                <div className="type-body-sm text-on-surface-variant mt-0.5">{action.description}</div>
              </div>
            </a>
          ))}
        </div>
        <p className="type-body-sm text-on-surface-variant inline-flex items-center gap-1.5">
          <GitBranch className="w-4 h-4" /> Source and releases: tahmidgaming700/Experience-Ui-Apps
        </p>
      </section>
    </div>
  );
};
