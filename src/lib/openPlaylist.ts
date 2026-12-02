import type { CuratedPlaylist, CuratedTrack } from '../types/arttrack';

export type PreferredAppId = 'ask' | 'ytmusic' | 'browser' | 'spotify' | 'm3u' | 'share';

export interface AppPreferences {
  preferredApp: PreferredAppId;
  autoOpenAfterCreate: boolean;
  customAppLabel: string;
}

const PREFS_STORAGE_KEY = 'marttracks_mobile_prefs_v1';

export const DEFAULT_APP_PREFERENCES: AppPreferences = {
  preferredApp: 'ask',
  autoOpenAfterCreate: false,
  customAppLabel: '',
};

export function loadAppPreferences(): AppPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_APP_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    const validIds: PreferredAppId[] = ['ask', 'ytmusic', 'browser', 'spotify', 'm3u', 'share'];
    const preferredApp =
      parsed.preferredApp && validIds.includes(parsed.preferredApp) ? parsed.preferredApp : 'ask';
    return {
      preferredApp,
      autoOpenAfterCreate: Boolean(parsed.autoOpenAfterCreate),
      customAppLabel: typeof parsed.customAppLabel === 'string' ? parsed.customAppLabel : '',
    };
  } catch {
    return DEFAULT_APP_PREFERENCES;
  }
}

export function saveAppPreferences(prefs: AppPreferences): void {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent);
}

export function getVerifiedVideoIds(playlist: CuratedPlaylist): string[] {
  return playlist.tracks.map((t) => t.videoId).filter((id): id is string => Boolean(id));
}

export function buildBrowserQueueUrls(playlist: CuratedPlaylist): string[] {
  const ids = getVerifiedVideoIds(playlist);
  const chunks: string[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    chunks.push(`https://www.youtube.com/watch_videos?video_ids=${ids.slice(i, i + 50).join(',')}`);
  }
  return chunks;
}

export function buildYoutubeMusicQueueUrls(playlist: CuratedPlaylist): string[] {
  const fallbackChunks = buildBrowserQueueUrls(playlist);
  if (playlist.youtubeMusicUrls && playlist.youtubeMusicUrls.length === fallbackChunks.length) {
    return playlist.youtubeMusicUrls;
  }
  return fallbackChunks;
}

function triggerLink(href: string, newTab: boolean) {
  const anchor = document.createElement('a');
  anchor.href = href;
  if (newTab) {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  }
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

function toAndroidIntentUrl(httpsUrl: string, packageName: string): string {
  const stripped = httpsUrl.replace(/^https?:\/\//i, '');
  return `intent://${stripped}#Intent;scheme=https;package=${packageName};S.browser_fallback_url=${encodeURIComponent(
    httpsUrl
  )};end`;
}

export function openInYoutubeMusicApp(playlist: CuratedPlaylist, chunkIndex?: number): void {
  const urls = buildYoutubeMusicQueueUrls(playlist);
  if (urls.length === 0) return;
  const targets = typeof chunkIndex === 'number' && urls[chunkIndex] ? [urls[chunkIndex]] : urls;
  const onAndroid = isAndroidDevice();

  for (const url of targets) {
    if (onAndroid) {
      triggerLink(toAndroidIntentUrl(url, 'com.google.android.apps.youtube.music'), false);
    } else {
      triggerLink(url, true);
    }
  }
}

export function openInWebBrowser(playlist: CuratedPlaylist, chunkIndex?: number): void {
  const urls = buildBrowserQueueUrls(playlist);
  if (urls.length === 0) return;
  const targets = typeof chunkIndex === 'number' && urls[chunkIndex] ? [urls[chunkIndex]] : urls;

  for (const url of targets) {
    triggerLink(url, true);
  }
}

export function getSpotifyTrackSearchUrl(track: CuratedTrack): string {
  const query = encodeURIComponent(`${track.artist} ${track.title}`);
  return `https://open.spotify.com/search/${query}`;
}

export function openTrackInSpotify(track: CuratedTrack): void {
  const url = getSpotifyTrackSearchUrl(track);
  if (isAndroidDevice()) {
    triggerLink(toAndroidIntentUrl(url, 'com.spotify.music'), false);
  } else {
    triggerLink(url, true);
  }
}

export function formatTracklistText(playlist: CuratedPlaylist): string {
  const lines = playlist.tracks.map(
    (t, idx) => `${String(idx + 1).padStart(2, '0')}. ${t.artist} - ${t.title}`
  );
  return `${playlist.playlistTitle}\n${lines.join('\n')}`;
}

export async function openPlaylistInSpotify(playlist: CuratedPlaylist): Promise<boolean> {
  let copied = false;
  try {
    await navigator.clipboard.writeText(formatTracklistText(playlist));
    copied = true;
  } catch {
    copied = false;
  }

  const firstTrack = playlist.tracks[0];
  const searchTerm = firstTrack ? `${firstTrack.artist} ${firstTrack.title}` : playlist.artist;
  const url = `https://open.spotify.com/search/${encodeURIComponent(searchTerm)}`;

  if (isAndroidDevice()) {
    triggerLink(toAndroidIntentUrl(url, 'com.spotify.music'), false);
  } else {
    triggerLink(url, true);
  }

  return copied;
}

export function exportPlaylistM3u(playlist: CuratedPlaylist): void {
  const lines = ['#EXTM3U', `#PLAYLIST:${playlist.playlistTitle}`];
  for (const track of playlist.tracks) {
    if (track.videoId) {
      lines.push(`#EXTINF:-1,${track.artist} - ${track.title}`);
      lines.push(`https://music.youtube.com/watch?v=${track.videoId}`);
    }
  }
  const blob = new Blob([lines.join('\n')], { type: 'audio/x-mpegurl' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${
    playlist.artist.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'arttrack'
  }-playlist.m3u`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function sharePlaylistToOtherApp(
  playlist: CuratedPlaylist
): Promise<'shared' | 'copied' | 'failed'> {
  const queueUrls = buildYoutubeMusicQueueUrls(playlist);
  const primaryUrl = queueUrls[0] ?? 'https://music.youtube.com';
  const summary = formatTracklistText(playlist);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: playlist.playlistTitle,
        text: `${summary}\n\nCola ArtTrack:\n${primaryUrl}`,
        url: primaryUrl,
      });
      return 'shared';
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  try {
    await navigator.clipboard.writeText(`${summary}\n\n${primaryUrl}`);
    return 'copied';
  } catch {
    return 'failed';
  }
}

export function getPreferredAppLabel(appId: PreferredAppId, customLabel?: string): string {
  if (appId === 'ytmusic') return 'YouTube Music';
  if (appId === 'browser') return 'Navegador web';
  if (appId === 'spotify') return 'Spotify';
  if (appId === 'm3u') return 'Archivo .M3U';
  if (appId === 'share') return customLabel?.trim() || 'Otra app';
  return 'Preguntar siempre';
}
