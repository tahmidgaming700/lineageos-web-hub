import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { usePWAInstall } from './usePWAInstall';
import { Download, Smartphone, X } from 'lucide-react';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="glass-btn-primary gap-1.5 px-3 py-2 text-xs"
        title="Install DroidROM Hub to home screen"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="glass-btn gap-1.5 px-3 py-2 text-xs text-teal-800 dark:text-teal-200"
          title="Install on iPhone / iPad"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Install</span>
        </button>

        {/* Portalled to <body>: the glass header has backdrop-filter, which would otherwise
            become the containing block of this fixed overlay and trap it inside the bar. */}
        {showIOSGuide && createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 dark:bg-black/55 p-4">
            <div className="glass-strong w-full max-w-sm rounded-[1.75rem] p-6 text-slate-900 dark:text-slate-100 motion-safe:animate-[glass-pop_0.32s_cubic-bezier(0.34,1.4,0.64,1)]">
              <div className="flex items-center justify-between pb-3 border-b border-glass">
                <h3 className="text-base font-bold">Install on iPhone / iPad</h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="glass-btn p-1.5 text-slate-600 dark:text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                1. Tap the <strong>Share</strong> button in the Safari bottom bar.<br /><br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.<br /><br />
                3. Tap <strong>Add</strong> in the top right corner.
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="glass-btn-primary mt-6 w-full py-2.5 text-xs"
              >
                Got It
              </button>
            </div>
          </div>,
          document.body
        )}
      </>
    );
  }

  return null;
};
