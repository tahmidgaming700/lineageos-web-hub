/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import bundledStatus from '../../../public/dev-status.json';

/**
 * Development-mode gate. While `maintenance` is true in dev-status.json the whole site
 * is replaced by a progress page. The status file is read live from the repository, so
 * progress moves without waiting for a new deploy; the copy bundled at build time is the
 * first paint and the fallback. Append ?preview=1 to the URL to see the real site.
 */

type StepStatus = 'done' | 'active' | 'pending' | 'failed';

interface DevStep {
  id: string;
  label: string;
  detail?: string;
  status: StepStatus;
}

interface DevStatus {
  maintenance: boolean;
  title: string;
  message: string;
  updated?: string;
  steps: DevStep[];
}

const LIVE_URL = 'https://raw.githubusercontent.com/tahmidgaming700/lineageos-web-hub/main/public/dev-status.json';
const SITE_URL = `${import.meta.env.BASE_URL}dev-status.json`;
const POLL_MS = 60_000;

const isStatus = (v: unknown): v is DevStatus =>
  !!v && typeof v === 'object' && typeof (v as DevStatus).maintenance === 'boolean' && Array.isArray((v as DevStatus).steps);

async function fetchStatus(): Promise<DevStatus | null> {
  for (const url of [LIVE_URL, SITE_URL]) {
    try {
      const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) continue;
      const json: unknown = await res.json();
      if (isStatus(json)) return json;
    } catch {
      /* try the next source */
    }
  }
  return null;
}

/** Finished steps count fully; the step in progress counts as half. */
export const progressOf = (steps: DevStep[]): number => {
  if (steps.length === 0) return 0;
  const score = steps.reduce((n, s) => n + (s.status === 'done' ? 1 : s.status === 'active' ? 0.5 : 0), 0);
  return Math.round((score / steps.length) * 100);
};

const formatUpdated = (iso?: string): string | null => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
};

const STATUS_LABEL: Record<StepStatus, string> = {
  done: 'Done',
  active: 'In progress',
  pending: 'Waiting',
  failed: 'Needs attention',
};

const StepIcon: React.FC<{ status: StepStatus }> = ({ status }) => {
  if (status === 'done')
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true" className="dev-ico dev-ico-done">
        <circle cx="10" cy="10" r="10" />
        <path d="M5.8 10.4l2.7 2.7 5.7-6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (status === 'failed')
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true" className="dev-ico dev-ico-failed">
        <circle cx="10" cy="10" r="10" />
        <path d="M10 5.5v5.5M10 14.2v.3" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  if (status === 'active') return <span aria-hidden="true" className="dev-ico dev-spinner" />;
  return <span aria-hidden="true" className="dev-ico dev-ico-pending" />;
};

const DevelopmentPage: React.FC<{ status: DevStatus }> = ({ status }) => {
  const percent = progressOf(status.steps);
  const done = status.steps.filter((s) => s.status === 'done').length;
  const updated = formatUpdated(status.updated);

  return (
    <div className="dev-root">
      <style>{CSS}</style>
      <div className="dev-blob dev-blob-a" aria-hidden="true" />
      <div className="dev-blob dev-blob-b" aria-hidden="true" />

      <main className="dev-card">
        <div className="dev-brand">
          <img
            src={`${import.meta.env.BASE_URL}icon.svg`}
            alt=""
            width={44}
            height={44}
            className="dev-brand-logo"
          />
          <div className="dev-brand-text">
            <span className="dev-brand-name">DroidROM Hub</span>
            <span className="dev-brand-sub">Lineage · dotOS · Pixel UI · Experience UI</span>
          </div>
        </div>

        <div className="dev-badge">
          <span className="dev-dot" aria-hidden="true" />
          Under development
        </div>

        <h1 className="dev-title">{status.title}</h1>
        <p className="dev-message">{status.message}</p>

        <div className="dev-progress-head">
          <span className="dev-percent">
            {percent}
            <span className="dev-percent-sign">%</span>
          </span>
          <span className="dev-count">
            {done} of {status.steps.length} steps finished
          </span>
        </div>
        <div
          className="dev-bar"
          role="progressbar"
          aria-label="Rebuild progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="dev-bar-fill" style={{ width: `${Math.max(percent, 2)}%` }} />
        </div>

        <ol className="dev-steps">
          {status.steps.map((step) => (
            <li key={step.id} className={`dev-step dev-step-${step.status}`}>
              <StepIcon status={step.status} />
              <span className="dev-step-text">
                <span className="dev-step-label">{step.label}</span>
                {step.detail && <span className="dev-step-detail">{step.detail}</span>}
              </span>
              <span className="dev-step-state">{STATUS_LABEL[step.status]}</span>
            </li>
          ))}
        </ol>

        <p className="dev-foot">
          {updated ? `Last update: ${updated}. ` : ''}This page refreshes itself every minute.
        </p>
      </main>
    </div>
  );
};

export const MaintenanceGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<DevStatus>(bundledStatus as DevStatus);
  const preview = useMemo(() => new URLSearchParams(window.location.search).has('preview'), []);

  useEffect(() => {
    if (preview) return;
    let cancelled = false;
    const load = () => fetchStatus().then((s) => !cancelled && s && setStatus(s));
    load();
    const timer = window.setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [preview]);

  useEffect(() => {
    if (status.maintenance && !preview) document.title = 'Under development — DroidROM Web Hub';
  }, [status.maintenance, preview]);

  if (preview || !status.maintenance) return <>{children}</>;
  return <DevelopmentPage status={status} />;
};

