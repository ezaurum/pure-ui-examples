// 고치기 전. 창마다 자기 ESC를 듣는다. "지금 맨 위 창이 무엇인가"는 어디에도 없다.
import { h, type Ctx } from '../../harness'
import { shortcutsWindow, uploadWindow } from '../shared/windows'

export function before({ stage, log }: Ctx) {
  const upload = uploadWindow()
  const shortcuts = shortcutsWindow()
  const startBtn = h('button', {}, '업로드 시작')
  const helpBtn = h('button', {}, '단축키 안내')
  stage.append(h('div', { class: 'toolbar' }, startBtn, helpBtn), upload.el, shortcuts.el)

  // ---- 업로드창 ----
  let percent = 0
  let timer = 0
  let isUploadOpen = false

  function openUpload() {
    if (isUploadOpen) return
    isUploadOpen = true
    percent = 0
    upload.el.hidden = false
    upload.show('uploading', percent)
    timer = window.setInterval(() => {
      percent = Math.min(100, percent + 1)
      upload.show(percent === 100 ? 'done' : 'uploading', percent)
    }, 300)
  }
  function closeUpload() {
    isUploadOpen = false
    upload.el.hidden = true
    clearInterval(timer)
    if (percent < 100) log(`업로드창이 닫혔다. 업로드가 ${percent}%에서 버려졌다`)
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isUploadOpen) closeUpload() // 업로드창의 ESC
  })
  upload.cancelBtn.onclick = closeUpload
  upload.closeBtn.onclick = closeUpload

  // ---- 단축키 안내창 ----
  let isShortcutsOpen = false

  function openShortcuts() {
    isShortcutsOpen = true
    shortcuts.el.hidden = false
    shortcuts.el.style.zIndex = '10'
  }
  function closeShortcuts() {
    isShortcutsOpen = false
    shortcuts.el.hidden = true
    log('안내창이 닫혔다')
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isShortcutsOpen) closeShortcuts() // 안내창의 ESC
  })
  shortcuts.closeBtn.onclick = closeShortcuts

  startBtn.onclick = openUpload
  helpBtn.onclick = openShortcuts
  window.addEventListener('keydown', e => {
    if (e.key === '?') openShortcuts()
  })
}
