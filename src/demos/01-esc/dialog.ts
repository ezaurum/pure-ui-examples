// <dialog>로. 쌓이는 순서와 "누가 ESC를 받는가"는 브라우저가 한다. 남는 것은 onEscape의 판단뿐이다.
import { h, type Ctx } from '../../harness'
import { open, startUpload } from '../../core/layers'
import { mountDialogLayers } from '../shared/dialogLayersView'

export function dialog(ctx: Ctx) {
  const startBtn = h('button', {}, '업로드 시작')
  const helpBtn = h('button', {}, '단축키 안내')
  ctx.stage.append(h('div', { class: 'toolbar' }, startBtn, helpBtn))

  const { update } = mountDialogLayers(ctx)

  startBtn.onclick = () => update(startUpload, '업로드 시작')
  const openHelp = () => update(s => open(s, { kind: 'shortcuts' }), '단축키 안내 열기')
  helpBtn.onclick = openHelp
  // 창이 떠 있는 동안에는 뒤쪽 버튼을 누를 수 없다(브라우저가 막는다). 안내는 ? 키로 연다
  window.addEventListener('keydown', e => {
    if (e.key === '?') openHelp()
  })
}
