import { Disc3, ExternalLink, Search, X } from 'lucide-react';
import type { ArtistSuggestion, CuratedPlaylist } from '../types/arttrack';

interface CuratorPanelProps {
  artistQuery: string;
  onArtistQueryChange: (value: string) => void;
  artistSuggestions: ArtistSuggestion[];
  isSearchingArtists: boolean;
  selectedArtist: ArtistSuggestion | null;
  onSelectArtist: (artist: ArtistSuggestion) => void;
  onClearArtist: () => void;
  trackCount: number;
  onTrackCountChange: (value: number) => void;
  strictTopicOnly: boolean;
  onStrictTopicChange: (value: boolean) => void;
  excludeLive: boolean;
  onExcludeLiveChange: (value: boolean) => void;
  excludeRemixes: boolean;
  onExcludeRemixesChange: (value: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  progressText: string | null;
  error: string | null;
  playlist: CuratedPlaylist | null;
  onAskOpenPlaylist: () => void;
  onExportM3u: () => void;
}

export function CuratorPanel({
  artistQuery,
  onArtistQueryChange,
  artistSuggestions,
  isSearchingArtists,
  selectedArtist,
  onSelectArtist,
  onClearArtist,
  trackCount,
  onTrackCountChange,
  strictTopicOnly,
  onStrictTopicChange,
  excludeLive,
  onExcludeLiveChange,
  excludeRemixes,
  onExcludeRemixesChange,
  onSubmit,
  isLoading,
  progressText,
  error,
  playlist,
  onAskOpenPlaylist,
  onExportM3u,
}: CuratorPanelProps) {
  const verifiedCount = playlist ? playlist.tracks.filter((t) => Boolean(t.videoId)).length : 0;
  const showSuggestions =
    !selectedArtist &&
    artistQuery.trim().length >= 2 &&
    (isSearchingArtists || artistSuggestions.length > 0);

  return (
    <div className="w-full rounded-2xl border border-white/12 bg-[#11141A] p-4 sm:p-5 space-y-4">
      <form onSubmit={onSubmit} className="space-y-3.5">
        <div className="space-y-2">
          <label htmlFor="artist-search" className="block text-xs font-medium text-[#D1D5DB]">
            Haz una playlist con los mejores éxitos de...
          </label>

          {selectedArtist ? (
            <div className="flex min-h-[52px] items-center gap-3 rounded-xl border border-[#E5482B]/50 bg-[#0B0D10] px-3 py-2">
              {selectedArtist.artworkUrl ? (
                <img
                  src={selectedArtist.artworkUrl}
                  alt={selectedArtist.name}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="h-10 w-10 rounded-lg object-cover shrink-0 bg-[#1F242E]"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1F242E] text-[#6B7280] shrink-0">
                  <Disc3 className="h-4 w-4" aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#F3F4F6]">
                  {selectedArtist.name}
                </p>
                <p className="truncate text-[11px] text-[#9CA3AF]">
                  {selectedArtist.genre}
                  {selectedArtist.sampleAlbum ? ` · ${selectedArtist.sampleAlbum}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={onClearArtist}
                title="Buscar otro artista"
                aria-label="Buscar otro artista"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#9CA3AF] hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]"
                aria-hidden="true"
              />
              <input
                id="artist-search"
                type="search"
                value={artistQuery}
                onChange={(e) => onArtistQueryChange(e.target.value)}
                placeholder="Buscar artista o banda (ej. Queen, Soda Stereo)..."
                autoComplete="off"
                className="w-full min-h-[48px] rounded-xl border border-white/12 bg-[#0B0D10] pl-10 pr-11 py-2.5 text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E5482B] focus:outline-none"
              />
              {artistQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => onArtistQueryChange('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#6B7280] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {showSuggestions && (
            <div
              role="listbox"
              aria-label="Artistas sugeridos"
              className="rounded-xl border border-white/12 bg-[#0B0D10] divide-y divide-white/6 max-h-[240px] overflow-y-auto"
            >
              {isSearchingArtists && artistSuggestions.length === 0 ? (
                <p className="px-3.5 py-3 text-xs text-[#9CA3AF]">Buscando artistas...</p>
              ) : (
                artistSuggestions.map((artist) => (
                  <button
                    key={artist.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => onSelectArtist(artist)}
                    className="w-full min-h-[52px] flex items-center gap-3 px-3.5 py-2 text-left hover:bg-white/[0.05] cursor-pointer"
                  >
                    {artist.artworkUrl ? (
                      <img
                        src={artist.artworkUrl}
                        alt={artist.name}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        className="h-9 w-9 rounded-lg object-cover shrink-0 bg-[#1F242E]"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1F242E] text-[#6B7280] shrink-0">
                        <Disc3 className="h-4 w-4" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#F3F4F6]">
                        {artist.name}
                      </p>
                      <p className="truncate text-[11px] text-[#9CA3AF]">
                        {artist.genre}
                        {artist.sampleAlbum ? ` · ${artist.sampleAlbum}` : ''}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {!selectedArtist &&
            !isSearchingArtists &&
            artistQuery.trim().length >= 2 &&
            artistSuggestions.length === 0 && (
              <p className="text-[11px] text-[#9CA3AF] px-1">
                Sin sugerencias exactas; pulsa Generar para buscar &ldquo;{artistQuery.trim()}&rdquo; directamente.
              </p>
            )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="flex min-h-[44px] items-center justify-between rounded-xl border border-white/10 bg-[#161921] px-3 py-2 text-xs text-[#D1D5DB]">
            <span>Pistas</span>
            <select
              value={trackCount}
              onChange={(e) => onTrackCountChange(Number(e.target.value))}
              className="bg-transparent font-mono font-semibold text-[#F3F4F6] focus:outline-none cursor-pointer"
            >
              <option value={8} className="bg-[#11141A]">8</option>
              <option value={12} className="bg-[#11141A]">12</option>
              <option value={16} className="bg-[#11141A]">16</option>
              <option value={20} className="bg-[#11141A]">20</option>
              <option value={30} className="bg-[#11141A]">30</option>
              <option value={50} className="bg-[#11141A]">50</option>
              <option value={75} className="bg-[#11141A]">75</option>
              <option value={100} className="bg-[#11141A]">100</option>
            </select>
          </label>

          <label className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-[#161921] px-3 py-2 text-xs text-[#D1D5DB] cursor-pointer">
            <input
              type="checkbox"
              checked={strictTopicOnly}
              onChange={(e) => onStrictTopicChange(e.target.checked)}
              className="h-4 w-4 accent-[#E5482B]"
            />
            <span className="truncate">Solo &quot;- Topic&quot;</span>
          </label>

          <label className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-[#161921] px-3 py-2 text-xs text-[#D1D5DB] cursor-pointer">
            <input
              type="checkbox"
              checked={excludeLive}
              onChange={(e) => onExcludeLiveChange(e.target.checked)}
              className="h-4 w-4 accent-[#E5482B]"
            />
            <span className="truncate">Sin directos</span>
          </label>

          <label className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-[#161921] px-3 py-2 text-xs text-[#D1D5DB] cursor-pointer">
            <input
              type="checkbox"
              checked={excludeRemixes}
              onChange={(e) => onExcludeRemixesChange(e.target.checked)}
              className="h-4 w-4 accent-[#E5482B]"
            />
            <span className="truncate">Sin remixes</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading || (!selectedArtist && !artistQuery.trim())}
          className="w-full min-h-[48px] inline-flex items-center justify-center rounded-xl bg-[#E5482B] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-55 cursor-pointer"
        >
          {isLoading
            ? 'Creando playlist ArtTrack...'
            : selectedArtist
            ? `Crear éxitos de ${selectedArtist.name}`
            : 'Crear Playlist ArtTrack'}
        </button>
      </form>

      {isLoading && progressText && (
        <div className="rounded-xl border border-white/10 bg-[#161921] px-3.5 py-2.5 text-xs text-[#D1D5DB]">
          {progressText}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
        >
          {error}
        </div>
      )}

      {playlist && (
        <div className="space-y-3 border-t border-white/10 pt-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-semibold text-[#F3F4F6] truncate">
              {playlist.playlistTitle}
            </p>
            <span className="text-[11px] font-mono tabular-nums text-[#9CA3AF] shrink-0">
              {verifiedCount}/{playlist.tracks.length} listos
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onAskOpenPlaylist}
              disabled={verifiedCount === 0}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#F3F4F6] px-3 py-2 text-xs font-semibold text-[#0B0D10] hover:bg-white disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Abrir playlist...</span>
            </button>
            <button
              type="button"
              onClick={onExportM3u}
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-white/12 bg-[#181C24] px-3 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-white/25 cursor-pointer whitespace-nowrap"
            >
              Exportar .M3U
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
