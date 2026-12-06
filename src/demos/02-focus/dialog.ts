// <dialog>로. 이 버그는 상태로 끌어올 것이 없다. 브라우저가 뒤쪽 입력을 막고 포커스를 옮긴다.
import { h, type Ctx } from '../../harness'
import { open, startUpload } from '../../core/layers'
import { mountDialogLayers } from '../shared/dialogLayersView'

export function dialog(ctx: Ctx) {
  const startBtn = h('button', {}, '업로드 시작')
  ctx.stage.append(h('div', { class: 'toolbar' }, startBtn))

  const { update } = mountDialogLayers(ctx)

  startBtn.onclick = () => {
    update(startUpload, '업로드 시작')
    // 1.5초 뒤 동기화 상태 팝업이 뜬다
    setTimeout(() => update(s => open(s, { kind: 'syncStatus' }), '동기화 상태 팝업이 떴다'), 1500)
  }
}
