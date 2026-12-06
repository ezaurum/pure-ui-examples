// 예시 화면의 틀. 예시 코드가 아니라 예시를 띄우는 도구다.

type Child = Node | string

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  const { class: cls, ...rest } = props as Record<string, unknown>
  if (cls) el.className = cls as string
  Object.assign(el, rest)
  el.append(...children)
  return el
}

export type Ctx = {
  /** 예시 화면이 그려지는 곳 */
  stage: HTMLElement
  /** 일어난 일을 기록한다 */
  log: (message: string) => void
  /** 지금 상태를 옆에 보여 준다 (고친 뒤에서만 쓴다) */
  showState: (state: unknown) => void
  params: URLSearchParams
  /** 카탈로그에서 넣어 준 상태. 있으면 이 상태에서 시작한다 */
  initial?: unknown
  /** 카탈로그에서는 시간과 서버를 멈춘다. 키와 버튼은 살아 있다 */
  frozen: boolean
}

export type Demo = {
  title: string
  problem: string
  fix: string
  steps: string[]
  before: (ctx: Ctx) => void
  after: (ctx: Ctx) => void
  /** 같은 판단을 브라우저의 <dialog>에 얹은 판. 있는 상황에만 있다 */
  dialog?: (ctx: Ctx) => void
  dialogNote?: string
  /** 같은 core 를 Vue 로 감싼 판. 있는 상황에만 있다 */
  vue?: (ctx: Ctx) => void
  vueNote?: string
  /** 같은 core 를 React 로 감싼 판 */
  react?: (ctx: Ctx) => void
  reactNote?: string
  tests: string
  /** 카탈로그에 올릴 상태들. 고친 뒤 화면에 그대로 넣는다 */
  states: { name: string; state: unknown }[]
  sources: { before: string[]; after: string[]; dialog?: string[]; vue?: string[]; react?: string[] }
}

/** 창 안에서 지금 보이는 첫 버튼이나 입력창에 포커스를 준다. */
export function focusFirst(el: HTMLElement) {
  const target = [...el.querySelectorAll<HTMLElement>('button, input')].find(e => e.getClientRects().length > 0)
  target?.focus()
}

/** 포커스가 이 창 안의, 지금 보이는 요소에 있는가. */
export function hasVisibleFocus(el: HTMLElement) {
  const active = document.activeElement
  return !!active && el.contains(active) && active.getClientRects().length > 0
}
