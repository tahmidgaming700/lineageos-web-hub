import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePWAInstall } from './usePWAInstall';
import { Download, Smartphone, X } from 'lucide-react';
import { useModalDialog } from '../../lib/useModalDialog';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const guideRef = useRef<HTMLDivElement>(null);
  const gotItRef = useRef<HTMLButtonElement>(null);
  useModalDialog(showIOSGuide, guideRef, () => setShowIOSGuide(false), gotItRef);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="m3-btn-tonal m3-btn-sm max-sm:w-10 max-sm:px-0 ml-1"
        title="Install DroidROM Hub to home screen"
        aria-label="Install App"
      >
        <Download />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="m3-btn-tonal m3-btn-sm max-sm:w-10 max-sm:px-0 ml-1"
          title="Install on iPhone / iPad"
          aria-label="Install"
        >
          <Smartphone />
          <span className="hidden sm:inline">Install</span>
        </button>

        {/* Portalled to <body> so the sticky top app bar's stacking context never traps this overlay. */}
        {showIOSGuide && createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="m3-scrim fixed inset-0 z-50 flex items-center justify-center p-4 motion-safe:animate-m3-fade-in"
          >
            <div ref={guideRef} className="m3-dialog w-full max-w-sm motion-safe:animate-m3-scale-in">
              <div className="flex items-start justify-between gap-2">
                <h3 id="ios-install-title" className="m3-dialog-headline">Install on iPhone / iPad</h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="m3-icon-btn -mr-2 -mt-2"
                  aria-label="Close"
                >
                  <X />
                </button>
              </div>
              <p className="m3-dialog-body">
                1. Tap the <strong>Share</strong> button in the Safari bottom bar.<br /><br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.<br /><br />
                3. Tap <strong>Add</strong> in the top right corner.
              </p>
              <div className="m3-dialog-actions">
                <button ref={gotItRef} onClick={() => setShowIOSGuide(false)} className="m3-btn-filled">
                  Got It
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
      </>
    );
  }

  return null;
};
