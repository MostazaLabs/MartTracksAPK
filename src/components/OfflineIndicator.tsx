import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 right-4 sm:right-auto sm:max-w-sm z-40 flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-[#1B160F] px-3.5 py-2.5 text-xs font-medium text-amber-200 shadow-lg"
    >
      <WifiOff className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
      <span>Sin conexión a internet. Necesitas red para buscar nuevos ArtTracks.</span>
    </div>
  );
}
