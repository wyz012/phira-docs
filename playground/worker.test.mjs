import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
let result
globalThis.self = {postMessage: data => {result=data}}
await import('../book/pcs-lesson-worker.js')
function run(data) {
  result=undefined
  self.onmessage({data})
  return result
}
for (const [page, expected] of Object.entries({
  language:[['还差 3 个'],['false']],
  flow:[['共 4 个音符'],['10'],['3','2','1'],['第 2 拍','第 4 拍','第 6 拍']]
})) test(page, () => {
  const md = readFileSync(new URL('../src/pcs/'+page+'.md',import.meta.url),'utf8')
  const blocks = [...md.matchAll(/```pcs-run\r?\n([\s\S]*?)```/g)]
  assert.equal(blocks.length, expected.length)
  blocks.forEach(([,source],i) => assert.deepEqual(run(source),{lines:expected[i]}))
})
test('independent snippets, repeated output and short-circuit exit',() => {
  assert.deepEqual(run('int n=2; while(n>0){Log.Info(3);n--;}'),{lines:['3','3']})
  assert.deepEqual(run('while(false){}'), {lines:[]})
  assert.match(run('Log.Info(n);').error,/运行失败/)
  assert.deepEqual(run('Log.Info("Main");'),{lines:['Main']})
})
test('locations, boundaries and resource limits',() => {
  for(const [src, pattern] of [
    ['int a=4;\nint b=;',/第 2 行，第 7 列.*编译失败/], ['int a=true;',/类型不匹配/],
    ['break;',/缺少外层/],['while(true){}',/步数/],['while(true){Log.Info(1);}',/日志/],
    ['override OnUpdate {}',/不支持/],['Main.Pause();',/不支持/],['#request Permission.UI',/不支持/],
    ['} }',/多余/],[' '.repeat(4097),/4096/],['',/请输入/]
  ]) assert.match(run(src).error,pattern,src)
})
