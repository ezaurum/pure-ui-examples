// 고친 뒤. 브라우저가 쥐고 있는 "조합 중"을 읽어서 상태에 넣는다. 보낼지 말지는 onEnter가 정한다.
import type { Ctx } from '../../harness'
import { initial, onChatEnter, type Chat } from '../../core/input'
import { chatView, simulateKoreanEnter } from '../shared/chatView'

export function after({ stage, log, showState, initial: given }: Ctx) {
  const view = chatView()
  stage.append(view.el)

  let state: Chat = (given as Chat) ?? initial

  // 상태 → DOM
  function render() {
    if (view.input.value !== state.input.text) view.input.value = state.input.text
    view.showSent(state.sent)
    showState(state)
  }

  // 이벤트 → 상태
  view.input.addEventListener('input', () => {
    state = { ...state, input: { ...state.input, text: view.input.value } }
    render()
  })
  view.input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return
    const composing = e.isComposing || e.keyCode === 229 // Safari는 이벤트 순서가 달라 둘 다 본다
    const next = onChatEnter(state, { text: view.input.value, composing })
    log(next.sent.length > state.sent.length ? `보냄: "${next.sent.at(-1)}"` : `Enter (조합 중: ${composing}) → 보내지 않음`)
    state = next
    render()
  })

  view.fakeBtn.onclick = () => simulateKoreanEnter(view.input)
  render()
}
