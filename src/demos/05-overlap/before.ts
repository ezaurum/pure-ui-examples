// 고치기 전. 호출마다 끝났을 때 할 일을 각자 한다. 다른 호출이 어떤 상태인지는 보지 않는다.
import type { Ctx } from '../../harness'
import type { Item, Notice, User } from '../../core/screen'
import { call } from '../shared/fakeApi'
import { screenView } from '../shared/screenView'

export function before({ stage, log, params }: Ctx) {
  const view = screenView(params)
  stage.append(view.el)

  function goLogin() {
    view.main.hidden = true
    view.login.hidden = false
    log('로그인 화면으로 이동')
  }
  function showToast() {
    view.toast.hidden = false
    log(view.login.hidden ? '토스트: 공지를 불러오지 못했습니다' : '로그인 화면 위에 토스트가 떴다')
    setTimeout(() => (view.toast.hidden = true), 4000)
  }
  function hideSpinner(who: string) {
    view.spinner.hidden = true
    log(`${who} 호출이 끝나 로딩 표시를 껐다`)
  }

  // 화면이 열리면서 세 호출이 같이 나간다
  view.spinner.hidden = false

  call('list', view.plan.list).then(res => {
    hideSpinner('목록')
    if (res.status === 401) return goLogin()
    if (res.status !== 200) return (view.error.hidden = false)
    view.showList(res.data as Item[])
  })

  call('notices', view.plan.notices).then(res => {
    if (res.status === 401) return goLogin()
    if (res.status !== 200) return showToast()
    view.showNotices(res.data as Notice[])
  })

  call('user', view.plan.user).then(res => {
    hideSpinner('사용자')
    if (res.status === 401) return goLogin()
    if (res.status !== 200) return (view.error.hidden = false)
    view.showUser(res.data as User)
  })
}
