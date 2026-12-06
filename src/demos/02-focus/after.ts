// 고친 뒤. 팝업을 "위에 그리는" 코드는 없다. 배열에 넣으면 순서와 포커스가 같이 따라온다.
import { h, type Ctx } from '../../harness'
import { open, startUpload } from '../../core/layers'
import { mountLayers } from '../shared/layersView'

export function after(ctx: Ctx) {
  const startBtn = h('button', {}, '업로드 시작')
  ctx.stage.append(h('div', { class: 'toolbar' }, startBtn))

  const { update } = mountLayers(ctx)

  startBtn.onclick = () => {
    update(startUpload, '업로드 시작')
    // 1.5초 뒤 동기화 상태 팝업이 뜬다
    setTimeout(() => update(s => open(s, { kind: 'syncStatus' }), '동기화 상태 팝업이 떴다'), 1500)
  }
}