const CSS = `
.dev-root{--dev-bg:#060708;--dev-card:rgba(20,22,26,.72);--dev-line:rgba(255,255,255,.10);--dev-text:#f3f4f6;--dev-muted:#9aa1ad;--dev-track:rgba(255,255,255,.08);--dev-row:rgba(255,255,255,.04);
  position:relative;min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:32px 16px;overflow:hidden;background:var(--dev-bg);color:var(--dev-text);font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
@media (prefers-color-scheme: light){.dev-root{--dev-bg:#f5f4fb;--dev-card:rgba(255,255,255,.78);--dev-line:rgba(15,16,20,.10);--dev-text:#0f1014;--dev-muted:#5d6470;--dev-track:rgba(15,16,20,.08);--dev-row:rgba(15,16,20,.035)}}
.dev-blob{position:absolute;border-radius:50%;filter:blur(90px);opacity:.55;pointer-events:none}
.dev-blob-a{width:520px;height:520px;left:-140px;top:-160px;background:#7c3aed;animation:dev-float 16s ease-in-out infinite}
.dev-blob-b{width:460px;height:460px;right:-120px;bottom:-160px;background:#ec4899;animation:dev-float 19s ease-in-out infinite reverse}
.dev-card{position:relative;width:100%;max-width:640px;padding:32px;border-radius:32px;background:var(--dev-card);border:1px solid var(--dev-line);backdrop-filter:blur(28px) saturate(140%);-webkit-backdrop-filter:blur(28px) saturate(140%);box-shadow:0 30px 80px -30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12)}
.dev-brand{display:flex;align-items:center;gap:12px;margin-bottom:22px}
.dev-brand-logo{width:44px;height:44px;border-radius:12px;flex:none;box-shadow:0 8px 20px -8px rgba(0,104,116,.6)}
.dev-brand-text{display:flex;flex-direction:column;min-width:0}
.dev-brand-name{font-size:18px;font-weight:800;letter-spacing:-.01em;line-height:1.2}
.dev-brand-sub{font-size:11px;color:var(--dev-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dev-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.02em;color:#f0abfc;background:rgba(236,72,153,.12);border:1px solid rgba(236,72,153,.28)}
@media (prefers-color-scheme: light){.dev-badge{color:#a21caf}}
.dev-dot{width:8px;height:8px;border-radius:50%;background:#ec4899;animation:dev-pulse 1.6s ease-in-out infinite}
.dev-title{margin:18px 0 0;font-size:clamp(26px,5.4vw,36px);line-height:1.12;font-weight:800;letter-spacing:-.02em;text-wrap:balance}
.dev-message{margin:12px 0 0;font-size:15px;line-height:1.6;color:var(--dev-muted)}
.dev-progress-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-top:28px}
.dev-percent{font-size:44px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;line-height:1}
.dev-percent-sign{font-size:22px;margin-left:2px;color:var(--dev-muted)}
.dev-count{font-size:13px;font-weight:600;color:var(--dev-muted);font-variant-numeric:tabular-nums}
.dev-bar{margin-top:12px;height:14px;border-radius:999px;background:var(--dev-track);overflow:hidden}
.dev-bar-fill{position:relative;height:100%;border-radius:999px;background:linear-gradient(90deg,#6366f1,#a855f7 55%,#ec4899);transition:width .9s cubic-bezier(.2,.8,.2,1);overflow:hidden}
.dev-bar-fill::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.45) 50%,transparent 70%);transform:translateX(-100%);animation:dev-sheen 2.2s linear infinite}
.dev-steps{list-style:none;margin:24px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.dev-step{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:var(--dev-row);font-size:14px}
.dev-step-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.dev-step-label{font-weight:600;line-height:1.35}
.dev-step-detail{font-size:12px;color:var(--dev-muted);line-height:1.4}
.dev-step-state{flex-shrink:0;font-size:11px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:var(--dev-muted)}
.dev-step-pending .dev-step-label{color:var(--dev-muted);font-weight:500}
.dev-step-active{outline:1px solid rgba(168,85,247,.45);background:rgba(168,85,247,.10)}
.dev-step-active .dev-step-state{color:#c084fc}
.dev-step-done .dev-step-state{color:#34d399}
.dev-step-failed .dev-step-state{color:#fb7185}
.dev-ico{flex-shrink:0;width:20px;height:20px;display:block}
.dev-ico-done{fill:#10b981}
.dev-ico-failed{fill:#f43f5e}
.dev-ico-pending{border-radius:50%;border:2px solid var(--dev-line)}
.dev-spinner{border-radius:50%;border:2.5px solid rgba(168,85,247,.25);border-top-color:#a855f7;animation:dev-spin .9s linear infinite}
.dev-foot{margin:22px 0 0;font-size:12px;color:var(--dev-muted)}
@media (max-width:480px){.dev-card{padding:22px;border-radius:26px}.dev-step-state{display:none}.dev-percent{font-size:38px}}
@keyframes dev-spin{to{transform:rotate(360deg)}}
@keyframes dev-sheen{to{transform:translateX(100%)}}
@keyframes dev-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.8)}}
@keyframes dev-float{0%,100%{transform:translate(0,0)}50%{transform:translate(40px,30px)}}
@media (prefers-reduced-motion: reduce){.dev-blob,.dev-dot,.dev-bar-fill::after{animation:none}.dev-spinner{animation-duration:2.4s}.dev-bar-fill{transition:none}}
`;
