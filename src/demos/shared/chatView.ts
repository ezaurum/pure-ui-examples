// 채팅 화면의 생김새와, 한글 입력기가 없는 곳에서도 재현하기 위한 흉내.
import { h } from '../../harness'

export function chatView() {
  const list = h('ul', { class: 'messages' })
  const input = h('input', { type: 'text', placeholder: '한글로 치고 Enter', autocomplete: 'off' })
  const fakeBtn = h('button', {}, '입력기 흉내: "안녕하세요" + Enter')
  const el = h('div', { class: 'chat' }, list, input, fakeBtn)

  function showSent(sent: string[]) {
    list.replaceChildren(...sent.map(text => h('li', {}, text)))
  }
  return { el, input, fakeBtn, showSent }
}

/**
 * 한글 입력기가 내는 이벤트를 흉내 낸다.
 * 브라우저와 OS마다 순서가 다르다. 여기서는 macOS Chrome에서 흔히 보고되는 순서를 따른다.
 * 사용자는 Enter를 한 번 눌렀는데 keydown이 두 번 온다. 첫 번째는 조합을 확정하는 것(조합 중),
 * 두 번째는 조합이 끝난 뒤의 것이다.
 */
export function simulateKoreanEnter(input: HTMLInputElement) {
  input.focus()
  input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
  input.value = '안녕하세요' // 마지막 글자 "요"는 아직 조합 중이다
  input.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))

  const valueBefore = input.value
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, isComposing: true, keyCode: 229 }))
  // 핸들러가 입력창을 비웠어도 입력기는 조합 중이던 글자를 확정해 넣는다
  if (input.value !== valueBefore) {
    input.value += '요'
    input.dispatchEvent(new InputEvent('input', { bubbles: true }))
  }
  input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '요' }))

  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, keyCode: 13 }))
}
