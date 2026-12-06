// 목록과 내용 화면의 생김새.
import { h } from '../../harness'
import { docs } from './fakeApi'

export function detailView() {
  const buttons = Object.entries(docs).map(([id, d]) => {
    const btn = h('button', { class: 'item' }, `문서 ${id} (${d.ms / 1000}초)`)
    btn.dataset.id = id
    return btn
  })
  const pane = h('div', { class: 'pane' }, '문서를 고르세요')
  const el = h('div', { class: 'detail' }, h('div', { class: 'items' }, ...buttons), pane)

  function highlight(id: string | undefined) {
    for (const b of buttons) b.classList.toggle('selected', b.dataset.id === id)
  }
  return { el, buttons, pane, highlight }
}
