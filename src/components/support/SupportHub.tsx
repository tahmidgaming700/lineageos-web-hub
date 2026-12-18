import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Github, Heart, MessageSquareWarning, Star } from 'lucide-react';
import {
  SUPPORT_ACTIONS,
  SUPPORT_KIND_LABEL,
  SupportOption,
  usableSupportOptions,
} from '../../data/support';

/* Focus: the global teal :focus-visible outline (src/index.css) sits outside the glass rim, so no ring utilities here
   (a box-shadow ring would replace the glass edge/depth stack). */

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
    <div className="glass-inset flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{option.label || SUPPORT_KIND_LABEL[option.kind]}</div>
        <div className="font-mono text-xs text-slate-700 dark:text-slate-300 break-all">{option.number}</div>
        {option.note && <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] mt-0.5">{option.note}</div>}
      </div>
      <button
        type="button"
        onClick={copy}
        className="glass-btn shrink-0 gap-1.5 px-3 py-1.5 text-xs"
        aria-label={`Copy ${option.label} number`}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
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
    className="glass-inset glass-interactive flex items-center justify-between gap-3 p-4 hover:border-rose-500/40"
  >
    <div className="min-w-0">
      <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{option.label || SUPPORT_KIND_LABEL[option.kind]}</div>
      {option.note && <div className="text-[11px] text-slate-600 dark:text-[#a1a8b3] mt-0.5">{option.note}</div>}
    </div>
    <ExternalLink className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400" />
  </a>
);

/** Compact card for the dashboard or other pages. */
export const SupportCard: React.FC<{ onOpen: () => void }> = ({ onOpen }) => (
  <section className="glass p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-[0.875rem] bg-rose-500/12 border border-rose-600/20 dark:bg-rose-400/12 dark:border-rose-300/20 shadow-[inset_0_1px_0_0_var(--glass-specular-soft)] text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
        <Heart className="w-5 h-5" />
      </div>
      <div>
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Support DroidROM Web Hub</h2>
        <p className="text-xs text-slate-600 dark:text-[#a1a8b3]">Star the project, report issues, or donate when options are available.</p>
      </div>
    </div>
    <button
      type="button"
      onClick={onOpen}
      className="glass-btn-primary self-start sm:self-auto px-4 py-2 text-xs font-bold"
    >
      <Heart className="w-3.5 h-3.5" /> Support
    </button>
  </section>
);

export const SupportHub: React.FC = () => {
  const options = usableSupportOptions();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-2">
        <div className="glass-chip gap-2 px-3 py-1 bg-rose-500/12 border-rose-600/25 text-rose-800 dark:bg-rose-400/12 dark:border-rose-300/25 dark:text-rose-200">
          <Heart className="w-3.5 h-3.5" /> Support
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Support DroidROM Web Hub</h1>
        <p className="text-sm text-slate-600 dark:text-[#a1a8b3] leading-relaxed">
          DroidROM Web Hub and Experience UI are free, independent community projects built in spare time. If they helped you, here is how you
          can help back.
        </p>
      </header>

      <section aria-labelledby="donate-heading" className="glass p-5 sm:p-6 space-y-4">
        <h2 id="donate-heading" className="text-sm font-bold text-slate-900 dark:text-slate-100">Donate</h2>
        {options.length === 0 ? (
          <p className="glass-inset border-dashed border-glass-strong p-4 text-xs text-slate-600 dark:text-[#a1a8b3]">
            Donation options coming soon.
          </p>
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

      <section aria-labelledby="help-heading" className="glass p-5 sm:p-6 space-y-4">
        <h2 id="help-heading" className="text-sm font-bold text-slate-900 dark:text-slate-100">Other ways to help</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {SUPPORT_ACTIONS.map((action) => (
            <a
              key={action.id}
              href={action.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-inset glass-interactive flex items-start gap-3 p-4 hover:border-teal-500/45"
            >
              <div className="w-9 h-9 rounded-xl bg-white/75 dark:bg-white/[0.07] border border-glass shadow-[inset_0_1px_0_0_var(--glass-specular)] flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-200">
                {action.id === 'star' ? <Star className="w-4 h-4" /> : <MessageSquareWarning className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                  {action.label} <ExternalLink className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                </div>
                <div className="text-xs text-slate-600 dark:text-[#a1a8b3]">{action.description}</div>
              </div>
            </a>
          ))}
        </div>
        <p className="text-[11px] text-slate-600 dark:text-[#a1a8b3] inline-flex items-center gap-1.5">
          <Github className="w-3.5 h-3.5" /> Source and releases: tahmidgaming700/Experience-Ui-Apps
        </p>
      </section>
    </div>
  );
};
