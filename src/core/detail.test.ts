import { expect, test } from 'vitest'
import { onFailure, onResponse, select, selectedId, type Detail } from './detail'

const dataA = { title: 'A', body: 'A의 내용' }
const dataB = { title: 'B', body: 'B의 내용' }

test('늦게 온 A의 응답은 B를 기다리는 화면을 바꾸지 못한다', () => {
  const s: Detail = { status: 'loading', id: 'B' }
  expect(onResponse(s, { id: 'A', data: dataA })).toBe(s)
})

test('A를 누르고 B를 누른 뒤 B, A 순서로 응답이 와도 B가 보인다', () => {
  let s: Detail = { status: 'idle' }
  s = select(s, 'A')
  s = select(s, 'B')
  s = onResponse(s, { id: 'B', data: dataB })
  s = onResponse(s, { id: 'A', data: dataA })
  expect(s).toEqual({ status: 'ready', id: 'B', data: dataB })
  expect(selectedId(s)).toBe('B')
})

test('늦게 온 A의 실패도 B의 화면을 바꾸지 못한다', () => {
  const s: Detail = { status: 'ready', id: 'B', data: dataB }
  expect(onFailure(s, 'A')).toBe(s)
})
