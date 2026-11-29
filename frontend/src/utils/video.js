// Convierte URLs comunes (YouTube, Vimeo) en URL de iframe embebido.
export function parseVideoUrl(rawUrl) {
  if (!rawUrl) {
    return null;
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  let embedUrl = null;

  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const videoId = parsed.searchParams.get('v');
    if (videoId) {
      embedUrl = `https://www.youtube.com/embed/${videoId}`;
    } else if (parsed.pathname.startsWith('/embed/')) {
      embedUrl = `https://www.youtube.com${parsed.pathname}`;
    }
  } else if (host === 'youtu.be') {
    const videoId = parsed.pathname.slice(1).split('/')[0];
    if (videoId) {
      embedUrl = `https://www.youtube.com/embed/${videoId}`;
    }
  } else if (host === 'vimeo.com') {
    const videoId = parsed.pathname.slice(1).split('/')[0];
    if (/^\d+$/.test(videoId)) {
      embedUrl = `https://player.vimeo.com/video/${videoId}`;
    }
  }

  return { href: parsed.toString(), embedUrl };
}
