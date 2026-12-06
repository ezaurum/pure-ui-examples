// 고친 뒤. 응답에 어느 요청의 것인지 붙여서 onResponse에 넘긴다. 받을지 버릴지는 거기서 정한다.
import type { Ctx } from '../../harness'
import { initial, onFailure, onResponse, select, selectedId, type Detail } from '../../core/detail'
import { detailView } from '../shared/detailView'
import { getDoc } from '../shared/fakeApi'

export function after({ stage, log, showState, initial: given }: Ctx) {
  const view = detailView()
  stage.append(view.el)

  let state: Detail = (given as Detail) ?? initial

  function update(f: (s: Detail) => Detail) {
    const next = f(state)
    const changed = next !== state
    state = next
    render()
    return changed
  }

  // 상태 → DOM. 강조할 항목과 내용이 같은 값에서 나온다
  function render() {
    view.highlight(selectedId(state))
    view.pane.textContent =
      state.status === 'idle'
        ? '문서를 고르세요'
        : state.status === 'loading'
          ? '불러오는 중…'
          : state.status === 'failed'
            ? '불러오지 못했습니다'
            : `${state.data.title}: ${state.data.body}`
    showState(state)
  }

  // 이벤트 → 상태
  async function load(id: string) {
    update(s => select(s, id))
    try {
      const data = await getDoc(id)
      const used = update(s => onResponse(s, { id, data }))
      log(`${id}의 응답 도착 → ${used ? '화면에 씀' : '기다리던 것이 아니라 버림'}`)
    } catch {
      update(s => onFailure(s, id))
    }
  }
  for (const btn of view.buttons) btn.onclick = () => load(btn.dataset.id!)

  render()
}
