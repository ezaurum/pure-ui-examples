// 고친 뒤. 세 호출 모두 결과를 onResult에 넘기기만 한다. 로딩, 토스트, 로그인은 상태를 그린 결과다.
import type { Ctx } from '../../harness'
import { arrived, initial, onResult, showNoticeFailure, toResult, type Call, type Screen } from '../../core/screen'
import { call } from '../shared/fakeApi'
import { screenView } from '../shared/screenView'

export function after({ stage, log, showState, params, initial: given, frozen }: Ctx) {
  const view = screenView(params)
  stage.append(view.el)

  let state: Screen = (given as Screen) ?? initial

  // 상태 → DOM
  function render() {
    view.spinner.hidden = state.status !== 'loading'
    view.spinner.textContent = `불러오는 중… (${arrived(state)}/3)`
    view.main.hidden = state.status !== 'ready'
    view.login.hidden = state.status !== 'left'
    view.error.hidden = state.status !== 'failed'
    view.toast.hidden = !showNoticeFailure(state)
    if (state.status === 'ready') {
      view.showUser(state.user)
      view.showList(state.list)
      view.showNotices(state.notices === 'failed' ? [] : state.notices)
    }
    showState(state)
  }

  // 이벤트 → 상태. 화면이 열리면서 세 호출이 같이 나간다
  const calls: Call[] = ['list', 'notices', 'user']
  for (const name of frozen ? [] : calls) {
    call(name, view.plan[name]).then(reply => {
      state = onResult(state, toResult(name, reply))
      log(`${name} 응답 ${reply.status} → 화면 단계: ${state.status}`)
      render()
    })
  }

  render()
}
