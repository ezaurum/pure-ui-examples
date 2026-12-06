// 가짜 서버. 정해 둔 시간 뒤에 정해 둔 응답을 준다.
import type { Data } from '../../core/detail'
import type { Reply } from '../../core/screen'

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// ---- 4. 문서 내용 ----
export const docs: Record<string, { ms: number; data: Data }> = {
  A: { ms: 2000, data: { title: '문서 A', body: 'A의 내용입니다.' } },
  B: { ms: 300, data: { title: '문서 B', body: 'B의 내용입니다.' } },
  C: { ms: 900, data: { title: '문서 C', body: 'C의 내용입니다.' } },
}

export async function getDoc(id: string): Promise<Data> {
  await sleep(docs[id].ms)
  return docs[id].data
}

// ---- 5. 화면을 열 때 나가는 호출 세 개 ----
export type Planned = { ms: number; status: 200 | 401 | 500 }
export type Plan = { name: string; list: Planned; notices: Planned; user: Planned }

export const plans: Plan[] = [
  { name: '401이 마지막', list: { ms: 600, status: 200 }, notices: { ms: 1200, status: 500 }, user: { ms: 2400, status: 401 } },
  { name: '401이 먼저', list: { ms: 900, status: 200 }, notices: { ms: 1500, status: 500 }, user: { ms: 300, status: 401 } },
  { name: '공지만 실패', list: { ms: 600, status: 200 }, notices: { ms: 1200, status: 500 }, user: { ms: 2400, status: 200 } },
  { name: '전부 성공', list: { ms: 600, status: 200 }, notices: { ms: 1200, status: 200 }, user: { ms: 2400, status: 200 } },
]

const data = {
  list: [
    { id: 1, title: '3분기 보고서' },
    { id: 2, title: '회의록' },
  ],
  notices: [{ id: 1, text: '토요일 02시 점검' }],
  user: { name: '사용자' },
}

export async function call(name: 'list' | 'notices' | 'user', planned: Planned): Promise<Reply> {
  await sleep(planned.ms)
  return planned.status === 200 ? { status: 200, data: data[name] } : { status: planned.status }
}

export function describePlan(p: Plan) {
  const one = (label: string, c: Planned) => `${label} ${c.ms / 1000}초 ${c.status === 200 ? '성공' : c.status}`
  return [one('목록', p.list), one('공지', p.notices), one('사용자', p.user)].join(' · ')
}
