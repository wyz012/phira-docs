(() => {
  if (window.top !== window || !document.querySelector('.right-buttons') || location.pathname === '/print') return
  const button=document.createElement('button')
  button.type='button';button.textContent='编辑'
  button.style.cssText='background:none;border:0;color:var(--fg);font:600 15px system-ui;cursor:pointer;padding:0 12px;height:46px'
  let busy=false, editor=null, last=0
  const gate='docs-last-redirect'
  async function check(force=false) {
    if(busy || !force && Date.now()-last<8000)return
    busy=true;last=Date.now()
    try{
      const res=await fetch('/_session/status',{cache:'no-store'})
      if(!res.ok)return
      if((await res.json()).edit){
        document.querySelector('.right-buttons').prepend(button)
        return
      }
      button.remove()
      if(editor?.isConnected){editor.remove(); location.reload();return}
      if(Date.now()-Number(sessionStorage.getItem(gate))<60000)return
      const auth=await fetch('https://auth.pezeditor.de/?sso=probe&client=docs',{credentials:'include',cache:'no-store'})
      if(auth.ok&&(await auth.json()).active===true){
        sessionStorage.setItem(gate,Date.now())
        location.replace('/_session/begin?to='+encodeURIComponent(location.pathname+location.search+location.hash))
      }
    } catch {} finally {busy=false}
  }
  button.onclick=async()=>{
    button.disabled=true
    try{
      if(!window.openDocsEditor) {
        const style=document.createElement('link')
        style.rel='stylesheet';style.href='/author/desk.css';document.head.append(style)
        for(const file of ['marked.umd','purify.min','diff.min','desk']){
          await new Promise((resolve,reject)=>{
            const script=document.createElement('script')
            script.src='/author/'+file+'.js';script.onload=resolve;script.onerror=reject;document.head.append(script)
          })
        }
      }
      editor=window.openDocsEditor()
    }catch{alert('编辑器加载失败，请刷新后重试。')}
    finally{button.disabled=false}
  }
  check()
  window.addEventListener('pageshow',e=>{if(e.persisted)check(true)})
  window.addEventListener('focus',()=>check())
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check(true)})
  setInterval(()=>{if(button.isConnected&&!document.hidden)check()},30000)
})()
