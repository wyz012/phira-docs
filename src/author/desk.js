window.openDocsEditor = function(){
  const dialog=document.createElement('dialog')
  dialog.id='docdesk'
  dialog.setAttribute('aria-label','编辑文档')
  dialog.innerHTML='<header><strong>编辑文档</strong><select id="dd-page" aria-label="选择章节"></select><button id="dd-new">新建章节</button><button id="dd-publish">发布</button><button id="dd-close">关闭</button></header>'+
    '<nav><button id="dd-toggle" class="mobile">预览</button><button id="dd-image">插入图片</button><input id="dd-file" type="file" accept="image/png,image/jpeg" hidden><button id="dd-menu">目录</button><button id="dd-history">历史</button><button id="dd-clean">丢弃草稿</button><button id="dd-logout">退出登录</button></nav>'+
    '<div id="dd-panel" class="panel" hidden></div><div class="area"><textarea id="dd-text" spellcheck="false" aria-label="Markdown 源码" placeholder="用 Markdown 编写章节"></textarea><article id="dd-render" aria-label="实时预览"></article></div>'+
    '<footer><output aria-live="polite"></output><span id="dd-rev"></span></footer>'
  document.body.append(dialog);dialog.showModal()
  dialog.addEventListener('keydown',e=>e.stopPropagation())
  const $=id=>dialog.querySelector('#dd-'+id)
  const area=$('text'),panel=$('panel'),page=$('page'),out=dialog.querySelector('output')
  let base,version,rows=[],path='',source,dirty=false,busy=false,timer,queue=Promise.resolve(),seq=0,hasDraft=false
  const images=new Map()
  const say=(msg,error=false)=>{out.textContent=msg;out.toggleAttribute('data-failed',error)}
  const fail=e=>say(e.message||'操作失败，草稿仍可复制。',true)
  const url=p=>'/'+p.replace(/(^|\/)README\.md$/,'$1').replace(/(^|\/)index\.md$/,'$1').replace(/\.md$/,'')
  const current=()=>rows.find(r=>url(r.path)===location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/'))?.path||'README.md'
  async function api(op,data={}){
    const res=await fetch(op==='logout'?'/_session/logout':'/_docs/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
    const obj=await res.json()
    if(res.status===409 && op==='publish'&&!data.undo)throw Error('发现新版本，草稿已保留。关闭后再点编辑，对照最新内容合并。')
    if(!res.ok)throw Error(obj.error||'服务暂不可用，请重试')
    return obj
  }
  function lock(fn){
    return async(...args)=>{
      if(busy)return
      busy=true
      dialog.querySelectorAll('button,select,textarea,input').forEach(x=>x.disabled=true)
      try{await fn(...args)}catch(e){fail(e)}
      finally{busy=false;dialog.querySelectorAll('button,select,textarea,input').forEach(x=>x.disabled=false)}
    }
  }
  function render(){
    const target=$('render')
    target.replaceChildren(DOMPurify.sanitize(marked.parse(area.value),{
      RETURN_DOM_FRAGMENT:true,USE_PROFILES:{html:true},SANITIZE_NAMED_PROPS:true,
      FORBID_TAGS:['style','input','form','iframe','button','video','audio','source','picture'],
      FORBID_ATTR:['style','srcset','name','id']
    }))
    target.querySelectorAll('a').forEach(a=>a.removeAttribute('href'))
    for(const img of target.querySelectorAll('img')){
      let src;try{src=new URL(img.getAttribute('src')||'',location.origin+'/'+path)}catch{img.remove();continue}
      if(src.origin!==location.origin||!/^\/[\w./-]+\.(png|jpe?g)$/i.test(src.pathname)){img.removeAttribute('src');continue}
      const name=src.pathname.split('/').pop()
      img.src=images.get(name)||src.href
      if(/^[a-f0-9]{64}\.(png|jpg)$/.test(name)&&!images.has(name)){
        img.onerror=async()=>{img.onerror=null;try{
          const {data}=await api('thumbnail',{name})
          if(data){images.set(name,'data:image/'+(name.endsWith('jpg')?'jpeg':'png')+';base64,'+data);img.src=images.get(name)}
        }catch{}}
      }
    }
  }
  const snapshot=()=>({base,path,rows,body:area.value})
  function save(){
    clearTimeout(timer)
    queue=queue.catch(()=>{}).then(async()=>{
      if(!dirty)return
      const id=seq
      say('正在保存草稿…')
      const res=await api('save',{draft:snapshot(),version})
      version=res.version;hasDraft=true
      if(id===seq){dirty=false;say('草稿已自动保存')}
    })
    return queue
  }
  function change(){
    dirty=true;seq++;say('尚未保存')
    clearTimeout(timer);timer=setTimeout(()=>save().catch(fail),650)
  }
  function fill(){
    page.replaceChildren(...rows.map(r=>new Option('　'.repeat(r.depth)+r.title,r.path)))
    page.value=path
    $('rev').textContent='基于 '+base.slice(0,8)
    panel.hidden=true;render()
  }
  async function load(p){
    const {body,head}=await api('read',{path:p,ref:base})
    if(head!==base)throw Error('版本发生变化，请重开编辑器')
    area.value=body;path=p;fill();say('Markdown · 实时预览')
  }
  async function start(){
    say('正在读取文档…')
    source=await api('open');({head:base,version,rows}=source);rows=structuredClone(rows)
    const d=source.draft
    if(d){
      path=d.path;rows=d.rows;base=d.base;area.value=d.body;hasDraft=true;fill()
      if(source.head===base)say('已恢复上次草稿')
      else {
        say('线上已有新版本，请先对照差异再合并。',true)
        await compare(source.head,true)
      }
    }else await load(current())
  }
  async function discard(){
    await save()
    if(hasDraft){
      if(!confirm('将丢弃当前草稿、未发布的目录修改和插图。继续吗？'))return false
      version=(await api('save',{version,draft:null})).version
      hasDraft=false
    }
    return true
  }
  function row(){
    const line=document.createElement('div');line.className='row'
    panel.hidden=false;panel.replaceChildren(line);return line
  }
  function action(line,label,fn){
    const btn=document.createElement('button');btn.textContent=label;btn.onclick=lock(fn);line.append(btn)
  }
  async function compare(ref,conflict=false){
    const exists=source.rows.some(r=>r.path===path)
    const previous=exists?(await api('read',{path,ref})).body:''
    const line=row(),diff=document.createElement('pre')
    line.append(conflict?'最新版 → 草稿':'当前文字 → '+ref.slice(0,8))
    const parts=Diff.diffLines(...(conflict?[previous,area.value]:[area.value,previous]),{timeout:400})
    for(const part of parts||[{value:previous}]){
      const tag=document.createElement(part.added?'ins':part.removed?'del':'span')
      tag.textContent=part.value;diff.append(tag)
    }
    panel.append(diff)
    if(conflict)action(line,'已手动合并，采用最新目录',async()=>{
      if(!confirm('保留编辑框中的文字并采用线上目录，之后可重新发布。确认已合并其他人的修改？'))return
      const added=rows.find(r=>r.path===path);base=source.head;rows=structuredClone(source.rows);if(!exists)rows.push({...added,depth:0});fill();change()
    })
    else action(line,'恢复为草稿',()=>{area.value=previous;panel.hidden=true;render();change()})
    action(line,'收起',()=>panel.hidden=true)
  }
  async function reviewPublication(undo){
    const plan=await api('history',{path,undo,base})
    const line=row()
    line.append('撤回预览 · '+undo.slice(0,8))
    function difference(title,a,b){
      if(a===b)return
      const box=document.createElement('pre')
      const label=document.createElement('strong')
      label.textContent=title+' · 红色为这次发布的内容，绿色为将恢复的内容\n'
      box.append(label)
      const parts=Diff.diffLines(a,b,{timeout:450})
      for(const part of parts||[{removed:true,value:a},{added:true,value:b}]){
        const tag=document.createElement(part.added?'ins':part.removed?'del':'span')
        const lines=part.value.trimEnd().split('\n')
        tag.textContent=(!part.added&&!part.removed&&lines.length>6?[...lines.slice(0,2),'…',...lines.slice(-2)]:lines).join('\n')+'\n'
        box.append(tag)
      }
      panel.append(box)
    }
    const listing=rows=>rows.map(r=>'  '.repeat(r.depth)+r.title+' · '+r.path).join('\n')
    difference('目录',listing(plan.newRows),listing(plan.oldRows))
    difference('正文和插图引用',plan.published,plan.previous)
    const message=document.createElement('pre')
    message.textContent=plan.blocked||'恢复本次修改前的内容。不会删除任何章节或图片文件。'
    if(plan.images.length)message.textContent+='\n保留本次上传的图片 '+plan.images.length+' 张'
    panel.append(message)
    if(!plan.blocked)action(line,'确认撤回并发布',async()=>{
      if(dirty||hasDraft)throw Error('请先发布或丢弃当前草稿，再撤回历史修改。')
      if(!confirm('确认撤回该次修改并发布为新版本？已有章节、图片文件和提交记录都会保留。'))return
      say('正在核对最新版本并发布…')
      const result=await api('publish',{path,base,version,undo})
      location.assign(url(path)+'?published='+result.head.slice(0,8))
    })
    action(line,'返回历史',()=>{setTimeout(()=>$('history').click(),0)})
    panel.scrollTop=0
  }
  $('history').onclick=lock(async()=>{
    if(source.head!==base){await compare(source.head,true);return}
    const {history}=await api('history',{path})
    const line=row(),sel=document.createElement('select')
    sel.setAttribute('aria-label','历史版本')
    for(const [ref,date,own,menuOnly] of history)sel.add(new Option(date+' · '+ref.slice(0,8)+(menuOnly?' · 仅目录':'')+(own?' · 我的发布':''),ref))
    line.append(sel)
    action(line,'比较差异',()=>compare(sel.value))
    action(line,'预览撤回',()=>reviewPublication(sel.value))
    const undoButton=line.lastChild,compareButton=undoButton.previousElementSibling
    sel.onchange=()=>{
      undoButton.hidden=!history[sel.selectedIndex]?.[2]
      compareButton.hidden=!!history[sel.selectedIndex]?.[3]
    }
    sel.onchange()
    action(line,'收起',()=>panel.hidden=true)
  })
  $('menu').onclick=()=>{
    const line=row(),title=document.createElement('input')
    title.value=rows.find(r=>r.path===path).title;title.setAttribute('aria-label','目录标题')
    line.append(title)
    const index=()=>rows.findIndex(r=>r.path===path)
    const end=i=>{let j=i+1;while(j<rows.length&&rows[j].depth>rows[i].depth)j++;return j}
    function update(move,depth){
      const i=index(),n=rows[i].depth,j=end(i)
      if(i===0 && (move||depth))throw Error('首页位置固定')
      if(!title.value.trim())throw Error('请填写标题')
      if(depth){
        if(n+depth<0||n+depth>8||n+depth>rows[i-1].depth+1)throw Error('无法继续缩进')
        for(let k=i;k<j;k++)rows[k].depth+=depth
      }else if(move){
        let dst=j
        if(move<0){dst=i-1;while(dst>0&&rows[dst].depth>n)dst--}
        if(dst<=0||dst===rows.length||rows[dst].depth!==n)throw Error('已到同级边界')
        const begin=move<0?dst:end(dst)-(j-i)
        rows.splice(begin,0,...rows.splice(i,j-i))
      }
      rows[index()].title=title.value.trim();fill();panel.hidden=false;change()
    }
    for(const [label,m,n] of [['改名',0,0],['上移',-1,0],['下移',1,0],['提升一级',0,-1],['缩进一级',0,1]])action(line,label,()=>update(m,n))
    action(line,'完成',()=>panel.hidden=true)
  }
  $('new').onclick=lock(async()=>{
    const title=prompt('新章节标题')?.trim()
    if(!title)return
    const slug=prompt('网页短名，例如 note-tips')?.trim()
    if(!slug)return
    const p='editor/'+slug+'.md'
    if(!/^[a-z][a-z0-9-]{1,62}$/.test(slug)||source.rows.some(r=>r.path===p)||slug==='index')throw Error('请使用未占用的英文小写短名，允许数字和短横线')
    if(!await discard())return
    base=source.head;rows=structuredClone(source.rows)
    let i=rows.findIndex(r=>r.path==='editor/workflow.md')+1
    while(i<rows.length&&rows[i].depth>0)i++
    rows.splice(i,0,{path:p,title,depth:1});path=p;area.value='# '+title+'\n\n';fill();change()
  })
  page.onchange=lock(async()=>{
    const next=page.value;page.value=path
    if(await discard()){rows=structuredClone(source.rows);base=source.head;await load(next)}
  })
  $('clean').onclick=lock(async()=>{if(await discard())await start()})
  $('image').onclick=()=>$('file').click()
  $('file').onchange=lock(async()=>{
    const file=$('file').files[0];$('file').value=''
    if(!file)return
    if(file.size>2500000)throw Error('请先压缩到 2.5 MB 以内')
    await save()
    const data=await new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)
    })
    const {name}=await api('image',{data:data.split(',')[1]})
    images.set(name,data)
    area.setRangeText('![图片说明](/editor/images/'+name+')',area.selectionStart,area.selectionEnd,'end')
    render();change()
  })
  $('toggle').onclick=()=>{$('toggle').textContent=dialog.classList.toggle('preview')?'编辑':'预览'}
  $('publish').onclick=lock(async()=>{
    if(!confirm('将当前章节和目录修改发布到正式文档站？'))return
    await save();say('正在检查版本、构建并发布…')
    const result=await api('publish',{...snapshot(),version})
    version=result.version;hasDraft=false;dirty=false
    say('发布成功 · '+result.head.slice(0,8))
    location.assign(url(path)+'?published='+result.head.slice(0,8))
  })
  area.oninput=()=>{change();render()}
  const warn=e=>{if(dirty&&dialog.isConnected){e.preventDefault();e.returnValue=''}}
  window.addEventListener('beforeunload',warn)
  function close(){window.removeEventListener('beforeunload',warn);dialog.close();dialog.remove()}
  $('close').onclick=lock(async()=>{await save();close()})
  dialog.oncancel=e=>{e.preventDefault();$('close').click()}
  $('logout').onclick=lock(async()=>{await save();await api('logout');close();location.reload()})
  lock(start)()
  return dialog
}

