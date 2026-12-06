import { h, type Ctx, type Demo } from './harness'
import { before as before1 } from './demos/01-esc/before'
import { after as after1 } from './demos/01-esc/after'
import { dialog as dialog1 } from './demos/01-esc/dialog'
import { before as before2 } from './demos/02-focus/before'
import { after as after2 } from './demos/02-focus/after'
import { dialog as dialog2 } from './demos/02-focus/dialog'
import { before as before3 } from './demos/03-ime/before'
import { after as after3 } from './demos/03-ime/after'
import { before as before4 } from './demos/04-stale/before'
import { after as after4 } from './demos/04-stale/after'
import { before as before5 } from './demos/05-overlap/before'
import { after as after5 } from './demos/05-overlap/after'
import testResults from './test-results.json'

const raw = import.meta.glob(['./demos/**/*.ts', './core/*.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const demos: Demo[] = [
  {
    title: '1. ESC를 눌렀더니 업로드창이 닫혔다',
    problem: '업로드 중에 그 위에 뜬 안내창을 끄려고 ESC를 눌렀다. 두 창이 각자 ESC를 들어서 둘 다 닫힌다.',
    fix: '떠 있는 창을 배열 하나로 두고 ESC는 한 군데서만 듣는다. 맨 위 창만 닫히고, 올리는 중인 업로드창은 닫히는 대신 되묻는다.',
    steps: ['"업로드 시작"을 누른다', '"단축키 안내"를 누르거나 ? 키를 누른다', 'ESC를 누른다', '(고친 뒤) ESC를 한 번 더 누른다'],
    before: before1,
    after: after1,
    dialog: dialog1,
    dialogNote: '창을 <dialog>로 띄우면 쌓이는 순서와 ESC를 누가 받는지는 브라우저가 한다. layerProps와 화면 전체의 ESC 리스너가 필요 없다. 그래도 onEscape는 남는다. 올리는 중이면 닫지 않고 되묻는다는 것은 앱의 판단이다. ESC를 계속 눌러 보면 업로드창은 닫히지 않는다.',
    tests: './core/layers.test.ts',
    sources: {
      before: ['./demos/01-esc/before.ts'],
      after: ['./core/layers.ts', './demos/01-esc/after.ts', './demos/shared/layersView.ts'],
      dialog: ['./core/layers.ts', './demos/01-esc/dialog.ts', './demos/shared/dialogLayersView.ts'],
    },
  },
  {
    title: '2. 보이는 창과 키를 받는 창이 다르다',
    problem: '업로드창이 다른 팝업에 가려졌는데 포커스는 가려진 "업로드 취소" 버튼에 남아 있다. Enter를 누르면 보이지 않는 버튼이 눌린다.',
    fix: '쌓이는 순서와 입력받는 창을 같은 배열에서 계산한다. 맨 위가 아닌 창은 inert가 되고 포커스는 맨 위 창으로 간다.',
    steps: ['"업로드 시작"을 누른다', '1.5초 뒤 동기화 상태 팝업이 업로드창을 가린다', '아무것도 누르지 말고 Enter나 Space를 누른다', '오른쪽 "지금 키를 받는 곳"을 본다'],
    before: before2,
    after: after2,
    dialog: dialog2,
    dialogNote: '이 버그는 상태로 끌어올 것이 없다. 창을 <dialog>로 띄우면 브라우저가 뒤쪽 입력을 막고, 포커스를 맨 위 창으로 옮기고, 닫으면 원래 자리로 돌려준다.',
    tests: './core/layers.test.ts',
    sources: {
      before: ['./demos/02-focus/before.ts'],
      after: ['./core/layers.ts', './demos/02-focus/after.ts', './demos/shared/layersView.ts'],
      dialog: ['./core/layers.ts', './demos/02-focus/dialog.ts', './demos/shared/dialogLayersView.ts'],
    },
  },
  {
    title: '3. 한글을 치고 Enter를 눌렀더니 마지막 글자가 또 나갔다',
    problem: '조합을 확정하는 Enter가 전송 핸들러까지 간다. 마지막 글자가 입력창에 남거나 한 번 더 전송된다.',
    fix: '조합 중인지를 키 이벤트에서 읽어 상태에 넣는다. 조합 중의 Enter는 아무 일도 하지 않는다.',
    steps: ['한글 입력기로 "안녕하세요"를 치고 바로 Enter를 누른다', '한글 입력기가 없으면 "입력기 흉내" 버튼을 누른다', '보낸 글 목록을 본다'],
    before: before3,
    after: after3,
    tests: './core/input.test.ts',
    sources: {
      before: ['./demos/03-ime/before.ts', './demos/shared/chatView.ts'],
      after: ['./core/input.ts', './demos/03-ime/after.ts', './demos/shared/chatView.ts'],
    },
  },
  {
    title: '4. B를 골랐는데 A의 내용이 보인다',
    problem: 'A를 누르고 바로 B를 눌렀다. B가 먼저 뜨고, 늦게 온 A의 응답이 화면을 덮어쓴다.',
    fix: '무엇을 기다리는지를 상태에 둔다. 기다리던 것이 아닌 응답은 상태를 바꾸지 못한다.',
    steps: ['"문서 A (2초)"를 누른다', '바로 "문서 B (0.3초)"를 누른다', '2초 기다린다'],
    before: before4,
    after: after4,
    tests: './core/detail.test.ts',
    sources: {
      before: ['./demos/04-stale/before.ts'],
      after: ['./core/detail.ts', './demos/04-stale/after.ts'],
    },
  },
  {
    title: '5. 세 호출이 각자 끝나고 각자 처리한다',
    problem: '화면이 열리면서 호출 세 개가 같이 나간다. 먼저 끝난 호출이 로딩을 끄고, 로그인으로 넘어간 뒤에도 토스트가 떠 있다.',
    fix: '화면 전체의 단계를 하나로 둔다. 로딩, 토스트, 로그인 이동은 그 단계를 그린 결과다.',
    steps: ['화면이 열리면 호출 세 개가 나간다. 3초쯤 지켜본다', '위의 다른 경우를 눌러 순서를 바꿔 본다'],
    before: before5,
    after: after5,
    tests: './core/screen.test.ts',
    sources: {
      before: ['./demos/05-overlap/before.ts'],
      after: ['./core/screen.ts', './demos/05-overlap/after.ts'],
    },
  },
]

// npm test 가 남긴 결과에서 이 상황의 테스트만 골라 보여 준다
function testSection(path: string) {
  const file = path.replace('./', 'src/')
  const result = testResults.testResults.find(r => r.name.endsWith(file))
  const cases = result?.assertionResults ?? []
  const passed = cases.filter(c => c.status === 'passed').length
  return [
    h('p', {}, `브라우저 없이 값만 넣어서 확인한다. ${cases.length}개 중 ${passed}개 통과 (npm test).`),
    h('ul', { class: 'tests' }, ...cases.map(c => h('li', { class: c.status }, c.title))),
    h('details', {}, h('summary', {}, file), h('pre', { class: 'code' }, raw[path] ?? '(없음)')),
  ]
}

const app = document.querySelector<HTMLElement>('#app')!
const params = new URLSearchParams(location.search)
const index = Number(params.get('demo') ?? 0) - 1
const demo = demos[index]
const v = params.get('v')
const variant = v === 'after' ? 'after' : v === 'dialog' && demo?.dialog ? 'dialog' : 'before'

const nav = h(
  'nav',
  {},
  h('a', { href: './' }, '목록'),
  ...demos.map((d, i) => h('a', { href: `?demo=${i + 1}&v=${variant}`, class: i === index ? 'on' : '' }, String(i + 1))),
)
app.append(nav)

if (!demo) {
  app.append(
    h('h1', {}, '화면 = f(상태) 예시'),
    h('p', {}, '같은 상황을 두 가지로 짰다. 고치기 전은 창과 호출이 각자 처리하고, 고친 뒤는 상태 하나를 거친다.'),
    h(
      'ul',
      { class: 'index' },
      ...demos.map((d, i) =>
        h('li', {}, d.title, ' ', h('a', { href: `?demo=${i + 1}&v=before` }, '고치기 전'), ' ', h('a', { href: `?demo=${i + 1}&v=after` }, '고친 뒤'), ' ', d.dialog ? h('a', { href: `?demo=${i + 1}&v=dialog` }, '<dialog>로') : ''),
      ),
    ),
  )
} else {
  const stage = h('div', { id: 'stage' })
  const focusBox = h('pre', { id: 'focus' })
  const stateBox = h('pre', { id: 'state' })
  const logBox = h('ol', { id: 'log' })
  const link = (v: string, label: string) => {
    const q = new URLSearchParams({ demo: String(index + 1), v })
    return h('a', { href: `?${q}`, class: v === variant ? 'on' : '' }, label)
  }

  app.append(
    h('h1', {}, demo.title),
    h('p', {}, demo.problem),
    h('div', { class: 'tabs' }, link('before', '고치기 전'), link('after', '고친 뒤'), demo.dialog ? link('dialog', '<dialog>로') : ''),
    variant === 'after' ? h('p', { class: 'fix' }, demo.fix) : '',
    variant === 'dialog' ? h('p', { class: 'fix' }, demo.dialogNote ?? '') : '',
    h('ol', { class: 'steps' }, ...demo.steps.map(s => h('li', {}, s))),
    h(
      'div',
      { class: 'work' },
      stage,
      h(
        'aside',
        {},
        h('h4', {}, '지금 키를 받는 곳'),
        focusBox,
        variant !== 'before' ? h('h4', {}, '지금 상태') : '',
        variant !== 'before' ? stateBox : '',
        h('h4', {}, '일어난 일'),
        logBox,
      ),
    ),
    h('h2', {}, '유닛 테스트'),
    ...(variant !== 'before'
      ? testSection(demo.tests)
      : [h('p', {}, '유닛 테스트로는 쓸 수 없다. 닫을지, 보낼지, 받을지를 정하는 코드가 이벤트 핸들러 안에서 DOM을 직접 건드리고, 값을 넣고 값을 받을 함수가 없다. 확인하려면 화면을 띄워 그 순간을 만들어야 한다. 게다가 핸들러 하나씩은 맞게 동작한다. 버그는 둘이 만나는 곳에 있는데, 그 만남을 담은 코드가 없다.')]),
    h('h2', {}, '코드'),
    ...(demo.sources[variant] ?? []).map(path =>
      h('details', { open: !path.includes('/shared/') }, h('summary', {}, path.replace('./', 'src/')), h('pre', { class: 'code' }, raw[path] ?? '(없음)')),
    ),
  )

  const ctx: Ctx = {
    stage,
    params,
    log: message => logBox.append(h('li', {}, message)),
    showState: state => (stateBox.textContent = JSON.stringify(state, null, 2)),
  }

  // 포커스가 어디 있는지를 눈에 보이게 한다. 2번 상황은 화면만 봐서는 알 수 없다.
  const showFocus = () => {
    const el = document.activeElement as HTMLElement | null
    if (!el || !stage.contains(el)) return (focusBox.textContent = '(예시 화면 밖)')
    const win = el.closest<HTMLElement>('[data-win]')
    const where = win ? `${win.querySelector('h3')?.textContent} 창` : '바탕 화면'
    focusBox.textContent = `${where} › ${el.textContent || el.getAttribute('placeholder') || el.tagName}`
  }
  document.addEventListener('focusin', showFocus)
  setInterval(showFocus, 200)
  showFocus()

  demo[variant]!(ctx)
}
