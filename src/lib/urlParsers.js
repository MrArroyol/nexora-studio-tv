/**
 * Multi-source URL parser for Entertainment & Promotional zones:
 * - HLS (.m3u8) & M3U playlist files
 * - YouTube (permanent live_stream?channel=UC..., watch, live, shorts, playlists, youtu.be)
 * - Twitch & Vimeo
 * - Google Drive share links -> direct streaming links
 * - Direct video (MP4/WebM/OGG), direct audio/radio, and web iframes
 */

export function normalizeGoogleDriveUrl(rawUrl = '') {
  const url = rawUrl.trim();
  if (!url.includes('drive.google.com')) return url;

  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${fileMatch[1]}`;
  }

  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${idMatch[1]}`;
  }

  return url;
}

export function parseYouTubeEmbed(
  rawUrl = '',
  { muted = false, autoplay = true, quality = '720p' } = {}
) {
  const url = rawUrl.trim();
  if (!url) return null;

  let videoId = null;
  let playlistId = null;
  let customVideoQueue = null;
  let channelId = null;

  // Bare 11-character YouTube video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(url)) {
    videoId = url;
  } else if (/^UC[a-zA-Z0-9_-]{22}$/.test(url)) {
    // Bare YouTube Channel ID for permanent 24/7 live stream
    channelId = url;
  } else {
    try {
      const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

      if (host === 'youtu.be') {
        videoId = parsed.pathname.split('/').filter(Boolean)[0] || null;
        playlistId = parsed.searchParams.get('list');
      } else if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
        playlistId = parsed.searchParams.get('list');
        const plQueue = parsed.searchParams.get('playlist');
        if (plQueue && plQueue.includes(',')) {
          customVideoQueue = plQueue;
        }
        const chanParam = parsed.searchParams.get('channel');
        if (parsed.pathname === '/embed/live_stream' && chanParam) {
          channelId = chanParam;
        } else if (parsed.pathname.startsWith('/channel/')) {
          channelId = parsed.pathname.split('/')[2] || null;
        } else if (parsed.pathname === '/watch') {
          videoId = parsed.searchParams.get('v');
        } else if (parsed.pathname.startsWith('/live/')) {
          videoId = parsed.pathname.split('/')[2] || null;
        } else if (parsed.pathname.startsWith('/shorts/')) {
          videoId = parsed.pathname.split('/')[2] || null;
        } else if (parsed.pathname.startsWith('/embed/')) {
          videoId = parsed.pathname.split('/')[2] || null;
        }
      }
    } catch {
      return null;
    }
  }

  if (!videoId && !playlistId && !channelId) return null;

  const vq =
    quality === '360p'
      ? 'medium'
      : quality === '480p'
        ? 'large'
        : quality === '720p'
          ? 'hd720'
          : quality === 'max'
            ? 'hd1080'
            : '';

  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    mute: muted ? '1' : '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    iv_load_policy: '3',
    enablejsapi: '1',
  });

  if (vq) {
    params.set('vq', vq);
  }
  if (typeof window !== 'undefined' && window.location?.origin?.startsWith('http')) {
    params.set('origin', window.location.origin);
  }

  // Permanent 24/7 live stream embed by Channel ID (never expires when stream keys rotate)
  if (channelId) {
    params.set('channel', channelId);
    return `https://www.youtube.com/embed/live_stream?${params.toString()}`;
  }

  // Playlist embed (ideal for playing your own curated YouTube playlists)
  if (playlistId && !videoId) {
    params.set('listType', 'playlist');
    params.set('list', playlistId);
    return `https://www.youtube.com/embed/videoseries?${params.toString()}`;
  }

  if (customVideoQueue) {
    params.set('loop', '1');
    params.set('playlist', customVideoQueue);
  } else if (playlistId) {
    params.set('list', playlistId);
  } else {
    params.set('loop', '1');
    params.set('playlist', videoId);
  }

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

export function parseTwitchEmbed(rawUrl = '', { muted = false } = {}) {
  const match = rawUrl.trim().match(/twitch\.tv\/([a-zA-Z0-9_]+)/i);
  if (!match || !match[1]) return null;
  const channel = match[1];
  const parent =
    typeof window !== 'undefined' && window.location.hostname
      ? window.location.hostname
      : 'localhost';
  return `https://player.twitch.tv/?channel=${encodeURIComponent(channel)}&parent=${encodeURIComponent(parent)}&muted=${muted ? 'true' : 'false'}&autoplay=true`;
}

export function parseVimeoEmbed(rawUrl = '', { muted = false } = {}) {
  const match = rawUrl.trim().match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (!match || !match[1]) return null;
  return `https://player.vimeo.com/video/${match[1]}?autoplay=1&loop=1&muted=${muted ? '1' : '0'}&title=0&byline=0&portrait=0`;
}

export function detectSourceType(rawUrl = '') {
  const url = rawUrl.trim();
  const lower = url.toLowerCase();

  if (!url) return 'hls';
  if (/^UC[a-zA-Z0-9_-]{22}$/.test(url)) return 'youtube';
  if (lower.includes('.m3u8') || lower.includes('format=m3u8') || lower.includes('/hls/')) {
    return 'hls';
  }
  if (lower.includes('youtube.com') || lower.includes('youtu.be') || lower.includes('youtube-nocookie.com')) {
    return 'youtube';
  }
  if (lower.includes('twitch.tv') || lower.includes('vimeo.com')) {
    return 'iframe';
  }
  if (/\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(lower) || lower.includes('drive.google.com')) {
    return 'video';
  }
  if (/\.(mp3|aac|ogg|flac|wav|pls)(\?|$)/i.test(lower) || lower.includes('icecast') || lower.includes('shoutcast')) {
    return 'audio';
  }
  return 'iframe';
}

/**
 * Parses standard M3U / M3U8 playlist files into channel objects.
 */
export function parseM3UPlaylist(content = '', maxChannels = 180) {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const channels = [];
  let pendingMeta = null;

  for (const line of lines) {
    if (line.startsWith('#EXTINF:')) {
      const logoMatch = line.match(/tvg-logo="([^"]+)"/i);
      const groupMatch = line.match(/group-title="([^"]+)"/i);
      const commaIdx = line.lastIndexOf(',');
      const title = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : 'Canal en vivo';
      pendingMeta = {
        name: title || 'Canal en vivo',
        logo: logoMatch ? logoMatch[1] : '',
        category: groupMatch ? groupMatch[1] : 'TV Abierta',
      };
    } else if (!line.startsWith('#') && /^https?:\/\//i.test(line)) {
      const detected = detectSourceType(line);
      channels.push({
        id: `m3u_${Date.now()}_${channels.length}_${Math.random().toString(36).slice(2, 6)}`,
        name: pendingMeta?.name || `Canal ${channels.length + 1}`,
        category: pendingMeta?.category || 'TV Abierta',
        type: detected === 'iframe' ? 'hls' : detected,
        url: line,
        logo: pendingMeta?.logo || '',
        accent: '#22d3ee',
      });
      pendingMeta = null;
      if (channels.length >= maxChannels) break;
    }
  }

  return channels;
}
