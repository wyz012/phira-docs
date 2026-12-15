/* Reader navigation is independent of the sign-in and authoring service. */
(() => {
    const main = document.querySelector('#mdbook-content main')
    const menu = document.querySelector('.right-buttons')
    if (!main || !menu || /\/(print|404)(\.html)?$/.test(location.pathname)) return

    const base = new URL(path_to_root || './', location.href)
    const page = location.pathname.slice(base.pathname.length)
    const old = document.createElement('a')
    old.className = 'edition-link'
    old.textContent = '旧版'
    old.title = '查看重构前的只读文档'
    const source = /^pcs\/(methods|flow|debug)(\.html)?$/.test(page) ? 'pcs/language' : page
    old.href = new URL('old/' + source, base).href
    menu.prepend(old)

    if (!/^(pcs|editor)\//.test(page)) return
    main.classList.add('guide')
    const sections = [...main.querySelectorAll('h2[id]')]
    if (sections.length < 4) return
    const contents = document.createElement('details')
    contents.className = 'guide-contents'
    const summary = document.createElement('summary')
    summary.textContent = '本页目录 · ' + sections.length + ' 节'
    contents.append(summary)
    const nav = document.createElement('nav')
    nav.setAttribute('aria-label', '本页目录')
    for (const item of sections) {
        const link = document.createElement('a')
        link.href = '#' + encodeURIComponent(item.id)
        link.textContent = item.textContent
        nav.append(link)
    }
    contents.append(nav)
    main.querySelector('h1')?.after(contents)
})()
