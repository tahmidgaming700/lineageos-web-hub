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
      className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-white/25 bg-amber-700/95 px-4 py-2 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_24px_-10px_rgba(180,83,9,0.7)] backdrop-blur-md"
    >
      <WifiOff className="w-4 h-4" />
      <span>Offline Mode — Cached data is being used.</span>
    </aside>
  );
};
