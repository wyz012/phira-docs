const DOCS = 'https://docs.pezeditor.de'
const AUTH = 'https://auth.pezeditor.de/'
const ID = '__Host-docs-session', FLOW = '__Host-docs-flow'
const hex = bytes => [...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('')
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)))
const cookie = (req,name) => (req.headers.get('Cookie')||'').split(/;\s*/).find(x=>x.startsWith(name+'='))?.slice(name.length+1)||''
const set = (name,value,age) => name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age
const privateHeaders = {'cache-control':'private, no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-frame-options':'DENY'}
const json = (data,status=200)=>Response.json(data,{status,headers:privateHeaders})
function redirect(location,...cookies) {
    const headers = new Headers({...privateHeaders,location})
    for(const c of cookies) headers.append('set-cookie',c)
    return new Response(null,{status:303,headers})
}
function post(url,data,timeout=10000){
    return fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),redirect:'manual',signal:AbortSignal.timeout(timeout)})
}
const auth = (op,data) => post(AUTH+'?sso='+op,{client:'docs',...data})
const bridge = (data,timeout) => post(AUTH+'docs-bridge.php',data,timeout)
function local(s) {
    try {
        const u=new URL(s,DOCS)
        if(u.origin===DOCS && !u.pathname.startsWith('/_') && s.length<650) return u.href
    }catch{}
    return DOCS+'/'
}
async function internal(r,u,ctx) {
    const route=u.pathname, token=cookie(r,ID)
    if(u.origin!==DOCS)return json({},404)
    if(route==='/_session/begin' && r.method==='GET'){
        const state=random(),verifier=random()
        const challenge=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)))
        const to=local(u.searchParams.get('to')||'/')
        return redirect(AUTH+'?sso=authorize&client=docs&state='+state+'&challenge='+challenge,
            set(FLOW,state+':'+verifier+':'+encodeURIComponent(to),300))
    }
    if(route==='/_session/callback' && r.method==='GET'){
        const [state,verifier,to]=cookie(r,FLOW).split(':')
        const reset=set(FLOW,'',0)
        if(!state||state!==u.searchParams.get('state')||!/^[a-f0-9]{64}$/.test(verifier||''))return json({error:'登录请求已失效'},400)
        const dest=local(decodeURIComponent(to||'/')),code=u.searchParams.get('code')
        if(!/^[a-f0-9]{64}$/.test(code||''))return redirect(dest,reset)
        const res=await auth('exchange',{verifier,code})
        const data=res.ok?await res.json():{}
        if(data.scope!=='docs:publish'||!/^[A-Za-z0-9._~-]{16,512}$/.test(data.session||''))return redirect(dest,reset)
        return redirect(dest,reset,set(ID,data.session,Math.min(2592000,Number(data.expires_in)||3600)))
    }
    if(route==='/_session/status' && r.method==='GET'){
        if(!token)return json({edit:false})
        const res=await auth('session',{session:token})
        if(!res.ok&&res.status>=500)return json({error:'认证暂不可用'},503)
        return json({edit:res.ok&&(await res.json()).scope==='docs:publish'})
    }
    if(r.method!=='POST'||r.headers.get('Origin')!==DOCS||r.headers.get('Content-Type')!=='application/json'||!token)
        return json({error:'请登录后再试'},403)
    if(route==='/_session/logout'){
        const res=await auth('revoke',{session:token})
        if(!res.ok&&res.status>=500)return json({error:'退出失败，请重试'},503)
        const result=json({ok:true});result.headers.append('set-cookie',set(ID,'',0));return result
    }
    if(!/^\/_docs\/(open|read|save|image|thumbnail|history|publish)$/.test(route))return json({},404)
    if(Number(r.headers.get('Content-Length'))>3500000)return json({error:'文件过大'},413)
    const op=route.slice(7)
    const res=await bridge({op,token,data:await r.json()},75000)
    if(res.ok && op==='publish')await caches.default.delete(DOCS+'/_live')
    if(!res.ok && ![401,403,404,409,422,423,503].includes(res.status))return json({error:'发布服务暂不可用'},502)
    return json(await res.json(),res.status)
}
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2',pez:'application/octet-stream',txt:'text/plain; charset=utf-8'}
async function current(ctx){
    const key=DOCS+'/_live', cache=caches.default
    const hit=await cache.match(key)
    if(hit)return hit.text()
    const res=await bridge({op:'asset',path:'@live'},4500)
    if(!res.ok)throw Error()
    const {rev}=await res.json()
    ctx.waitUntil(cache.put(key,new Response(rev,{headers:{'cache-control':'public,max-age=15'}})))
    return rev
}
async function live(r,u,ctx){
    let path=u.pathname.slice(1)
    if(path.startsWith('author/')||!/^[A-Za-z0-9_./-]*$/.test(path)||path.includes('..')||path.startsWith('_'))return
    if(!path||path.endsWith('/'))path+='index.html'
    if(!path.split('/').pop().includes('.'))path+='.html'
    const ext=path.split('.').pop(),mime=types[ext]
    if(!mime)return
    const rev=await current(ctx)
    if(!rev)return
    const key=DOCS+'/_built/'+rev+'/'+path
    let asset=await caches.default.match(key)
    if(!asset){
        let res=await bridge({op:'asset',path},8000)
        if(res.status===404 && path.endsWith('.html')&&!u.pathname.endsWith('/')){
            const folder=path.slice(0,-5)+'/index.html'
            res=await bridge({op:'asset',path:folder})
            if(res.ok)return Response.redirect(DOCS+u.pathname+'/'+u.search,302)
        }
        if(!res.ok)return
        asset=new Response(res.body,{headers:{'content-type':mime,'cache-control':'public, max-age=86400','x-docs-revision':rev,'x-content-type-options':'nosniff'}})
        ctx.waitUntil(caches.default.put(key,asset.clone()))
    }
    const out=new Response(r.method==='HEAD'?null:asset.body,asset)
    out.headers.set('cache-control',/[-.][a-f0-9]{8}\./.test(path)?'public,max-age=86400':'no-cache')
    return out
}
export default {
    async fetch(r,env,ctx) {
        const u=new URL(r.url)
        if (/^\/pcs\/syntax(?:\.html|\/)?$/.test(u.pathname))
            return Response.redirect(u.origin+'/pcs-spec/'+u.search,308)
        // The specification has an independent build, navigation and search index.
        if(u.pathname==='/pcs-spec'||u.pathname.startsWith('/pcs-spec/')){
            if(!['GET','HEAD'].includes(r.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}})
            if(u.pathname==='/pcs-spec')return Response.redirect(u.origin+'/pcs-spec/'+u.search,308)
            return env.ASSETS.fetch(r)
        }
        // Keep the frozen edition out of the online authoring and live revision paths.
        if(u.pathname==='/old'||u.pathname.startsWith('/old/')){
            if(!['GET','HEAD'].includes(r.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}})
            if(u.pathname==='/old')return Response.redirect(u.origin+'/old/'+u.search,308)
            return env.ASSETS.fetch(r)
        }
        if(/^\/_(session|docs)(\/|$)/.test(u.pathname)){
            try{return await internal(r,u,ctx)}catch{return json({error:'暂时无法连接文档服务，请重试'},503)}
        }
        if(u.pathname.startsWith('/_'))return new Response(null,{status:404})
        if(u.origin===DOCS&&['GET','HEAD'].includes(r.method)){
            // Shell assets are owned by the Git maintainer. Uploaded images are content addressed.
            if (/\.(css|js|woff2|svg|png|jpg|pez|txt)$/.test(u.pathname)) {
                const bundled=await env.ASSETS.fetch(r)
                if(bundled.ok||bundled.status===304)return bundled
            }
            try{const built=await live(r,u,ctx);if(built)return built}catch{}
        }
        return env.ASSETS.fetch(r)
    }
}
