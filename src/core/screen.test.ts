import { expect, test } from 'vitest'
import { onResult, showNoticeFailure, toResult, type Call, type Reply, type Result, type Screen } from './screen'

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs]
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map(rest => [x, ...rest]))
}

const results: Result[] = [
  { kind: 'ok', part: { list: [] } },
  { kind: 'ok', part: { notices: 'failed' } },
  { kind: 'unauthorized' },
]

test.each(permutations(results))('어떤 순서로 오든 401이 있으면 떠난 화면이다 (%#)', (...order) => {
  const end = order.reduce(onResult, { status: 'loading' } as Screen)
  expect(end).toEqual({ status: 'left' })
  expect(showNoticeFailure(end)).toBe(false) // 떠난 화면에는 공지 실패 안내도 없다
})

test('먼저 끝난 호출은 로딩을 끄지 못한다', () => {
  const s = onResult({ status: 'loading' }, { kind: 'ok', part: { list: [] } })
  expect(s.status).toBe('loading')
})

// 호출 세 개 × (성공, 실패, 401) = 27가지. 각각을 도착 순서 6가지로 돌린다. 162번.
const calls: Call[] = ['list', 'notices', 'user']
const replies: Record<Call, Reply[]> = {
  list: [{ status: 200, data: [{ id: 1, title: '문서' }] }, { status: 500 }, { status: 401 }],
  notices: [{ status: 200, data: [{ id: 1, text: '점검' }] }, { status: 500 }, { status: 401 }],
  user: [{ status: 200, data: { name: '사용자' } }, { status: 500 }, { status: 401 }],
}
const combos = replies.list.flatMap(l => replies.notices.flatMap(n => replies.user.map(u => ({ list: l, notices: n, user: u }))))

test.each(combos)('27가지 조합: 목록 $list.status, 공지 $notices.status, 사용자 $user.status', combo => {
  const ends = permutations(calls).map(order =>
    order.map(c => toResult(c, combo[c])).reduce(onResult, { status: 'loading' } as Screen),
  )
  for (const end of ends) expect(end).toEqual(ends[0]) // 도착 순서는 결과를 바꾸지 못한다

  const statuses = calls.map(c => combo[c].status)
  const expected = statuses.includes(401)
    ? 'left'
    : combo.list.status !== 200 || combo.user.status !== 200
      ? 'failed'
      : 'ready'
  expect(ends[0].status).toBe(expected)
})
