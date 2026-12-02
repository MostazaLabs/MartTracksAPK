import { Check, Smartphone } from 'lucide-react';
import {
  type AppPreferences,
  type PreferredAppId,
} from '../lib/openPlaylist';
import { PWAInstallButton } from './PWAInstallButton';

interface PreferredAppSectionProps {
  preferences: AppPreferences;
  onUpdatePreferences: (next: AppPreferences) => void;
}

const APP_OPTIONS: Array<{ id: PreferredAppId; label: string; hint: string }> = [
  {
    id: 'ask',
    label: 'Preguntar siempre',
    hint: 'Muestra el selector cada vez que crees una playlist',
  },
  {
    id: 'ytmusic',
    label: 'App YouTube Music',
    hint: 'Abre los ArtTracks directamente en la app de YouTube Music',
  },
  {
    id: 'browser',
    label: 'Navegador web',
    hint: 'Abre la cola de reproducción en tu navegador móvil o buscador',
  },
  {
    id: 'spotify',
    label: 'Spotify',
    hint: 'Copia la lista y abre la búsqueda directa en Spotify',
  },
  {
    id: 'm3u',
    label: 'Archivo .M3U',
    hint: 'Descarga la lista para VLC, Poweramp, Musicolet o AIMP',
  },
  {
    id: 'share',
    label: 'Otra app preferida',
    hint: 'Usa el menú Compartir del móvil para enviarla a cualquier app',
  },
];

export function PreferredAppSection({
  preferences,
  onUpdatePreferences,
}: PreferredAppSectionProps) {
  return (
    <section id="preferida" className="space-y-6 pb-8">
      <div className="space-y-1.5 max-w-2xl">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F3F4F6]">
          Tu reproductor preferido y app móvil
        </h2>
        <p className="text-sm text-[#9CA3AF]">
          Elige cómo prefieres abrir tus playlists ArtTrack al terminar de generarlas, o instala
          MartTracks directamente en tu teléfono.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="rounded-2xl border border-white/10 bg-[#12151B] p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {APP_OPTIONS.map((opt) => {
              const selected = preferences.preferredApp === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdatePreferences({
                      ...preferences,
                      preferredApp: opt.id,
                      autoOpenAfterCreate:
                        opt.id === 'ask' ? false : preferences.autoOpenAfterCreate,
                    })
                  }
                  className={`min-h-[60px] flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#E5482B] bg-[#E5482B]/10'
                      : 'border-white/10 bg-[#161921] hover:border-white/25'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-[#F3F4F6]">{opt.label}</p>
                    <p className="text-xs text-[#9CA3AF]">{opt.hint}</p>
                  </div>
                  {selected && (
                    <Check className="h-4 w-4 text-[#E5482B] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {preferences.preferredApp === 'share' && (
            <label className="block space-y-1.5 pt-1">
              <span className="text-xs font-medium text-[#D1D5DB]">
                Nombre de tu app preferida (opcional)
              </span>
              <input
                type="text"
                value={preferences.customAppLabel}
                onChange={(e) =>
                  onUpdatePreferences({ ...preferences, customAppLabel: e.target.value })
                }
                placeholder="Ej. Apple Music, Tidal, Deezer, Musicolet..."
                className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#0B0D10] px-3.5 py-2 text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E5482B] focus:outline-none"
              />
            </label>
          )}

          {preferences.preferredApp !== 'ask' && (
            <label className="flex min-h-[44px] items-center gap-3 border-t border-white/8 pt-3 text-xs text-[#D1D5DB] cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.autoOpenAfterCreate}
                onChange={(e) =>
                  onUpdatePreferences({
                    ...preferences,
                    autoOpenAfterCreate: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#E5482B]"
              />
              <span>
                Abrir automáticamente con mi app preferida al terminar de crear la playlist (sin
                preguntar cada vez)
              </span>
            </label>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12151B] p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5482B]/15 text-[#E5482B] shrink-0">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#F3F4F6]">
                Instalar en móvil / APK
              </h3>
              <p className="text-xs text-[#9CA3AF]">Sin navegador interno ni túneles de red</p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#9CA3AF]">
            Esta edición móvil funciona exclusivamente como creador de playlists ArtTrack. Puedes
            instalarla en Android o iPhone directamente desde el navegador como app independiente, o
            compilar el paquete <span className="font-mono text-[#D1D5DB]">MartTracks-Movil.apk</span>{' '}
            automáticamente desde GitHub Actions.
          </p>

          <PWAInstallButton variant="card" />
        </div>
      </div>
    </section>
  );
}
