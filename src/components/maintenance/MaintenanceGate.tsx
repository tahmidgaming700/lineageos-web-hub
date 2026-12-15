/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import bundledStatus from '../../../public/dev-status.json';
import { THEME_COLOR, resolveTheme } from '../next/theme';
import { type DevStatus, type StatusSource, POLL_MS, fetchStatus, isOlderStatus, isStatus } from './devStatus';

/**
 * Development-mode gate. While `maintenance` is true in dev-status.json the whole site
 * is replaced by a preview of the redesigned DroidROM Web Hub (src/components/next/),
 * with the live development progress built in. The status file is read live from the
 * repository, so progress moves without waiting for a new deploy; the copy bundled at
 * build time is the first paint and the fallback, and a live copy older than it is
 * ignored so the page never steps backwards. Append ?preview=1 to the URL to see the
 * real (current) site.
 *
 * The preview (and its stylesheet) is a separate chunk, so the normal site does not
 * carry it once development mode is switched off.
 */

export { progressOf } from './devStatus';

const BUNDLED: DevStatus = isStatus(bundledStatus)
  ? (bundledStatus as DevStatus)
  : { maintenance: false, title: '', message: '', steps: [] };

const loadPreview = () => import('../next/NextPreview');
const NextPreview = lazy(() => loadPreview().then((m) => ({ default: m.NextPreview })));
// Start the download at once when this build ships in development mode.
if (BUNDLED.maintenance && typeof window !== 'undefined' && !new URLSearchParams(window.location.search).has('preview')) {
  void loadPreview();
}

const DEV_TITLE = 'DroidROM Web Hub — the next version, under development';

export const MaintenanceGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<DevStatus>(BUNDLED);
  const [source, setSource] = useState<StatusSource>('bundled');
  const preview = useMemo(() => new URLSearchParams(window.location.search).has('preview'), []);

  useEffect(() => {
    if (preview) return;
    let cancelled = false;
    const load = () =>
      fetchStatus().then((r) => {
        if (cancelled || !r || isOlderStatus(r.status, BUNDLED)) return;
        setStatus(r.status);
        setSource(r.source);
      });
    load();
    const timer = window.setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [preview]);

  const closed = status.maintenance && !preview;

  useEffect(() => {
    if (!closed) return;
    const original = document.title;
    document.title = DEV_TITLE;
    // Give the real site its title back when the gate opens (maintenance switched off live).
    return () => {
      if (document.title === DEV_TITLE) document.title = original;
    };
  }, [closed]);

  if (!closed) return <>{children}</>;
  return (
    <Suspense fallback={<div aria-busy="true" style={{ minHeight: '100vh', background: THEME_COLOR[resolveTheme()] }} />}>
      <NextPreview status={status} source={source} />
    </Suspense>
  );
};
