// 호출 세 개로 채워지는 화면의 생김새.
import { h } from '../../harness'
import type { Item, Notice, User } from '../../core/screen'
import { describePlan, plans } from './fakeApi'

export function screenView(params: URLSearchParams) {
  const planIndex = Number(params.get('p') ?? 0)
  const plan = plans[planIndex] ?? plans[0]

  // 다른 경우를 고르면 화면을 새로 연다(쪽을 다시 불러온다)
  const links = plans.map((p, i) => {
    const q = new URLSearchParams(params)
    q.set('p', String(i))
    return h('a', { href: `?${q}`, class: i === planIndex ? 'on' : '' }, p.name)
  })
  const toolbar = h('div', { class: 'toolbar plans' }, ...links)

  const spinner = h('div', { class: 'spinner' }, '불러오는 중…')
  const user = h('p', { class: 'user' })
  const list = h('ul', {})
  const notices = h('ul', { class: 'notices' })
  const main = h('div', { class: 'main' }, user, h('h4', {}, '문서'), list, h('h4', {}, '공지'), notices)
  const login = h('div', { class: 'login', hidden: true }, h('h3', {}, '로그인'), h('p', {}, '다시 로그인해 주세요.'))
  const error = h('div', { class: 'error', hidden: true }, '화면을 불러오지 못했습니다.')
  const toast = h('div', { class: 'toast', hidden: true }, '공지를 불러오지 못했습니다')
  const el = h('div', { class: 'screen' }, toolbar, h('p', { class: 'plan' }, describePlan(plan)), spinner, main, login, error, toast)

  return {
    el,
    plan,
    spinner,
    main,
    login,
    error,
    toast,
    showUser: (u: User) => (user.textContent = `${u.name} 님`),
    showList: (items: Item[]) => list.replaceChildren(...items.map(i => h('li', {}, i.title))),
    showNotices: (ns: Notice[]) => notices.replaceChildren(...ns.map(n => h('li', {}, n.text))),
  }
}
