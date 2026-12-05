/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, ImageIcon, X } from 'lucide-react';
import { LOGO_CREDITS, OsLogo, OsId } from '../brand/OsLogo';
import { DEVICE_PHOTO_CREDIT } from '../../lib/deviceImages';

/**
 * "Artwork credits" link + dialog, opened from the footer.
 * Every statement here was checked against the source it names; nothing
 * claims a licence the source does not publish.
 */

const LOGO_ID_BY_FILE: Record<string, OsId> = {
  'lineageos.svg': 'lineageos',
  'dotos.svg': 'dotos',
  'pixelos.svg': 'pixelos',
  'experienceui.svg': 'experienceui',
  'android.svg': 'android',
};

const ANDROID_BRAND_URL = 'https://developer.android.com/distribute/marketing-tools/brand-guidelines';
const CC_BY_30_URL = 'https://creativecommons.org/licenses/by/3.0/';
const APACHE_20_URL = 'https://www.apache.org/licenses/LICENSE-2.0';

const shortUrl = (url: string) => url.replace(/^https?:\/\//, '');

const SourceLink: React.FC<{ href: string; children?: React.ReactNode }> = ({ href, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`text-teal-700 dark:text-teal-300 underline decoration-dotted underline-offset-2 hover:decoration-solid ${
      children ? '' : 'break-all'
    }`}
  >
    {children ?? shortUrl(href)}
  </a>
);

export const ArtworkCredits: React.FC = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const osLogos = LOGO_CREDITS.filter((c) => c.file !== 'android.svg');
  const android = LOGO_CREDITS.find((c) => c.file === 'android.svg');

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-1 hover:text-teal-600 cursor-pointer underline decoration-dotted underline-offset-2"
      >
        <ImageIcon className="w-3 h-3" aria-hidden="true" />
        Artwork credits
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="artwork-credits-title"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // Click on the backdrop (outside the panel) closes the dialog.
          if (e.target === e.currentTarget) setOpen(false);
        }}
        className="m-auto p-0 w-[calc(100%-2rem)] max-w-lg max-h-[85vh] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1B2122] text-slate-700 dark:text-slate-300 shadow-2xl backdrop:bg-black/50"
      >
        {open && (
          <div className="flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <h2 id="artwork-credits-title" className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Artwork credits
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close artwork credits"
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-4 py-4 space-y-5 text-[12px] leading-relaxed">
              <section>
                <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                  Project logos
                </h3>
                <p className="mb-3">
                  Logos are trademarks of their respective owners, used only to identify the projects. This site is
                  not affiliated with or endorsed by them.
                </p>
                <ul className="space-y-3">
                  {osLogos.map((c) => (
                    <li key={c.file} className="flex gap-3">
                      <OsLogo os={LOGO_ID_BY_FILE[c.file]} size={28} alt="" className="mt-0.5" />
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {c.os}
                          {c.file === 'pixelos.svg' && (
                            <span className="font-normal text-slate-500 dark:text-slate-400"> (also shown for Pixel UI)</span>
                          )}
                        </div>
                        <div>{c.licence}</div>
                        {c.file === 'dotos.svg' && (
                          <div>
                            Licence: <SourceLink href={APACHE_20_URL}>Apache License 2.0</SourceLink>
                          </div>
                        )}
                        <div>
                          Source: <SourceLink href={c.source.split(' ')[0]} />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              {android && (
                <section>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                    Android robot
                  </h3>
                  <div className="flex gap-3">
                    <OsLogo os="android" size={28} alt="" className="mt-0.5" />
                    <div className="min-w-0 space-y-1">
                      <p>
                        The Android robot is reproduced or modified from work created and shared by Google and used
                        according to terms described in the{' '}
                        <SourceLink href={CC_BY_30_URL}>Creative Commons 3.0 Attribution License</SourceLink>.
                      </p>
                      <p>Android is a trademark of Google LLC.</p>
                      <div>
                        Source: <SourceLink href={android.source} /> (
                        <SourceLink href={ANDROID_BRAND_URL}>Android brand guidelines</SourceLink>)
                      </div>
                    </div>
                  </div>
                </section>
              )}

              <section>
                <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                  Device renders
                </h3>
                <div className="space-y-1">
                  <p>
                    Phone and tablet renders are from the{' '}
                    <SourceLink href={DEVICE_PHOTO_CREDIT.url}>LineageOS Wiki</SourceLink>, © The LineageOS Project,
                    licensed under <SourceLink href={DEVICE_PHOTO_CREDIT.licenseUrl}>CC BY-SA 3.0</SourceLink> (as
                    stated in the LineageOS Wiki footer).
                  </p>
                  <p>
                    Copies bundled with this site were trimmed, resized and converted to WebP; these modified copies
                    are shared under the same CC BY-SA 3.0 licence. Other renders load unmodified from
                    wiki.lineageos.org.
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    Devices without a wiki render show a generic outline drawn for this site, not a photo of that
                    device.
                  </p>
                  <div>
                    Source files: <SourceLink href="https://github.com/LineageOS/lineage_wiki/tree/main/images/devices" />
                  </div>
                </div>
              </section>
            </div>

            <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Links open the original source in a new tab.</span>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
};
