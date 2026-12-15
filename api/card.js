// /c/CODE → the card page with that card in it, and its own preview picture for WhatsApp, LinkedIn, Slack…
// (link previews never run the page's script, so the picture has to be in the HTML itself)
const SB_URL = 'https://athapbbjretjaoahndzs.supabase.co';
const SB_KEY = 'sb_publishable_gTbYvKeraNVTRjmYNyv4Pw_xMhY5uK0';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

module.exports = async (req, res) => {
  const code = String((req.query && req.query.code) || '');
  const origin = 'https://' + req.headers.host;
  let html;
  try {
    html = await (await fetch(origin + '/index.html')).text();         // the card page as deployed
  } catch (e) {
    res.statusCode = 302; res.setHeader('Location', '/'); return res.end();
  }
  let params = null;
  if (/^[A-Za-z0-9]{8}$/.test(code)) {
    try {
      const r = await fetch(SB_URL + '/rest/v1/rpc/get_card', {
        method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ c: code }),
      });
      if (r.ok) { const v = await r.json(); if (typeof v === 'string' && v) params = v; }
    } catch (e) { /* Supabase out of reach: the page asks again itself */ }
  }
  const url = origin + '/c/' + code;
  // the page's files are linked relative to the site's root
  html = html.replace('<head>', '<head>\n<base href="/">');
  if (params) {
    const pic = SB_URL + '/storage/v1/object/public/previews/' + code + '.jpg';
    let hasPic = false;
    try { hasPic = (await fetch(pic, { method: 'HEAD' })).ok; } catch (e) {}
    const msg = (new URLSearchParams(params).get('msg') || '').trim() || 'Happy New Year!';   // the card's own text is the preview's title
    html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, '$1' + esc(url) + '$2')
      .replace(/(<meta property="og:title" content=")[^"]*(")/, '$1' + esc(msg) + '$2')
      .replace(/<title>[^<]*<\/title>/, '<title>' + esc(msg) + '</title>');
    if (hasPic) html = html                                            // its own picture (if its upload failed: the general one)
      .replace(/(<meta property="og:image" content=")[^"]*(")/, '$1' + esc(pic) + '$2')
      .replace(/(<meta name="twitter:image" content=")[^"]*(")/, '$1' + esc(pic) + '$2');
    html = html
      .replace('<script src="app.js', '<script>window.__CARD = ' + JSON.stringify(params).replace(/</g, '\\u003c') + ';</script>\n<script src="app.js');
  } else {
    html = html.replace('<script src="app.js', '<script>window.__CARD_MISSING = true;</script>\n<script src="app.js');
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', params ? 'public, max-age=0, s-maxage=86400' : 'no-store');   // a card never changes: the edge may keep it
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex');
  res.end(html);
};
