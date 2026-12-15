// Serves the site's static files. Video files go through here first so we can
// answer "Range" requests (part of a file), which Safari and iPhones need to
// play video. Everything else is served straight from /public.
// It also answers /robots.txt: on the test addresses (workers.dev) it tells
// Google to stay away; on teamonefitness.com.au it serves public/robots.txt.
const isTestHost = (host) => host.endsWith('.workers.dev');

// Link previews (WhatsApp, Messages, Facebook) for special sign-up links like
// /get-started/?special=christmas. Preview apps don't run the page's script, so
// the title, text and photo are swapped here. The normal /get-started/ page is untouched.
const SHARE = {
  christmas: {
    title: 'Christmas workout: free for friends | Team One Fitness',
    description: 'Sat 19 December, 8:00 to 8:45am at Bondi Beach, Ramp 2. Free for friends and new people. Fill in the form to register.',
    image: 'https://teamonefitness.com.au/assets/photos/christmas-workout-share.jpg',
  },
};
class SetAttr {
  constructor(attr, value) { this.attr = attr; this.value = value; }
  element(el) { el.setAttribute(this.attr, this.value); }
}
class SetText {
  constructor(value) { this.value = value; }
  element(el) { el.setInnerContent(this.value); }
}
function shareRewrite(res, s, url) {
  return new HTMLRewriter()
    .on('meta[property="og:url"]', new SetAttr('content', 'https://teamonefitness.com.au' + url.pathname + url.search))
    .on('title', new SetText(s.title))
    .on('meta[name="description"]', new SetAttr('content', s.description))
    .on('meta[property="og:title"]', new SetAttr('content', s.title))
    .on('meta[property="og:description"]', new SetAttr('content', s.description))
    .on('meta[property="og:image"]', new SetAttr('content', s.image))
    .transform(res);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const test = isTestHost(url.hostname);
    if (url.pathname === '/robots.txt' && test) {
      return new Response('User-agent: *\nDisallow: /\n', {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' },
      });
    }
    const range = request.headers.get('Range');
    const plain = new Request(request.url, { method: request.method, headers: { Accept: request.headers.get('Accept') || '*/*' } });
    const res = await env.ASSETS.fetch(plain);
    const headers = new Headers(res.headers);
    headers.set('Accept-Ranges', 'bytes');
    if (test) headers.set('X-Robots-Tag', 'noindex, nofollow');
    const share = url.pathname.startsWith('/get-started') && SHARE[(url.searchParams.get('special') || '').toLowerCase()];
    if (share && res.status === 200) return shareRewrite(new Response(res.body, { status: res.status, headers }), share, url);
    if (!range || res.status !== 200) return new Response(res.body, { status: res.status, headers });

    const body = await res.arrayBuffer();
    const size = body.byteLength;
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    let start, end;
    if (m && m[1] !== '') { start = +m[1]; end = m[2] !== '' ? Math.min(+m[2], size - 1) : size - 1; }
    else if (m && m[2] !== '') { start = Math.max(size - +m[2], 0); end = size - 1; }
    if (start === undefined || start > end || start >= size) {
      headers.set('Content-Range', `bytes */${size}`);
      headers.delete('Content-Length');
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(request.method === 'HEAD' ? null : body.slice(start, end + 1), { status: 206, headers });
  },
};
