// 고치기 전. 쌓이는 순서는 z-index가, 키 입력은 포커스가 정한다. 둘은 서로를 모른다.
import { h, type Ctx } from '../../harness'
import { syncWindow, uploadWindow } from '../shared/windows'

export function before({ stage, log }: Ctx) {
  const upload = uploadWindow()
  const sync = syncWindow()
  const startBtn = h('button', {}, '업로드 시작')
  stage.append(h('div', { class: 'toolbar' }, startBtn), upload.el, sync.el)

  let percent = 0
  let timer = 0

  startBtn.onclick = () => {
    percent = 0
    upload.el.hidden = false
    upload.show('uploading', percent)
    upload.cancelBtn.focus() // 창을 열면서 포커스를 준다
    timer = window.setInterval(() => {
      percent = Math.min(100, percent + 1)
      upload.show(percent === 100 ? 'done' : 'uploading', percent)
    }, 300)

    // 1.5초 뒤 동기화 상태 팝업이 뜬다. 위에 그리기만 한다
    setTimeout(() => {
      sync.el.hidden = false
      sync.el.style.zIndex = '10'
      log('동기화 상태 팝업이 떴다')
    }, 1500)
  }

  upload.cancelBtn.onclick = () => {
    upload.el.hidden = true
    clearInterval(timer)
    log(`가려진 "업로드 취소" 버튼이 눌렸다. 업로드가 ${percent}%에서 버려졌다`)
  }
  upload.closeBtn.onclick = () => (upload.el.hidden = true)
  sync.okBtn.onclick = () => {
    sync.el.hidden = true
    log('동기화 상태 팝업이 닫혔다')
  }
}
