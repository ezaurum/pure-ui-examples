// 고친 뒤. 버튼은 "무슨 일이 일어났다"만 알린다. 무엇이 닫힐지는 onEscape가 정한다.
import { h, type Ctx } from '../../harness'
import { open, startUpload } from '../../core/layers'
import { mountLayers } from '../shared/layersView'

export function after(ctx: Ctx) {
  const startBtn = h('button', {}, '업로드 시작')
  const helpBtn = h('button', {}, '단축키 안내')
  ctx.stage.append(h('div', { class: 'toolbar' }, startBtn, helpBtn))

  const { update } = mountLayers(ctx)

  startBtn.onclick = () => update(startUpload, '업로드 시작')
  const openHelp = () => update(s => open(s, { kind: 'shortcuts' }), '단축키 안내 열기')
  helpBtn.onclick = openHelp
  window.addEventListener('keydown', e => {
    if (e.key === '?') openHelp()
  })
}
