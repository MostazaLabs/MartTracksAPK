import { ListMusic, Search, SlidersHorizontal } from 'lucide-react';

export type MobileTab = 'crear' | 'lista' | 'preferida';

interface MobileBottomNavProps {
  activeTab: MobileTab;
  trackCount: number;
  onSelectTab: (tab: MobileTab) => void;
}

export function MobileBottomNav({
  activeTab,
  trackCount,
  onSelectTab,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegación móvil"
      className="fixed bottom-0 left-0 right-0 z-30 md:hidden border-t border-white/10 bg-[#0B0D10]/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-3 h-14">
        <button
          type="button"
          onClick={() => onSelectTab('crear')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer transition-colors ${
            activeTab === 'crear' ? 'text-[#E5482B]' : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
          }`}
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] font-medium whitespace-nowrap">Crear</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('lista')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer transition-colors ${
            activeTab === 'lista' ? 'text-[#E5482B]' : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
          }`}
        >
          <ListMusic className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] font-medium whitespace-nowrap tabular-nums">
            {trackCount > 0 ? `Lista (${trackCount})` : 'Lista'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('preferida')}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer transition-colors ${
            activeTab === 'preferida' ? 'text-[#E5482B]' : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          <span className="text-[11px] font-medium whitespace-nowrap">App preferida</span>
        </button>
      </div>
    </nav>
  );
}
