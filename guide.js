/* Build navigation from mdBook's own table of contents so published edits,
 * keyboard shortcuts and the previous / next links use the same sequence. */
(() => {
    const main = document.querySelector('#mdbook-content main')
    const menu = document.querySelector('.right-buttons')
    const sidebar = document.querySelector('#mdbook-sidebar .chapter')
    if (!main || !menu || !sidebar || /\/(print|404)(\.html)?$/.test(location.pathname)) return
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
    const archive = /^(?:pcs\/(?:methods|flow|debug|dictionary|objects|cuts|options|layers|construction)|editor\/ranking|standards|languages)$/.test(page)
        ? (page.startsWith('pcs/') ? 'pcs/language' : '') : page
    const old = anchor('旧版', 'old/' + archive, 'edition-link')
    old.title = '查看重构前的只读文档'
    menu.prepend(old)

    const toolbar = menu.parentElement
    const top = element('nav', 'guide-top')
    top.setAttribute('aria-label', '文档栏目')
    for (const [name, path, route, short] of [
        ['文档首页', 'index.html', /^$/, '首页'],
        ['编辑器', 'editor/workflow.html', /^editor\//],
        ['PCS 教程', 'pcs/index.html', /^pcs\//, 'PCS'],
        ['语言索引', 'languages.html', /^(languages|uml\/|chart-standard\/extra\/effect\/custom-shader)/],
        ['谱面格式', 'chart-standard/chart-format/index.html', /^chart-standard\//],
        ['文档规范', 'standards.html', /^standards$/, '规范']
    ]) {
        const link = anchor(name, path)
        if (short) {
            link.setAttribute('aria-label', name)
            link.dataset.short = short
        }
        if (!top.querySelector('[aria-current]') && route.test(page)) link.setAttribute('aria-current','location')
        top.append(link)
    }
    toolbar.insertBefore(top, menu)
    toolbar.querySelector('.menu-title').textContent = 'Pezeditor 文档'
    const brand = anchor('Pezeditor', 'index.html', 'guide-brand')
    brand.append(element('span', '', '文档'))
    sidebar.before(brand)
    for (const [key, label] of [['sidebar-toggle','章节目录'],['theme-toggle','切换主题'],['search-toggle','搜索文档（/）']]) {
        const button = document.getElementById('mdbook-' + key)
        if (button) {
            button.title = label
            button.setAttribute('aria-label', label)
        }
    }
    const input = document.getElementById('mdbook-searchbar')
    if (input) input.placeholder = '搜索章节、接口或错误提示…'

    const links = [...sidebar.querySelectorAll('a[href]')]
    const title = link => link.textContent.replace(/^[\d.]+\s*/, '')
    const current = sidebar.querySelector('a.active')
    if (current) {
        current.setAttribute('aria-current', 'page')
        const trail = element('nav','guide-trail')
        trail.setAttribute('aria-label','当前位置')
        let item = current.closest('li')
        while (item) {
            const link = item.querySelector('a[href]')
            if (link) trail.prepend(anchor(title(link),link.href))
            item = item.parentElement.closest('li')
        }
        if (trail.childElementCount > 1) main.before(trail)
    }
    const nav = element('nav','guide-pagination')
    for (const [direction, label] of [['previous','上一篇'],['next','下一篇']]) {
        const target = document.querySelector('.nav-wrapper .' + direction)
        const chapter = target && links.find(link => link.href === target.href)
        if (!chapter) continue
        const link = anchor(title(chapter),chapter.href,'guide-' + direction)
        const prefix = element('span','',label)
        link.prepend(prefix)
        nav.append(link)
    }
    if (nav.childElementCount) {
        const first = nav.cloneNode(true)
        first.setAttribute('aria-label','相邻章节')
        nav.setAttribute('aria-label','继续阅读')
        main.before(first)
        main.after(nav)
        document.documentElement.classList.add('guide-navigation')
    }
    main.classList.add('guide')
    const sections = [...main.querySelectorAll('h2[id]')]
    if (sections.length > 1) {
        sidebar.classList.add('guide-chapters')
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
        main.before(contents)
        const wide = matchMedia('(min-width: 1360px)')
        contents.open = wide.matches
        wide.addEventListener('change', () => { contents.open = wide.matches })
        inside.addEventListener('click', () => {
            if (!wide.matches) contents.open = false
        })
        if ('IntersectionObserver' in window) {
            const visible = new Set()
            const observer = new IntersectionObserver(entries => {
                for (const entry of entries) {
                    if (entry.isIntersecting) visible.add(entry.target)
                    else visible.delete(entry.target)
                }
                const active = sections.findIndex(section => visible.has(section))
                if (active >= 0) {
                    inside.querySelector('[aria-current]')?.removeAttribute('aria-current')
                    inside.children[active].setAttribute('aria-current','location')
                }
            }, {rootMargin:'-90px 0px -35% 0px'})
            for (const heading of sections) observer.observe(heading)
        }
    }

    // mdBook doesn't ship a PCS grammar. Colour ordinary text nodes only so
    // existing markup and the bytes copied by the built-in button are intact.
    const keywords = new Set(('plugin note line class interface namespace enum if else switch case default break continue while for foreach in return new this base static override public private protected unsafe async await cut true false null var void string int bool float double').split(' '))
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

    // Keep metadata outside the code text. mdBook's copy action grabs only code.
    const compact = matchMedia('(max-width: 760px)')
    for (const block of main.querySelectorAll('pre > code')) {
        const lang = [...block.classList].find(key => key.startsWith('language-'))?.slice(9)
        const pre = block.parentElement
        if (!lang || !block.textContent.trim()) continue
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
