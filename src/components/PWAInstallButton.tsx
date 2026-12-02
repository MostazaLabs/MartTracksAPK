import { Download, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          variant === 'header'
            ? 'inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E5482B] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5482B] whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#E5482B] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 cursor-pointer'
        }
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'header'
              ? 'inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#181C24] px-3.5 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-white/30 whitespace-nowrap shrink-0 cursor-pointer'
              : 'inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#181C24] px-4 py-2.5 text-sm font-semibold text-[#F3F4F6] hover:border-white/30 cursor-pointer'
          }
        >
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Instalar en iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
          >
            <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl border border-white/12 bg-[#12151B] p-6 pb-8 sm:pb-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 id="ios-install-title" className="font-display text-lg font-semibold text-[#F3F4F6]">
                  Instalar en iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar instrucciones"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#9CA3AF] hover:bg-white/5 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-[#D1D5DB] list-decimal list-inside">
                <li>
                  Pulsa el botón <span className="font-semibold text-white">Compartir</span> en la
                  barra inferior de Safari.
                </li>
                <li>
                  Desliza hacia abajo y elige{' '}
                  <span className="font-semibold text-white">Añadir a pantalla de inicio</span>.
                </li>
                <li>
                  Confirma con <span className="font-semibold text-white">Añadir</span> para abrir
                  MartTracks como app independiente.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#E5482B] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
