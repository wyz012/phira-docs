// Appended to the Web PCS module during bundling. This worker has no game host.
// Use the interpreter's own tokenizer, parser, method dispatcher and fuel meter.
const excluded = new Set((
  '# plugin namespace override class interface enum using async await unsafe cut ' +
  'RunSnippet Code Permission Granted Main Input Stats Time Playback Judge SystemUI UI ' +
  'File Screen Json Environment Options Traverse Broadcast'
).split(' '))
function checkBody(body, loop, report) {
  for (const st of body) {
    if (!loop && ['break','continue'].includes(st.flow))
      report(st.t.loc, '语句', st.flow + ' 缺少外层循环')
    if (st.scope) checkBody(st.scope, loop, report)
    if (st.body) checkBody(st.body, loop || st.t.s !== 'if', report)
    if (st.otherwise) checkBody(st.otherwise, loop, report)
  }
}
function checkScalar(type, value, t, report) {
  const expected = ({int:'number',double:'number',float:'number',bool:'boolean',string:'string'})[type]
  if (typeof expected === 'string' && typeof value !== expected && value !== null)
    report(t.loc, '类型', '值与 ' + type + ' 类型不匹配')
}
function snippet(source) {
  if (typeof source !== 'string' || source.length > 4096) throw Error('每次最多输入 4096 个字符')
  let depth = 0, count = 0, size = 0
  const lines = []
  const fail = (line, column, message) => {
    throw Error('第 ' + line + ' 行，第 ' + column + ' 列 · ' + message)
  }
  for (const match of source.matchAll(token)) {
    const s = match[0]
    if (/^\s|^\/\/|^\/\*/.test(s)) continue
    const before = source.slice(0, match.index).split('\n')
    const here = msg => fail(before.length, [...before.at(-1)].length + 1, msg)
    if (++count > 768) here('片段过长，请分段运行')
    if (excluded.has(s)) here('网页练习不支持 ' + s + '。请只输入普通语句。')
    if (s === '{' && ++depth > 24) here('嵌套超过 24 层')
    if (s === '}' && --depth < 0) here('多余的右花括号')
  }
  if (depth) fail(source.split('\n').length, 1, '缺少右花括号')
  if (!count) throw Error('请输入 PCS 语句')
  let stage = '编译'
  function report(loc, kind, msg) {
    if (kind === '日志') {
      if (lines.length >= 64 || (size += msg.length) > 8192) throw Error('日志超过 64 行或 8192 个字符')
      lines.push(msg)
      return
    }
    if (/^第 \d+ 行，第 \d+ 列 · |^(?:编译|运行)失败 · /.test(msg)) throw Error(msg)
    const m = /PCS:(\d+):(\d+)/.exec(msg + ' ' + loc)
    const reason = stage + '失败 · ' + String(msg).replace(/PCS:\d+:\d+\s*/g,'').slice(0,240)
    if (!m || Number(m[1]) < 2) throw Error(reason)
    fail(Math.min(source.split('\n').length,Math.max(1,Number(m[1])-1)),m[2],reason)
  }
  const program = runtime({
    list:[{path:'PCS', id:'lesson', source:'plugin Lesson { void RunSnippet() {\n' + source + '\n} }'}],
    cfg:{types:[{id:1, name:'Lesson', scriptId:'lesson'}], startup:[{typeId:1}]},
  }, {lines:[], report, onCompiled() {stage = '运行'}})
  program.runSnippet()
  return lines
}
self.onmessage = ({data}) => {
  try { self.postMessage({lines:snippet(data)}) }
  catch (error) { self.postMessage({error:String(error.message).slice(0,360)}) }
}
