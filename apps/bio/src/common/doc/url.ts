/** 스킴이 없으면 https 를 붙이고, http(s)·mailto·tel 외에는 버린다. */
export function safeUrl(input: string): string {
  const value = input.trim();
  if (!value) return '';
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value)
    ? value
    : `https://${value.replace(/^\/+/, '')}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol === 'mailto:' || url.protocol === 'tel:') return url.href;
    const web = url.protocol === 'http:' || url.protocol === 'https:';
    return web && url.hostname.includes('.') ? url.href : '';
  } catch {
    return '';
  }
}

export function withUtm(href: string, medium: string, source: string): string {
  if (!/^https?:/.test(href) || (!medium && !source)) return href;
  const url = new URL(href);
  if (medium && !url.searchParams.has('utm_medium')) {
    url.searchParams.set('utm_medium', medium);
  }
  if (source && !url.searchParams.has('utm_source')) {
    url.searchParams.set('utm_source', source);
  }
  return url.href;
}

export function videoEmbed(input: string, autoplay = false): string {
  const href = safeUrl(input);
  if (!/^https?:/.test(href)) return '';
  const url = new URL(href);
  const host = url.hostname.replace(/^(www|m|music)\./, '');
  const parts = url.pathname.split('/').filter(Boolean);
  if (host === 'youtu.be' || host === 'youtube.com') {
    const id =
      host === 'youtu.be'
        ? parts[0]
        : (url.searchParams.get('v') ??
          (['shorts', 'embed', 'live'].includes(parts[0]) ? parts[1] : ''));
    if (!id || !/^[\w-]{6,20}$/.test(id)) return '';
    return `https://www.youtube.com/embed/${id}${autoplay ? '?autoplay=1&mute=1' : ''}`;
  }
  if (host === 'vimeo.com') {
    const id = parts.find((p) => /^\d+$/.test(p));
    if (!id) return '';
    return `https://player.vimeo.com/video/${id}${autoplay ? '?autoplay=1&muted=1' : ''}`;
  }
  if (host === 'tiktok.com') {
    const id = parts[parts.indexOf('video') + 1];
    return parts.includes('video') && /^\d+$/.test(id ?? '')
      ? `https://www.tiktok.com/player/v1/${id}${autoplay ? '?autoplay=1' : ''}`
      : '';
  }
  return '';
}

export function musicEmbed(input: string): { src: string; height: number } {
  const href = safeUrl(input);
  if (!/^https?:/.test(href)) return { src: '', height: 0 };
  const url = new URL(href);
  if (url.hostname === 'open.spotify.com') {
    const match = url.pathname.match(
      /(track|album|playlist|artist|episode|show)\/(\w+)/,
    );
    return match
      ? {
          src: `https://open.spotify.com/embed/${match[1]}/${match[2]}`,
          height: 152,
        }
      : { src: '', height: 0 };
  }
  if (/(^|\.)soundcloud\.com$/.test(url.hostname)) {
    return {
      src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(href)}`,
      height: 166,
    };
  }
  return { src: videoEmbed(href), height: 200 };
}
