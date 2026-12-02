import {
  Check,
  ChevronDown,
  ChevronUp,
  Disc3,
  ExternalLink,
  FileDown,
  Globe,
  Play,
  Share2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  exportPlaylistM3u,
  getPreferredAppLabel,
  getVerifiedVideoIds,
  openInWebBrowser,
  openInYoutubeMusicApp,
  openPlaylistInSpotify,
  openTrackInSpotify,
  sharePlaylistToOtherApp,
  type AppPreferences,
  type PreferredAppId,
} from '../lib/openPlaylist';
import type { CuratedPlaylist } from '../types/arttrack';

interface OpenPlaylistSheetProps {
  isOpen: boolean;
  playlist: CuratedPlaylist | null;
  preferences: AppPreferences;
  onUpdatePreferences: (next: AppPreferences) => void;
  onClose: () => void;
}

export function OpenPlaylistSheet({
  isOpen,
  playlist,
  preferences,
  onUpdatePreferences,
  onClose,
}: OpenPlaylistSheetProps) {
  const [rememberAsPreferred, setRememberAsPreferred] = useState(
    preferences.preferredApp !== 'ask'
  );
  const [autoOpenNextTime, setAutoOpenNextTime] = useState(preferences.autoOpenAfterCreate);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showSpotifyTracks, setShowSpotifyTracks] = useState(false);

  if (!isOpen || !playlist) {
    return null;
  }

  const verifiedIds = getVerifiedVideoIds(playlist);
  const chunkCount = Math.ceil(verifiedIds.length / 50);

  function maybeSavePreference(appId: PreferredAppId) {
    if (rememberAsPreferred) {
      onUpdatePreferences({
        ...preferences,
        preferredApp: appId,
        autoOpenAfterCreate: autoOpenNextTime,
      });
    }
  }

  function handleOpenYoutubeMusic(chunkIndex?: number) {
    if (!playlist) return;
    maybeSavePreference('ytmusic');
    openInYoutubeMusicApp(playlist, chunkIndex);
    onClose();
  }

  function handleOpenBrowser(chunkIndex?: number) {
    if (!playlist) return;
    maybeSavePreference('browser');
    openInWebBrowser(playlist, chunkIndex);
    onClose();
  }

  async function handleOpenSpotify() {
    if (!playlist) return;
    maybeSavePreference('spotify');
    const copied = await openPlaylistInSpotify(playlist);
    setFeedback(
      copied
        ? 'Lista copiada al portapapeles y abriendo Spotify.'
        : 'Abriendo búsqueda en Spotify.'
    );
  }

  async function handleShareOtherApp() {
    if (!playlist) return;
    maybeSavePreference('share');
    const result = await sharePlaylistToOtherApp(playlist);
    if (result === 'copied') {
      setFeedback('Playlist y enlaces copiados para pegar en tu app preferida.');
    } else if (result === 'failed') {
      setFeedback('No se pudo abrir el menú de compartir en este navegador.');
    } else {
      onClose();
    }
  }

  function handleExportM3u() {
    if (!playlist) return;
    maybeSavePreference('m3u');
    exportPlaylistM3u(playlist);
    setFeedback('Archivo .M3U descargado para tu reproductor local.');
  }

  const customOtherLabel = preferences.customAppLabel.trim();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="open-playlist-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-white/12 bg-[#12151B] p-5 sm:p-6 pb-8 sm:pb-6 space-y-5 shadow-2xl">
        <div className="mx-auto h-1.5 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h2
              id="open-playlist-sheet-title"
              className="font-display text-xl font-semibold tracking-tight text-[#F3F4F6]"
            >
              ¿Dónde quieres abrir tu playlist?
            </h2>
            <p className="text-xs text-[#9CA3AF] truncate">
              {playlist.playlistTitle} · {verifiedIds.length} ArtTracks listos
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#9CA3AF] hover:bg-white/6 hover:text-white shrink-0 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {feedback && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200"
          >
            <Check className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        <div className="space-y-2.5">
          {chunkCount > 1 ? (
            <div className="rounded-2xl border border-[#E5482B]/40 bg-[#1A1314] p-3.5 space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5482B] text-white shrink-0">
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#F3F4F6]">
                    Abrir en app de YouTube Music
                  </p>
                  <p className="text-xs text-[#9CA3AF]">
                    Dividida en {chunkCount} colas automáticas (límite de 50 pistas por cola)
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Array.from({ length: chunkCount }).map((_, idx) => {
                  const start = idx * 50 + 1;
                  const end = Math.min((idx + 1) * 50, verifiedIds.length);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleOpenYoutubeMusic(idx)}
                      className="min-h-[44px] rounded-xl bg-[#E5482B] px-3 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                    >
                      Cola {start}–{end}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleOpenYoutubeMusic()}
              disabled={verifiedIds.length === 0}
              className="w-full min-h-[56px] flex items-center gap-3.5 rounded-2xl bg-[#E5482B] px-4 py-3 text-left text-white hover:opacity-92 disabled:opacity-50 cursor-pointer transition-opacity"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/20 shrink-0">
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">App de YouTube Music</p>
                <p className="text-xs text-white/85">
                  Reproduce directamente los ArtTracks con portada 1:1
                </p>
              </div>
              <ExternalLink className="h-4 w-4 text-white/80 shrink-0" aria-hidden="true" />
            </button>
          )}

          {chunkCount > 1 ? (
            <div className="rounded-2xl border border-white/12 bg-[#161921] p-3.5 space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/8 text-[#F3F4F6] shrink-0">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#F3F4F6]">Abrir en el navegador</p>
                  <p className="text-xs text-[#9CA3AF]">
                    Abre la cola web en tu navegador sin usar la app nativa
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Array.from({ length: chunkCount }).map((_, idx) => {
                  const start = idx * 50 + 1;
                  const end = Math.min((idx + 1) * 50, verifiedIds.length);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleOpenBrowser(idx)}
                      className="min-h-[44px] rounded-xl border border-white/12 bg-[#0B0D10] px-3 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-white/25 cursor-pointer"
                    >
                      Navegador {start}–{end}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleOpenBrowser()}
              disabled={verifiedIds.length === 0}
              className="w-full min-h-[56px] flex items-center gap-3.5 rounded-2xl border border-white/12 bg-[#161921] px-4 py-3 text-left hover:border-white/25 disabled:opacity-50 cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/8 text-[#F3F4F6] shrink-0">
                <Globe className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#F3F4F6]">Buscador / Navegador web</p>
                <p className="text-xs text-[#9CA3AF]">
                  Carga la cola completa directamente en una pestaña del navegador
                </p>
              </div>
              <ExternalLink className="h-4 w-4 text-[#9CA3AF] shrink-0" aria-hidden="true" />
            </button>
          )}

          <div className="rounded-2xl border border-white/12 bg-[#161921] overflow-hidden">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => void handleOpenSpotify()}
                className="flex-1 min-h-[56px] flex items-center gap-3.5 px-4 py-3 text-left hover:bg-white/[0.03] cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0">
                  <Disc3 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#F3F4F6]">Spotify</p>
                  <p className="text-xs text-[#9CA3AF]">
                    Copia el tracklist y abre la app o web de Spotify
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setShowSpotifyTracks((prev) => !prev)}
                aria-expanded={showSpotifyTracks}
                aria-label="Mostrar canciones para abrir en Spotify"
                className="min-h-[56px] min-w-[48px] flex items-center justify-center border-l border-white/8 text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                {showSpotifyTracks ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {showSpotifyTracks && (
              <div className="border-t border-white/8 bg-[#0B0D10] max-h-48 overflow-y-auto divide-y divide-white/6">
                {playlist.tracks.map((track, idx) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => openTrackInSpotify(track)}
                    className="w-full min-h-[44px] flex items-center justify-between gap-3 px-4 py-2 text-left hover:bg-white/[0.04] cursor-pointer"
                  >
                    <span className="truncate text-xs text-[#D1D5DB]">
                      {String(idx + 1).padStart(2, '0')}. {track.title} · {track.artist}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void handleShareOtherApp()}
              className="min-h-[52px] flex items-center gap-3 rounded-2xl border border-white/12 bg-[#161921] px-4 py-2.5 text-left hover:border-white/25 cursor-pointer"
            >
              <Share2 className="h-4 w-4 text-[#D1D5DB] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#F3F4F6] truncate">
                  {customOtherLabel ? `Enviar a ${customOtherLabel}` : 'Otra app instalada'}
                </p>
                <p className="text-[11px] text-[#9CA3AF] truncate">Apple Music, Tidal, compartir</p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleExportM3u}
              className="min-h-[52px] flex items-center gap-3 rounded-2xl border border-white/12 bg-[#161921] px-4 py-2.5 text-left hover:border-white/25 cursor-pointer"
            >
              <FileDown className="h-4 w-4 text-[#D1D5DB] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#F3F4F6] truncate">Archivo .M3U</p>
                <p className="text-[11px] text-[#9CA3AF] truncate">VLC, Poweramp, Musicolet</p>
              </div>
            </button>
          </div>
        </div>

        <div className="border-t border-white/10 pt-4 space-y-2.5">
          <label className="flex min-h-[44px] items-center gap-3 text-xs text-[#D1D5DB] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberAsPreferred}
              onChange={(e) => {
                const checked = e.target.checked;
                setRememberAsPreferred(checked);
                if (!checked) {
                  setAutoOpenNextTime(false);
                  onUpdatePreferences({
                    ...preferences,
                    preferredApp: 'ask',
                    autoOpenAfterCreate: false,
                  });
                }
              }}
              className="h-4 w-4 accent-[#E5482B]"
            />
            <span>
              Recordar mi elección como app preferida
              {preferences.preferredApp !== 'ask'
                ? ` (${getPreferredAppLabel(preferences.preferredApp, preferences.customAppLabel)})`
                : ''}
            </span>
          </label>

          {rememberAsPreferred && (
            <label className="flex min-h-[44px] items-center gap-3 pl-7 text-xs text-[#9CA3AF] cursor-pointer">
              <input
                type="checkbox"
                checked={autoOpenNextTime}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setAutoOpenNextTime(checked);
                  onUpdatePreferences({
                    ...preferences,
                    autoOpenAfterCreate: checked,
                  });
                }}
                className="h-4 w-4 accent-[#E5482B]"
              />
              <span>Abrir directamente sin preguntar la próxima vez</span>
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
