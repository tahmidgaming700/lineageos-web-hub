/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Smartphone } from 'lucide-react';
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
  /** Inset the render from the tile edges (default true); false lets it fill a small tile. */
  padded?: boolean;
}

/**
 * The real LineageOS Wiki render of one exact device, shown whole
 * (object-contain) on a neutral backdrop. When the wiki has no render, or it
 * fails to load, a neutral device glyph is shown instead — never a photo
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
  padded = true,
}) => {
  const src = getDevicePhoto(codename);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const label = name || codename;
  const showFallback = !src || failedSrc === src;

  // Backdrop: the M3 surface-container-high tone (one step above the card it sits on).
  // The dark device showcase passes backdrop={false} and draws its own background.
  const box = `relative flex items-center justify-center overflow-hidden ${
    backdrop ? 'bg-surface-container-high' : ''
  } ${className}`;

  if (showFallback) {
    // A neutral device glyph (not a crossed-out phone, which reads as a broken image).
    return (
      <div className={box}>
        <Smartphone
          role="img"
          aria-label={`No picture available for ${label}`}
          className="w-[42%] max-w-14 h-auto text-on-surface-variant"
          strokeWidth={1.25}
        />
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
        className={`h-full w-full object-contain ${padded ? 'p-[6%]' : 'p-1'}`}
      />
    </div>
  );
};

export default DevicePhoto;
