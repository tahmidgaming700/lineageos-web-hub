import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <aside
      aria-label="Network status banner"
      className="m3-snackbar fixed z-50 left-4 right-24 sm:right-auto sm:max-w-sm bottom-[calc(64px+16px+env(safe-area-inset-bottom))] lg:bottom-6 motion-safe:animate-m3-pop"
    >
      <WifiOff className="w-5 h-5 shrink-0 text-inverse-primary" aria-hidden="true" />
      <span>Offline Mode — Cached data is being used.</span>
    </aside>
  );
};
