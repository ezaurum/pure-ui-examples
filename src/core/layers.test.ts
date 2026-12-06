import { expect, test } from 'vitest'
import { cancelUpload, layerProps, onClosed, onEscape, open, startUpload, tick, type State } from './layers'

test('업로드창 위에 안내창이 있으면 ESC는 안내창만 닫는다', () => {
  const s: State = { percent: 62, layers: [{ kind: 'upload', phase: 'uploading' }, { kind: 'shortcuts' }] }
  expect(onEscape(s).layers).toEqual([{ kind: 'upload', phase: 'uploading' }])
})

test('올리는 중에 ESC를 누르면 닫지 않고 취소할지 묻는다', () => {
  const s: State = { percent: 62, layers: [{ kind: 'upload', phase: 'uploading' }] }
  expect(onEscape(s).layers).toEqual([{ kind: 'upload', phase: 'confirmCancel' }])
})

test('되묻는 중의 ESC는 되묻는 것만 닫고 업로드는 계속된다', () => {
  const s: State = { percent: 62, layers: [{ kind: 'upload', phase: 'confirmCancel' }] }
  expect(onEscape(s).layers).toEqual([{ kind: 'upload', phase: 'uploading' }])
})

test('다 올린 뒤의 ESC는 업로드창을 닫는다', () => {
  const s: State = { percent: 100, layers: [{ kind: 'upload', phase: 'done' }] }
  expect(onEscape(s).layers).toEqual([])
})

test('창이 없으면 ESC는 아무 일도 하지 않는다', () => {
  const s: State = { percent: 0, layers: [] }
  expect(onEscape(s)).toBe(s)
})

test('맨 위 창만 입력을 받는다', () => {
  const props = layerProps([{ kind: 'upload', phase: 'uploading' }, { kind: 'syncStatus' }])
  expect(props.map(p => p.inert)).toEqual([true, false])
  expect(props.map(p => p.autoFocus)).toEqual([false, true])
  expect(props.map(p => p.zIndex)).toEqual([0, 1])
})

test('브라우저가 닫은 창은 상태에서도 빠진다', () => {
  const s: State = { percent: 62, layers: [{ kind: 'upload', phase: 'uploading' }, { kind: 'shortcuts' }] }
  expect(onClosed(s, 'shortcuts').layers).toEqual([{ kind: 'upload', phase: 'uploading' }])
  expect(onClosed(s, 'syncStatus')).toBe(s)
})

test('업로드를 시작하고, 위에 창이 떠도 진행률은 오른다', () => {
  let s = startUpload({ percent: 0, layers: [] })
  s = open(s, { kind: 'syncStatus' })
  s = tick(tick(s))
  expect(s.percent).toBe(2)
  expect(s.layers.map(l => l.kind)).toEqual(['upload', 'syncStatus'])
})

test('100%가 되면 완료 단계가 된다. 되묻는 중이어도 같다', () => {
  const s: State = { percent: 99, layers: [{ kind: 'upload', phase: 'confirmCancel' }] }
  expect(tick(s)).toEqual({ percent: 100, layers: [{ kind: 'upload', phase: 'done' }] })
})

test('취소한다를 누르면 업로드창만 없어진다', () => {
  const s: State = { percent: 62, layers: [{ kind: 'upload', phase: 'confirmCancel' }] }
  expect(cancelUpload(s).layers).toEqual([])
})
