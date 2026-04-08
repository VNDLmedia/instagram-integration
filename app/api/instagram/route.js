const config = require('../../../instagram.config');

function parseHashtags(caption) {
  if (!caption) return { style: null, styleName: null, artist: null, artistName: null, tags: [] };
  const tags = caption.match(/#(\w+)/g)?.map(t => t.slice(1).toLowerCase()) || [];

  const styleTag = tags.find(t => t in config.styles) || null;
  const artistTag = tags.find(t => t in config.artists) || null;

  return {
    style: styleTag,
    styleName: styleTag ? config.styles[styleTag] : null,
    artist: artistTag,
    artistName: artistTag ? config.artists[artistTag] : null,
    tags,
  };
}

export async function GET() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!token || token === 'DEIN_TOKEN_HIER') {
    return Response.json({ error: 'Instagram Access Token nicht konfiguriert' }, { status: 500 });
  }

  const url = `https://graph.instagram.com/me/media?fields=id,media_type,media_url,thumbnail_url,permalink,timestamp,caption&access_token=${token}&limit=${config.limit}`;

  const fetchOptions = config.revalidateSeconds > 0
    ? { next: { revalidate: config.revalidateSeconds } }
    : { cache: 'no-store' };

  const res = await fetch(url, fetchOptions);

  if (!res.ok) {
    const err = await res.json();
    return Response.json({ error: err.error?.message || 'Instagram API Fehler' }, { status: res.status });
  }

  const data = await res.json();
  const expanded = [];

  for (const post of data.data) {
    const parsed = parseHashtags(post.caption);

    if (config.expandCarousels && post.media_type === 'CAROUSEL_ALBUM') {
      const childrenUrl = `https://graph.instagram.com/${post.id}/children?fields=id,media_type,media_url,thumbnail_url&access_token=${token}`;
      const childrenRes = await fetch(childrenUrl, fetchOptions);

      if (childrenRes.ok) {
        const childrenData = await childrenRes.json();
        for (const child of childrenData.data) {
          expanded.push({
            ...child,
            permalink: post.permalink,
            timestamp: post.timestamp,
            ...parsed,
          });
        }
      } else {
        expanded.push({ ...post, ...parsed });
      }
    } else {
      expanded.push({ ...post, ...parsed });
    }
  }

  const result = config.requireFullTags
    ? expanded.filter(p => p.style && p.artist)
    : expanded;

  return Response.json({
    data: result,
    meta: {
      total: expanded.length,
      filtered: result.length,
      requireFullTags: config.requireFullTags,
      allStyles: Object.values(config.styles),
      allArtists: Object.values(config.artists),
    },
  });
}
