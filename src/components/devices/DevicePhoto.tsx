/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getDevicePhoto, DEVICE_PHOTO_CREDIT } from '../../lib/deviceImages';

interface DevicePhotoProps {
  codename: string;
  /** Human-readable device name, used in the alt text. */
  name?: string;
  /** Sizing / rounding / border classes for the outer box. */
  className?: string;
  /** Intrinsic size hints for the <img>; the box size comes from className. */
  width?: number;
  height?: number;
  /** Set for above-the-fold pictures; everything else lazy-loads. */
  eager?: boolean;
  /** Draw the neutral backdrop behind the transparent render (default true). */
  backdrop?: boolean;
}

/**
 * The real LineageOS Wiki render of one exact device, shown whole
 * (object-contain) on a neutral backdrop. When the wiki has no render, or it
 * fails to load, a plainly generic outline is shown instead — never a photo
 * of some other phone.
 */
export const DevicePhoto: React.FC<DevicePhotoProps> = ({
  codename,
  name,
  className = '',
  width = 240,
  height = 480,
  eager = false,
  backdrop = true,
}) => {
  const src = getDevicePhoto(codename);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const label = name || codename;
  const showFallback = !src || failedSrc === src;

  // Glass backdrop: the theme's translucent inset fill plus a soft top highlight (no blur;
  // the picture always sits inside a blurred glass panel or the dark showcase).
  const box = `relative flex items-center justify-center overflow-hidden ${
    backdrop ? 'bg-(--glass-fill-inset) shadow-[inset_0_1px_0_0_var(--glass-specular-soft)]' : ''
  } ${className}`;

  if (showFallback) {
    return (
      <div className={box}>
        <svg
          role="img"
          aria-label={`No picture available for ${label}`}
          viewBox="0 0 48 80"
          className="h-[78%] max-h-full w-auto text-slate-400 dark:text-slate-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <title>{`No picture available for ${label}`}</title>
          <rect x="4" y="3" width="40" height="74" rx="7" />
          <line x1="19" y1="9" x2="29" y2="9" strokeLinecap="round" />
          <line x1="16" y1="31" x2="32" y2="49" strokeLinecap="round" />
          <line x1="32" y1="31" x2="16" y2="49" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div className={box}>
      <img
        src={src}
        alt={`${label}${name && name !== codename ? ` (${codename})` : ''} device render`}
        title={DEVICE_PHOTO_CREDIT.text}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className="h-full w-full object-contain p-[6%]"
      />
    </div>
  );
};

export default DevicePhoto;
