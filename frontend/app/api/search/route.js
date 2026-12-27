// Same-origin streaming proxy. No provider credentials are exposed to the browser.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const origin=request.headers.get('origin');
  const host=request.headers.get('host');
  if (origin) {
    try { if (new URL(origin).host!==host || !['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname)) return Response.json({detail:'Cross-origin request rejected.'},{status:403}); }
    catch {return Response.json({detail:'Invalid origin.'},{status:403});}
  }
  if (!(request.headers.get('content-type')||'').startsWith('application/json')) return Response.json({detail:'JSON required.'},{status:415});
  let body;
  try {body=await request.text(); if (body.length>30000) return Response.json({detail:'Request too large.'},{status:413}); JSON.parse(body);}
  catch {return Response.json({detail:'Invalid request.'},{status:400});}
  const base=process.env.WAG_API_URL||'http://127.0.0.1:8000';
  try {
    const url=new URL(base);
    if (url.protocol!=='http:' || !['127.0.0.1','localhost','[::1]'].includes(url.hostname) || url.username || url.password) throw new Error('Local API required');
    const upstream=await fetch(new URL('/search',url),{method:'POST',headers:{'Content-Type':'application/json'},body,signal:request.signal,cache:'no-store',redirect:'error'});
    if (!upstream.ok) return Response.json({detail:upstream.status===409?'Another research request is running.':upstream.status===422?'Invalid question or history.':'The research API rejected the request.'},{status:upstream.status});
    if (!upstream.body || !(upstream.headers.get('content-type')||'').includes('text/event-stream')) throw new Error('Unexpected response');
    return new Response(upstream.body,{headers:{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no','X-Content-Type-Options':'nosniff'}});
  } catch {
    return Response.json({detail:'Cannot reach the local WAG API. Start Uvicorn on port 8000.'},{status:502});
  }
}
