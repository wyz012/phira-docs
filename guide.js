/* Keep mdBook's chapter list, built-in navigation, keyboard handling and reader themes. */
(() => {
    const main = document.querySelector('#mdbook-content main')
    const menu = document.querySelector('.right-buttons')
    const sidebar = document.querySelector('#mdbook-sidebar .chapter')
    if (!main || !menu || /\/(print|404)(\.html)?$/.test(location.pathname)) return
    const base = new URL(path_to_root || './', location.href)
    const page = location.pathname.slice(base.pathname.length).replace(/(?:index)?\.html$/, '')
    const element = (name, cls, text) => {
        const node = document.createElement(name)
        node.className = cls
        if (text) node.textContent = text
        return node
    }
    const anchor = (text, href, cls = '') => {
        const node = element('a', cls, text)
        node.href = new URL(href, base).href
        return node
    }
    const archive = /^(?:pcs\/(?:methods|flow|debug|syntax|dictionary|objects|cuts|options|layers|construction)|editor\/ranking|standards|syntax|languages)$/.test(page)
        ? (page.startsWith('pcs/') ? 'pcs/language' : '') : page
    const old = anchor('旧版', 'old/' + archive, 'edition-link')
    old.title = '查看重构前的只读文档'
    menu.prepend(old)

    const syntax = anchor('PCS 语法规范', 'pcs-spec/', 'syntax-link')
    menu.prepend(syntax)

    for (const [key, label] of [['sidebar-toggle','章节目录'],['theme-toggle','切换主题'],['search-toggle','搜索文档（/）']]) {
        const button = document.getElementById('mdbook-' + key)
        if (button) {
            button.title = label
            button.setAttribute('aria-label', label)
        }
    }
    const input = document.getElementById('mdbook-searchbar')
    if (input) input.placeholder = '搜索章节、接口或错误提示…'

    sidebar?.querySelector('a.active')?.setAttribute('aria-current', 'page')
    main.classList.add('guide')
    const sections = [...main.querySelectorAll('h2[id]')]
    if (sections.length >= 4) {
        const contents = element('details','guide-contents')
        const summary = element('summary','', '本页目录 · ' + sections.length + ' 节')
        const inside = document.createElement('nav')
        inside.setAttribute('aria-label', '本页目录')
        for (const section of sections) {
            const link = element('a','',section.textContent)
            link.href = '#' + encodeURIComponent(section.id)
            inside.append(link)
        }
        contents.append(summary, inside)
        main.querySelector('h1')?.after(contents)
    }

    // mdBook doesn't ship a PCS grammar. Colour ordinary text nodes only so
    // existing markup and the bytes copied by the built-in button are intact.
    const keywords = new Set(('plugin note line block noise class interface namespace enum abstract virtual if else switch case default break continue while for foreach in return new this base static override public private protected unsafe async await cut true false null var void string int bool float double').split(' '))
    const tokens = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|#\w+|[A-Za-z_]\w*|\d+(?:\.\d+)?f?/g
    function highlightPCS(block) {
        if (block.childElementCount) return
        const code = block.textContent
        const result = document.createDocumentFragment()
        let offset = 0
        for (const match of code.matchAll(tokens)) {
            const word = match[0]
            let style
            if (word.startsWith('/')) style = 'comment'
            else if (word.startsWith('"')) style = 'string'
            else if (/^\d/.test(word)) style = 'number'
            else if (keywords.has(word) || word.startsWith('#')) style = 'keyword'
            else if (/^[A-Z]/.test(word)) style = 'title'
            else continue
            result.append(code.slice(offset, match.index), element('span','hljs-' + style,word))
            offset = match.index + word.length
        }
        result.append(code.slice(offset))
        block.replaceChildren(result)
    }

    function exercise(pre, original) {
        const card = element('div', 'pcs-play')
        const bar = element('div', 'pcs-toolbar')
        const label = element('strong', '', 'PCS 练习')
        const run = element('button', 'pcs-run', '编译运行')
        const reset = element('button', '', '重置')
        const copy = element('button', '', '复制')
        const input = element('textarea', '')
        const result = element('output', '')
        input.setAttribute('aria-label', '编辑 PCS 语句')
        input.setAttribute('autocapitalize','off')
        input.spellcheck = false
        input.rows = original.split('\n').length + 1
        input.value = original
        result.setAttribute('aria-live','polite')
        run.title = '编译运行（Ctrl + Enter）'
        let worker, timer
        function stop() {
            clearTimeout(timer)
            worker?.terminate()
            worker = null
            run.disabled = false
        }
        function show(message, state = '') {
            stop()
            result.dataset.state = state
            result.textContent = message
        }
        const ready = () => show('在本机浏览器运行 · Ctrl + Enter')
        ready()
        input.oninput = ready
        input.onkeydown = event => {
            event.stopPropagation()
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault()
                run.click()
            }
        }
        reset.onclick = () => {
            input.value = original
            ready()
        }
        copy.onclick = async () => {
            try {
                await navigator.clipboard.writeText(input.value)
                copy.textContent = '已复制'
            } catch {
                input.select()
                copy.textContent = '已选中'
            }
            setTimeout(() => {copy.textContent = '复制'}, 1400)
        }
        run.onclick = () => {
            show('正在编译…')
            run.disabled = true
            const failed = () => show('执行器未能加载，请刷新页面后重试。','error')
            try {
                const job = worker = new Worker(new URL('pcs-lesson-worker.js', base))
                job.onmessage = ({data}) => {
                    if (job !== worker) return
                    if (data.error) show(data.error,'error')
                    else show(data.lines.length ? data.lines.join('\n') : '运行完成，未输出日志。','ok')
                }
                job.onerror = () => {if (job === worker) failed()}
                timer = setTimeout(() => show('执行超时，已停止。','error'), 4000)
                job.postMessage(input.value)
            } catch { failed() }
        }
        bar.append(label, copy, reset, run)
        card.append(bar, input, result)
        pre.replaceWith(card)
    }

    // Keep metadata outside the code text. mdBook's copy action grabs only code.
    const compact = matchMedia('(max-width: 760px)')
    for (const block of main.querySelectorAll('pre > code')) {
        const lang = [...block.classList].find(key => key.startsWith('language-'))?.slice(9)
        const pre = block.parentElement
        if (!lang || !block.textContent.trim()) continue
        if (lang === 'pcs-run') {
            exercise(pre, block.textContent.trimEnd())
            continue
        }
        if (lang === 'pcs') highlightPCS(block)
        pre.dataset.syntax = ({text:'文本',output:'输出',plaintext:'文本',js:'JavaScript',rust:'Rust',sh:'Shell'})[lang] || lang.toUpperCase()
        const copy = pre.querySelector('.clip-button')
        if (copy) {
            if (pre.dataset.syntax !== '输出') {
                const wrap = element('button','guide-wrap', '换行')
                wrap.type = 'button'
                wrap.title = '自动换行'
                const setWrap = on => {
                    pre.classList.toggle('wrap-code', on)
                    wrap.setAttribute('aria-pressed', String(on))
                }
                setWrap(compact.matches)
                wrap.addEventListener('click', () => setWrap(!pre.classList.contains('wrap-code')))
                copy.before(wrap)
            }
            copy.title = '复制代码'
            copy.setAttribute('aria-label', copy.title)
        }
    }
})()
