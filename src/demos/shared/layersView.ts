// 창 스택의 얇은 부분. 이벤트를 상태로 옮기고, 상태를 DOM으로 옮긴다. 판단은 없다.
import { focusFirst, hasVisibleFocus, type Ctx } from '../../harness'
import { cancelUpload, initial, layerProps, onEscape, percentOf, tick, type Layer, type State } from '../../core/layers'
import { shortcutsWindow, syncWindow, uploadWindow } from './windows'

export function mountLayers(ctx: Ctx) {
  const upload = uploadWindow()
  const shortcuts = shortcutsWindow()
  const sync = syncWindow()
  const els: Record<Layer['kind'], HTMLElement> = { upload: upload.el, shortcuts: shortcuts.el, syncStatus: sync.el }
  ctx.stage.append(upload.el, shortcuts.el, sync.el)

  let state: State = (ctx.initial as State) ?? initial

  function update(f: (s: State) => State, what?: string) {
    const next = f(state)
    if (what && next !== state) ctx.log(what)
    state = next
    render()
  }

  // 상태 → DOM
  function render() {
    const props = layerProps(state.layers)
    for (const el of Object.values(els)) el.hidden = true
    for (const p of props) {
      const el = els[p.layer.kind]
      el.hidden = false
      el.style.zIndex = String(p.zIndex + 1)
      el.inert = p.inert // 맨 위가 아닌 창은 키도 클릭도 받지 않는다
      if (p.layer.kind === 'upload') upload.show(p.layer.phase, percentOf(p.layer))
    }
    const top = props.find(p => p.autoFocus)
    if (top && !hasVisibleFocus(els[top.layer.kind])) focusFirst(els[top.layer.kind])
    ctx.showState(state)
  }

  // 이벤트 → 상태. ESC는 여기 한 군데서만 듣는다
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') update(onEscape, 'ESC')
  })
  // 버튼. 맨 위 창의 버튼만 눌릴 수 있으니 닫기는 ESC와 같은 일이다
  upload.cancelBtn.onclick = () => update(onEscape, '업로드 취소 버튼')
  upload.keepBtn.onclick = () => update(onEscape, '계속 올리기')
  upload.stopBtn.onclick = () => update(cancelUpload, '취소한다')
  upload.closeBtn.onclick = () => update(onEscape, '업로드창 닫기')
  shortcuts.closeBtn.onclick = () => update(onEscape, '안내창 닫기')
  sync.okBtn.onclick = () => update(onEscape, '동기화 상태 확인')
  // 시간
  if (!ctx.frozen) setInterval(() => update(tick), 300)

  render()
  return { update }
}
