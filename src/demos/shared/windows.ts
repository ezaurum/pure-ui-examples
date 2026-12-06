// 창의 생김새. 고치기 전과 고친 뒤가 같은 것을 쓴다. 판단은 여기 없다.
import { h } from '../../harness'

export type UploadPhase = 'uploading' | 'confirmCancel' | 'done'

/** div로 그린 창이거나 브라우저의 <dialog>다. */
export type Tag = 'section' | 'dialog'

function frame(tag: Tag, name: string, kind: string, ...children: (Node | string)[]) {
  const el = document.createElement(tag)
  el.className = `win ${name}`
  if (tag === 'section') el.hidden = true
  el.dataset.win = kind
  el.append(...children)
  return el
}

export function uploadWindow<T extends Tag = 'section'>(tag?: T) {
  const bar = h('div', { class: 'bar' })
  const status = h('p', { class: 'status' })
  const cancelBtn = h('button', {}, '업로드 취소')
  const keepBtn = h('button', {}, '계속 올리기')
  const stopBtn = h('button', { class: 'danger' }, '취소한다')
  const closeBtn = h('button', {}, '닫기')
  const uploading = h('div', { class: 'row' }, cancelBtn)
  const confirm = h('div', { class: 'confirm' }, h('p', {}, '업로드를 취소할까요?'), h('div', { class: 'row' }, keepBtn, stopBtn))
  const done = h('div', { class: 'row' }, closeBtn)
  const el = frame(tag ?? 'section', 'upload', 'upload', h('h3', {}, '파일 업로드'), h('div', { class: 'track' }, bar), status, uploading, confirm, done) as HTMLElementTagNameMap[T]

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

export function shortcutsWindow<T extends Tag = 'section'>(tag?: T) {
  const closeBtn = h('button', {}, '닫기')
  const el = frame(
    tag ?? 'section',
    'shortcuts',
    'shortcuts',
    h('h3', {}, '단축키 안내'),
    h('p', {}, 'ESC 맨 위 창 닫기'),
    h('p', {}, '? 이 안내 열기'),
    h('div', { class: 'row' }, closeBtn),
  ) as HTMLElementTagNameMap[T]
  return { el, closeBtn }
}

export function syncWindow<T extends Tag = 'section'>(tag?: T) {
  const okBtn = h('button', {}, '확인')
  const el = frame(
    tag ?? 'section',
    'sync',
    'syncStatus',
    h('h3', {}, '동기화 상태'),
    h('p', {}, '다른 기기에서 바뀐 내용 3건을 받았습니다.'),
    h('p', {}, '이 창이 업로드창을 가리고 있습니다.'),
    h('div', { class: 'row' }, okBtn),
  ) as HTMLElementTagNameMap[T]
  return { el, okBtn }
}
