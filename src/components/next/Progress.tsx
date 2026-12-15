/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import {
  type DevStatus,
  type StatusSource,
  type StepStatus,
  STATUS_LABEL,
  formatUpdated,
  progressOf,
} from '../maintenance/devStatus';

const SOURCE_LABEL: Record<StatusSource, string> = {
  live: 'Live from GitHub',
  site: 'From this site',
  bundled: 'Built-in copy',
};

export const StatusMark: React.FC<{ status: StepStatus }> = ({ status }) => (
  <span className={`nx-mark nx-mark-${status}`} aria-hidden="true">
    {status === 'done' && <Check size={13} strokeWidth={3} />}
    {status === 'failed' && <AlertTriangle size={12} strokeWidth={2.6} />}
  </span>
);

export const StatusChip: React.FC<{ status: StepStatus; label?: string }> = ({ status, label }) => (
  <span className={`nx-chip nx-chip-${status}`}>
    <StatusMark status={status} />
    {label ?? STATUS_LABEL[status]}
  </span>
);

const pad = (n: number) => String(n).padStart(2, '0');

export const ProgressSection: React.FC<{ status: DevStatus; source: StatusSource }> = ({ status, source }) => {
  const percent = progressOf(status.steps);
  const done = status.steps.filter((s) => s.status === 'done').length;
  const active = status.steps.filter((s) => s.status === 'active').length;
  const updated = formatUpdated(status.updated);

  return (
    <section id="progress" className="nx-section nx-progress" aria-labelledby="nx-progress-title">
      <div className="nx-wrap">
        <header className="nx-section-head">
          <p className="nx-kicker">
            <span className="nx-kicker-num">01</span> Build log
          </p>
          <h2 id="nx-progress-title" className="nx-h2">
            {status.title || 'The next version is on its way'}
          </h2>
          {status.message && <p className="nx-lede">{status.message}</p>}
        </header>

        <div className="nx-progress-grid">
          <div className="nx-meter-card">
            <div className="nx-meter-top">
              <span className="nx-live">
                <span className="nx-live-dot" aria-hidden="true" />
                {SOURCE_LABEL[source]}
              </span>
              <span className="nx-meter-refresh">Refreshes every minute</span>
            </div>

            <p className="nx-percent" aria-hidden="true">
              {percent}
              <span>%</span>
            </p>
            <p className="nx-meter-sub">
              <strong>{done}</strong> of {status.steps.length} steps done
              {active > 0 && (
                <>
                  {' · '}
                  <strong>{active}</strong> in progress
                </>
              )}
            </p>

            <div
              className="nx-segments"
              role="progressbar"
              aria-label="Development progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-valuetext={`${percent}% — ${done} of ${status.steps.length} steps done`}
            >
              {status.steps.map((s) => (
                <span key={s.id} className={`nx-seg nx-seg-${s.status}`} title={`${s.label}: ${STATUS_LABEL[s.status]}`} />
              ))}
            </div>

            <dl className="nx-legend">
              {(['done', 'active', 'pending', 'failed'] as StepStatus[]).map((k) => {
                const n = status.steps.filter((s) => s.status === k).length;
                if (k === 'failed' && n === 0) return null;
                return (
                  <div key={k} className="nx-legend-item">
                    <dt>
                      <span className={`nx-legend-swatch nx-seg-${k}`} aria-hidden="true" />
                      {STATUS_LABEL[k]}
                    </dt>
                    <dd>{n}</dd>
                  </div>
                );
              })}
            </dl>

            {updated && (
              <p className="nx-meter-foot">
                Last update <time dateTime={status.updated}>{updated}</time>
              </p>
            )}
          </div>

          <ol className="nx-steps">
            {status.steps.map((s, i) => (
              <li key={s.id} className={`nx-step nx-step-${s.status}`}>
                <span className="nx-step-num" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <span className="nx-step-text">
                  <span className="nx-step-label">{s.label}</span>
                  {s.detail && <span className="nx-step-detail">{s.detail}</span>}
                </span>
                <StatusChip status={s.status} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
