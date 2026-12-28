// Runs on Cloudflare, only for addresses that are not a plain file in dist (so: videos and wrong addresses).
// Cloudflare's file hosting sends a video only as one whole file. iPhones refuse to play that, and other browsers
// have to download everything before they can jump. The build cuts each video into 1 MB parts; this puts back
// exactly the piece the player asks for.
import VIDEOS from '../.cloudflare/videos.json';

const TYPES = {mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm'};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let path = url.pathname.slice(1);
    try { path = decodeURIComponent(path); } catch { /* keep it as it came */ }
    const v = Object.hasOwn(VIDEOS, path) && VIDEOS[path];
    if (!v || !['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(request);

    const etag = `"${v.id}"`;
    const headers = new Headers({
      'content-type': TYPES[path.split('.').pop().toLowerCase()] || 'application/octet-stream',
      'accept-ranges': 'bytes', etag,
      'cache-control': 'public, max-age=86400, stale-while-revalidate=604800'
    });
    if (request.headers.get('if-none-match') === etag) return new Response(null, {status: 304, headers});

    let from = 0, to = v.size - 1, status = 200;
    const ifRange = request.headers.get('if-range');
    const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
    if (m && (m[1] || m[2]) && (!ifRange || ifRange === etag)) {
      if (m[1]) { from = +m[1]; if (m[2]) to = Math.min(+m[2], to); }
      else from = Math.max(0, v.size - +m[2]); // the last n bytes
      if (from > to) {
        headers.set('content-range', `bytes */${v.size}`);
        return new Response(null, {status: 416, headers});
      }
      status = 206;
      headers.set('content-range', `bytes ${from}-${to}/${v.size}`);
    }
    const length = to - from + 1;
    headers.set('content-length', String(length));
    if (request.method === 'HEAD') return new Response(null, {status, headers});

    const part = async i => {
      const r = await env.ASSETS.fetch(new URL(`/assets/parts/${v.id}/${i}.bin`, url));
      if (!r.ok) throw new Error(`part ${i} of ${path}: ${r.status}`);
      return r;
    };
    const a = Math.floor(from / v.part), b = Math.floor(to / v.part);
    const first = await part(a); // before answering, so a missing part is an error and not a cut-off video
    const {readable, writable} = new FixedLengthStream(length);
    (async () => {
      for (let i = a; i <= b; i++) {
        const r = i === a ? first : await part(i);
        const start = i === a ? from - i * v.part : 0, end = i === b ? to - i * v.part + 1 : v.part;
        if (start === 0 && (i < b || to === v.size - 1)) await r.body.pipeTo(writable, {preventClose: true});
        else {
          const w = writable.getWriter();
          await w.write(new Uint8Array(await r.arrayBuffer()).subarray(start, end));
          w.releaseLock();
        }
      }
      await writable.close();
    })().catch(e => writable.abort(e).catch(() => {})); // the visitor moved on, or a part failed
    return new Response(readable, {status, headers});
  }
};
