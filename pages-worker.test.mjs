import assert from 'node:assert/strict'
import worker from './pages-worker.js'
import {createHash} from 'node:crypto'
const root='https://docs.pezeditor.de'
const ctx={waitUntil:p=>p}
const get=(path,headers={},method='GET')=>worker.fetch(new Request(root+path,{headers,method,body:method==='POST'?'{}':undefined}),{ASSETS:{fetch:()=>new Response('fallback')}},ctx)
let scope='read',calls=0,challenge
globalThis.caches={default:{match:async()=>null,put:async()=>{},delete:async()=>{}}}
globalThis.fetch=async(url,opts)=>{
  const b=JSON.parse(opts.body)
  if(url.endsWith('docs-bridge.php')){
    if(b.op==='asset')return b.path==='@live'?Response.json({rev:'abc'}):new Response('live:'+b.path)
    calls++;return Response.json({ok:true})
  }
  if(url.endsWith('exchange'))assert.equal(challenge,createHash('sha256').update(b.verifier).digest('hex'))
  return Response.json({session:'5'.repeat(64),scope,expires_in:120})
}
for(const path of ['/pcs/syntax','/pcs/syntax.html','/pcs-spec']){
    const response=await get(path+'?from=legacy')
    assert.equal(response.status,308)
    assert.equal(response.headers.get('location'),root+'/pcs-spec/?from=legacy')
}
assert.equal(await (await get('/pcs-spec/declarations')).text(),'fallback')
assert.equal((await get('/pcs-spec/',{},'POST')).status,405)
const begin=await get('/_session/begin?to=https://invalid.example/')
const auth=new URL(begin.headers.get('location'))
challenge=auth.searchParams.get('challenge')
const headers={cookie:begin.headers.get('set-cookie').split(';')[0]}
const code='1'.repeat(64)
assert.equal((await get('/_session/callback?code='+code+'&state=x',headers)).status,400)
const callback=()=>get('/_session/callback?code='+code+'&state='+auth.searchParams.get('state'),headers)
assert.equal((await callback()).headers.getSetCookie().length,1)
scope='docs:publish'
const ok=await callback()
assert.equal(ok.headers.get('location'),root+'/')
const cookie=ok.headers.getSetCookie().find(v=>v.startsWith('__Host-docs-session='))
assert.match(cookie,/HttpOnly; SameSite=Lax/)
assert.deepEqual(await (await get('/_session/status',{cookie})).json(),{edit:true})
assert.equal((await get('/_docs/publish',{cookie},'POST')).status,403)
assert.equal((await get('/_docs/publish',{cookie,origin:root,'content-type':'application/json'},'POST')).status,200)
assert.equal(calls,1)
assert.equal(await (await get('/editor/web')).text(),'live:editor/web.html')
assert.equal(await (await get('/pcs/')).text(),'live:pcs/index.html')
assert.equal((await get('/old?search=pcs')).headers.get('location'),root+'/old/?search=pcs')
assert.equal(await (await get('/old/pcs/reference',{cookie})).text(),'fallback')
assert.equal(await (await get('/old/searchindex-archive.js')).text(),'fallback')
assert.equal((await get('/old/_docs/publish',{cookie},'POST')).status,405)
assert.equal(calls,1)
globalThis.fetch=async()=>{throw Error('offline')}
assert.equal(await (await get('/editor/web')).text(),'fallback')
console.log('Passed: callback binding, PKCE, scope, local return, cookies, write guard, routes and offline fallback')
