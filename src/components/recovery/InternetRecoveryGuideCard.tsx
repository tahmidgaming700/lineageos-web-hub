/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, FileJson } from 'lucide-react';
import { IS_NATIVE_BUILD } from '../../lib/platform';
import { recoveryGuideHref } from '../../lib/recoveryGuide';

/**
 * "Recovery guide" card on the Recoveries page: a plain link to the Internet Recovery guide
 * (public/recovery/, static HTML generated from guide.json). It is not a section of this app, so it
 * is a normal <a href>, not an in-app navigation.
 */
export const InternetRecoveryGuideCard: React.FC = () => {
  const href = recoveryGuideHref(import.meta.env.BASE_URL, IS_NATIVE_BUILD);
  return (
    <section
      id="internet-recovery-guide"
      aria-labelledby="internet-recovery-guide-heading"
      className="m3-pane p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 min-w-0"
    >
      <span className="m3-icon-well m3-icon-well-tertiary w-14 h-14 rounded-shape-lg shrink-0" aria-hidden="true">
        <BookOpen className="w-7 h-7" />
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <h2 id="internet-recovery-guide-heading" className="type-title-lg-emph text-on-surface">
          Recovery guide: Internet Recovery
        </h2>
        <ul className="flex flex-wrap gap-2" aria-label="About this recovery">
          <li className="m3-tag">Huawei Y9 2019 (JKM-LX2)</li>
          <li className="m3-tag m3-tag-warning">Unofficial</li>
          <li className="m3-tag m3-tag-error">Not tested on a phone</li>
        </ul>
        <p className="type-body-md text-on-surface-variant max-w-3xl">
          How to flash Internet Recovery to erecovery_ramdisk and go back to stock, open it, connect with Wi-Fi or USB,
          reinstall a checked system, make backups, and use the disk tools, diagnostics, browser and videos. Plain pages
          without JavaScript, so they also open in the recovery&apos;s own browser.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <a href={href} className="m3-btn-filled">
          <BookOpen aria-hidden="true" />
          <span>Open the guide</span>
        </a>
        <a href={`${href}guide.json`} className="m3-btn-outlined m3-btn-xs" aria-label="The guide as data: guide.json">
          <FileJson aria-hidden="true" />
          <span>guide.json</span>
        </a>
      </div>
    </section>
  );
};

export default InternetRecoveryGuideCard;
