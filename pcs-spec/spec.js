(() => {
    const old = new Map(Object.entries({
        tokens:'lexical',file:'loading',types:'declarations',access:'declarations',
        values:'values',expressions:'expressions',statements:'statements',
        arguments:'methods',methods:'methods',ui:'bindings'
    }))
    const forward = () => {
        const dest = old.get(location.hash.slice(1))
        if (dest && /\/pcs-spec\/(?:index(?:\.html)?)?$/.test(location.pathname))
            location.replace(dest + '.html' + location.search + location.hash)
    }
    forward()
    addEventListener('hashchange', forward)
    const tutorial = document.createElement('a')
    tutorial.href = '/pcs/'
    tutorial.textContent = 'PCS 教程'
    document.querySelector('.right-buttons')?.prepend(tutorial)
    const input = document.querySelector('#mdbook-searchbar')
    if (input) input.placeholder = '搜索本规范'
})()
