import { expect, test } from 'vitest'
import { initial as chat0, onChatEnter, onEnter, type Input } from './input'

test('조합 중의 Enter는 보내지 않는다', () => {
  const s: Input = { text: '안녕하세요', composing: true }
  expect(onEnter(s)).toEqual({ next: s })
})

test('조합이 끝난 뒤의 Enter는 한 번 보내고 입력창을 비운다', () => {
  expect(onEnter({ text: '안녕하세요', composing: false })).toEqual({
    next: { text: '', composing: false },
    send: '안녕하세요',
  })
})

test('한 번 누른 Enter가 조합 중, 조합 끝 두 번으로 와도 한 번만 나간다', () => {
  let s = chat0
  s = onChatEnter(s, { text: '안녕하세요', composing: true })
  s = onChatEnter(s, { text: '안녕하세요', composing: false })
  expect(s.sent).toEqual(['안녕하세요'])
})
