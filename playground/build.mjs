import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'

// Link only the existing browser PCS interpreter. No app, player, auth or editor.
const dir = dirname(fileURLToPath(import.meta.url))
const web = resolve(dir, '../../phi-collab-server/web-studio')
const {buildSync} = createRequire(resolve(web, 'package.json'))('esbuild')
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n','\n')
let engine = read(resolve(web, 'src/pcs.js'))
// Build-time hooks into the pinned shape of the Web interpreter. Fail the build
// rather than silently falling back to chart startup or de-duplicated logs.
function splice(at, replacement) {
  if (engine.split(at).length !== 2) throw Error('Check Web PCS adapter: ' + at)
  engine = engine.replace(at, () => replacement)
}
splice('const warn = (loc, category, msg) => {', 'const warn = host.report || ((loc, category, msg) => {')
splice('};\n  const options = optionsFor(list,', '});\n  const options = optionsFor(list,')
splice('throw Error("无效表达式 " + t.s);', 'throw Error(t.loc + " 无效表达式 " + t.s);')
// A false while condition must terminate, not execute an empty else indefinitely.
splice('otherwise: t.s === "if" && accept("else") ? group() : [],',
       'otherwise: t.s === "if" ? (accept("else") ? group() : []) : null,')
splice('let leftType = st.type ?? st.target?.hint;', `let leftType = st.type ?? st.target?.hint;
      if (value !== missing && (!st.op || st.op === "="))
        checkScalar(leftType, value, st.t, warn);`)
splice('return {\n    log,', `return {
    runSnippet() {
      const instance = instances[0]
      const method = instance?.methods.get("RunSnippet")
      if (instances.length !== 1 || !method || method.invalid || method.fixed ||
          method.variants || instance.methods.size !== 1) throw Error('仅支持普通语句片段')
      checkBody(method.body, false, warn)
      host.onCompiled()
      fuel = 10000
      execute(call(instance, method, []), method.loc, true)
    },
    log,`)
buildSync({
  stdin: {contents:engine+'\n'+read(resolve(dir,'snippet.js')),resolveDir:resolve(web,'src')},
  bundle:true, platform:'browser', format:'iife', target:'es2022', minify:true,
  outfile:resolve(dir,'../book/pcs-lesson-worker.js'),
})
