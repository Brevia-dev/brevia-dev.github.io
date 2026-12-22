// Safari (iPhone) ne lit une vidéo que si le serveur répond aux demandes partielles (206), ce que Pages ne fait pas seul.
export async function onRequestGet({request, env}) {
  const r = await env.ASSETS.fetch(new Request(new URL(request.url).href)); if (r.status !== 200) return r;
  const b = await r.arrayBuffer(), n = b.byteLength, h = {"Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=86400"};
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || ""); if (!m || (!m[1] && !m[2])) return new Response(b, {headers: h});
  const a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (a > z) return new Response(null, {status: 416, headers: {...h, "Content-Range": `bytes */${n}`}});
  return new Response(b.slice(a, z + 1), {status: 206, headers: {...h, "Content-Range": `bytes ${a}-${z}/${n}`}});
}
