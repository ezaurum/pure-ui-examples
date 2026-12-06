// 창의 생김새. 고치기 전과 고친 뒤가 같은 것을 쓴다. 판단은 여기 없다.
import { h } from '../../harness'

export type UploadPhase = 'uploading' | 'confirmCancel' | 'done'

export function uploadWindow() {
  const bar = h('div', { class: 'bar' })
  const status = h('p', { class: 'status' })
  const cancelBtn = h('button', {}, '업로드 취소')
  const keepBtn = h('button', {}, '계속 올리기')
  const stopBtn = h('button', { class: 'danger' }, '취소한다')
  const closeBtn = h('button', {}, '닫기')
  const uploading = h('div', { class: 'row' }, cancelBtn)
  const confirm = h('div', { class: 'confirm' }, h('p', {}, '업로드를 취소할까요?'), h('div', { class: 'row' }, keepBtn, stopBtn))
  const done = h('div', { class: 'row' }, closeBtn)
  const el = h('section', { class: 'win upload', hidden: true }, h('h3', {}, '파일 업로드'), h('div', { class: 'track' }, bar), status, uploading, confirm, done)
  el.dataset.win = 'upload'

  function show(phase: UploadPhase, percent: number) {
    bar.style.width = `${percent}%`
    status.textContent = phase === 'done' ? '업로드 완료' : `report.pdf 올리는 중 ${percent}%`
    uploading.hidden = phase !== 'uploading'
    confirm.hidden = phase !== 'confirmCancel'
    done.hidden = phase !== 'done'
  }
  show('uploading', 0)
  return { el, cancelBtn, keepBtn, stopBtn, closeBtn, show }
}

export function shortcutsWindow() {
  const closeBtn = h('button', {}, '닫기')
  const el = h(
    'section',
    { class: 'win shortcuts', hidden: true },
    h('h3', {}, '단축키 안내'),
    h('p', {}, 'ESC 맨 위 창 닫기'),
    h('p', {}, '? 이 안내 열기'),
    h('div', { class: 'row' }, closeBtn),
  )
  el.dataset.win = 'shortcuts'
  return { el, closeBtn }
}

export function syncWindow() {
  const okBtn = h('button', {}, '확인')
  const el = h(
    'section',
    { class: 'win sync', hidden: true },
    h('h3', {}, '동기화 상태'),
    h('p', {}, '다른 기기에서 바뀐 내용 3건을 받았습니다.'),
    h('p', {}, '이 창이 업로드창을 가리고 있습니다.'),
    h('div', { class: 'row' }, okBtn),
  )
  el.dataset.win = 'syncStatus'
  return { el, okBtn }
}
