// <dialog>로 띄울 때의 얇은 부분. 쌓이는 순서, 뒤쪽 입력 막기, 포커스 옮기기와 되돌리기는 <dialog>가 한다.
// 여기서는 상태에 맞춰 열고 닫고, 닫아 달라는 요청을 상태로 넘긴다. 판단은 없다.
import { focusFirst, hasVisibleFocus, type Ctx } from '../../harness'
import { cancelUpload, initial, onClosed, onEscape, tick, type Layer, type State, percentOf } from '../../core/layers'
import { shortcutsWindow, syncWindow, uploadWindow } from './windows'

export function mountDialogLayers(ctx: Ctx) {
  const upload = uploadWindow('dialog')
  const shortcuts = shortcutsWindow('dialog')
  const sync = syncWindow('dialog')
  const els: Record<Layer['kind'], HTMLDialogElement> = { upload: upload.el, shortcuts: shortcuts.el, syncStatus: sync.el }
  ctx.stage.append(upload.el, shortcuts.el, sync.el)

  let state: State = initial

  function update(f: (s: State) => State, what?: string) {
    const next = f(state)
    if (what && next !== state) ctx.log(what)
    state = next
    render()
  }

  // 상태 → DOM
  function render() {
    const kinds = state.layers.map(l => l.kind)
    for (const [kind, el] of Object.entries(els)) if (el.open && !kinds.includes(kind as Layer['kind'])) el.close()
    for (const layer of state.layers) {
      const el = els[layer.kind]
      if (!el.open) el.showModal() // 연 순서대로 위에 쌓인다. 뒤쪽은 브라우저가 막는다
      if (layer.kind === 'upload') upload.show(layer.phase, percentOf(layer))
    }
    // 창 안의 내용이 바뀌어 포커스 받던 버튼이 사라졌으면 그 창의 첫 버튼으로 옮긴다
    const top = state.layers.at(-1)
    if (top && !hasVisibleFocus(els[top.kind])) focusFirst(els[top.kind])
    ctx.showState(state)
  }

  // 이벤트 → 상태
  for (const [kind, el] of Object.entries(els)) {
    // ESC를 누가 받는지는 브라우저가 정한다(맨 위 창만 키를 받는다). 닫을지 말지는 onEscape가 정한다.
    // cancel 이벤트만 막으면 안 된다. Chrome은 ESC를 연달아 누르면 두 번째부터는 막지 못하게 한다.
    el.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      update(onEscape, 'ESC')
    })
    // ESC가 아닌 닫기 요청(안드로이드의 뒤로 가기 등)
    el.addEventListener('cancel', e => {
      e.preventDefault()
      update(onEscape, '닫기 요청')
    })
    el.addEventListener('close', () => update(s => onClosed(s, kind as Layer['kind'])))
  }
  upload.cancelBtn.onclick = () => update(onEscape, '업로드 취소 버튼')
  upload.keepBtn.onclick = () => update(onEscape, '계속 올리기')
  upload.stopBtn.onclick = () => update(cancelUpload, '취소한다')
  upload.closeBtn.onclick = () => update(onEscape, '업로드창 닫기')
  shortcuts.closeBtn.onclick = () => update(onEscape, '안내창 닫기')
  sync.okBtn.onclick = () => update(onEscape, '동기화 상태 확인')
  // 시간
  setInterval(() => update(tick), 300)

  render()
  return { update }
}
