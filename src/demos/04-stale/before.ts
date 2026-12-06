// 고치기 전. 응답이 오면 그대로 화면에 쓴다. "지금 기다리는 요청"은 어디에도 없다.
import type { Ctx } from '../../harness'
import { detailView } from '../shared/detailView'
import { getDoc } from '../shared/fakeApi'

export function before({ stage, log }: Ctx) {
  const view = detailView()
  stage.append(view.el)

  for (const btn of view.buttons) {
    btn.onclick = async () => {
      const id = btn.dataset.id!
      view.highlight(id)
      view.pane.textContent = '불러오는 중…'
      const data = await getDoc(id)
      log(`${id}의 응답 도착 → 화면에 씀`)
      view.pane.textContent = `${data.title}: ${data.body}`
    }
  }
}
