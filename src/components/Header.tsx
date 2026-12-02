import { SlidersHorizontal } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getPreferredAppLabel, type AppPreferences } from '../lib/openPlaylist';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  preferences: AppPreferences;
  onJumpToPreferences: () => void;
}

export function Header({ preferences, onJumpToPreferences }: HeaderProps) {
  const { isInstallable, isInstalled, isIOS } = usePWAInstall();
  const hasInstallButton = !isInstalled && (isInstallable || isIOS);
  const preferredLabel = getPreferredAppLabel(preferences.preferredApp, preferences.customAppLabel);

  return (
    <header className="border-b border-white/10 bg-[#0B0D10]">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 sm:px-6 py-3">
        <a
          href="#generador"
          className="font-display text-lg font-bold tracking-tight text-[#F3F4F6] whitespace-nowrap shrink-0"
        >
          MartTracks
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9CA3AF]">
          <a href="#generador" className="hover:text-[#F3F4F6] whitespace-nowrap shrink-0">
            Crear playlist
          </a>
          <a href="#resultados" className="hover:text-[#F3F4F6] whitespace-nowrap shrink-0">
            Lista
          </a>
          <a href="#preferida" className="hover:text-[#F3F4F6] whitespace-nowrap shrink-0">
            App preferida
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          {hasInstallButton ? (
            <PWAInstallButton variant="header" />
          ) : (
            <button
              type="button"
              onClick={onJumpToPreferences}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/12 bg-[#161921] px-3.5 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-white/25 whitespace-nowrap shrink-0 cursor-pointer max-w-[200px]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#E5482B] shrink-0" aria-hidden="true" />
              <span className="truncate">{preferredLabel}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
