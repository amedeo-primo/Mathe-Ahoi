// ---------- Netz: schlanke Aufrufe an PostgREST (Supabase oder selbst betrieben), ohne externe Bibliothek ----------
const NET={rest:CONFIG.rest||(CONFIG.url?CONFIG.url.replace(/\/$/,'')+'/rest/v1':''),auth:CONFIG.auth||(CONFIG.url?CONFIG.url.replace(/\/$/,'')+'/auth/v1':''),anon:CONFIG.anon||''};
// Neue Supabase-Schlüssel (sb_publishable_…) sind kein JWT und gehören nur in den apikey-Header.
const isJwt=k=>/^[\w-]+\.[\w-]+\.[\w-]+$/.test(k||'');
function authHeaders(bearer){const h={'Content-Type':'application/json','apikey':NET.anon};const b=bearer||(isJwt(NET.anon)?NET.anon:'');if(b)h.Authorization='Bearer '+b;return h}
async function rpc(fn,args,bearer){
  const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),10000);
  try{
    const r=await fetch(NET.rest+'/rpc/'+fn,{method:'POST',signal:ctl.signal,
      headers:authHeaders(bearer),
      body:JSON.stringify(args||{})});
    const txt=await r.text();let j=null;try{j=txt?JSON.parse(txt):null}catch(e){}
    if(r.status>=500){const e=new Error('offline');e.offline=true;throw e}
    if(!r.ok){const e=new Error((j&&(j.message||j.msg))||('HTTP '+r.status));e.status=r.status;e.code=j&&j.code;throw e}
    return j;
  }catch(e){if(e.offline||e.name==='AbortError'||e instanceof TypeError){const x=new Error('offline');x.offline=true;throw x}throw e}
  finally{clearTimeout(tm)}
}
