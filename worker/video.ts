/** 動画を、求められた範囲だけ返す。静的ファイルの配信は範囲の指定を無視するが、iPhone の Safari はそれだと再生できない */
export async function serveVideo(request: Request, assets: Fetcher): Promise<Response> {
  // 途中までの結果や「変更なし」ではなく、必ず全体を受け取ってから切り出す
  const whole = await assets.fetch(new Request(request.url, { method: request.method }));
  if (!whole.ok) return whole;
  const headers = new Headers(whole.headers);
  headers.set('accept-ranges', 'bytes');
  headers.set('cache-control', 'public, max-age=604800');
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '');
  if (request.method !== 'GET' || !range || (!range[1] && !range[2]))
    return new Response(whole.body, { status: 200, headers });

  const body = await whole.arrayBuffer();
  const size = body.byteLength;
  // 始まりがないときは、終わりから数えた長さ
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end) {
    headers.set('content-range', `bytes */${size}`);
    headers.delete('content-length');
    return new Response(null, { status: 416, headers });
  }
  headers.set('content-range', `bytes ${start}-${end}/${size}`);
  headers.set('content-length', String(end - start + 1));
  return new Response(body.slice(start, end + 1), { status: 206, headers });
}
