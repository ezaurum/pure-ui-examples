// 고치기 전. 앱은 Enter만 본다. 조합 중이라는 것은 브라우저만 안다.
import type { Ctx } from '../../harness'
import { chatView, simulateKoreanEnter } from '../shared/chatView'

export function before({ stage, log }: Ctx) {
  const view = chatView()
  stage.append(view.el)

  const sent: string[] = []

  view.input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return
    if (view.input.value === '') return
    sent.push(view.input.value)
    log(`보냄: "${view.input.value}"`)
    view.input.value = ''
    view.showSent(sent)
  })

  view.fakeBtn.onclick = () => simulateKoreanEnter(view.input)
}
