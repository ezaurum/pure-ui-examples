import { expect, test } from 'vitest'
import { initial as chat0, onChatEnter, onEnter } from './input'

test('조합 중의 Enter는 보내지 않는다', () => {
  expect(onEnter('안녕하세요', true)).toEqual({ next: '안녕하세요' })
})

test('조합이 끝난 뒤의 Enter는 한 번 보내고 입력창을 비운다', () => {
  expect(onEnter('안녕하세요', false)).toEqual({ next: '', send: '안녕하세요' })
})

test('한 번 누른 Enter가 조합 중, 조합 끝 두 번으로 와도 한 번만 나간다', () => {
  let s = { ...chat0, text: '안녕하세요' }
  s = onChatEnter(s, true)
  s = onChatEnter(s, false)
  expect(s).toEqual({ text: '', sent: ['안녕하세요'] })
})
