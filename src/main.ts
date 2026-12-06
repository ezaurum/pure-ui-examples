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
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'

hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('xml', xml)

/** 코드를 색을 입혀 보여 준다. */
function codeBlock(source: string | undefined, path = '') {
  const pre = h('pre', { class: 'code' })
  if (source === undefined) pre.textContent = '(없음)'
  else pre.innerHTML = hljs.highlight(source, { language: path.endsWith('.vue') ? 'xml' : 'typescript' }).value
  return pre
}

const raw = import.meta.glob(['./demos/**/*.ts', './demos/**/*.vue', './demos/**/*.tsx', './core/*.ts'], {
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
    states: [
      { name: '창 없음', state: { layers: [], percent: 0 } },
      { name: '올리는 중 62%', state: { layers: [{ kind: 'upload', phase: 'uploading' }], percent: 62 } },
      { name: '올리는 중, 위에 단축키 안내', state: { layers: [{ kind: 'upload', phase: 'uploading' }, { kind: 'shortcuts' }], percent: 62 } },
      { name: '취소할지 묻는 중', state: { layers: [{ kind: 'upload', phase: 'confirmCancel' }], percent: 62 } },
      { name: '다 올림', state: { layers: [{ kind: 'upload', phase: 'done' }], percent: 100 } },
    ],
    dialog: dialog1,
    vue: ctx => void import('./demos/01-esc/vue').then(m => m.vue(ctx)), // 그 판을 볼 때만 Vue를 받아 온다
    react: ctx => void import('./demos/01-esc/ReactDemo').then(m => m.react(ctx)),
    reactNote: '같은 core/layers.ts 를 React 로 감쌌다. useReducer 의 리듀서가 순수 함수를 부르기만 한다. core 와 유닛 테스트는 한 줄도 바뀌지 않았다.',
    vueNote: '같은 core/layers.ts 를 Vue 로 감쌌다. 상태는 ref 하나에 두고, 바꿀 때는 순수 함수만 거친다. core 와 유닛 테스트는 한 줄도 바뀌지 않았다.',
    dialogNote: '창을 <dialog>로 띄우면 쌓이는 순서와 ESC를 누가 받는지는 브라우저가 한다. layerProps와 화면 전체의 ESC 리스너가 필요 없다. 그래도 onEscape는 남는다. 올리는 중이면 닫지 않고 되묻는다는 것은 앱의 판단이다. ESC를 계속 눌러 보면 업로드창은 닫히지 않는다.',
    tests: './core/layers.test.ts',
    sources: {
      before: ['./demos/01-esc/before.ts'],
      after: ['./core/layers.ts', './demos/01-esc/after.ts', './demos/shared/layersView.ts'],
      dialog: ['./core/layers.ts', './demos/01-esc/dialog.ts', './demos/shared/dialogLayersView.ts'],
      vue: ['./demos/01-esc/VueDemo.vue', './core/layers.ts'],
      react: ['./demos/01-esc/ReactDemo.tsx', './core/layers.ts'],
    },
  },
  {
    title: '2. 보이는 창과 키를 받는 창이 다르다',
    problem: '업로드창이 다른 팝업에 가려졌는데 포커스는 가려진 "업로드 취소" 버튼에 남아 있다. Enter를 누르면 보이지 않는 버튼이 눌린다.',
    fix: '쌓이는 순서와 입력받는 창을 같은 배열에서 계산한다. 맨 위가 아닌 창은 inert가 되고 포커스는 맨 위 창으로 간다.',
    steps: ['"업로드 시작"을 누른다', '1.5초 뒤 동기화 상태 팝업이 업로드창을 가린다', '아무것도 누르지 말고 Enter나 Space를 누른다', '오른쪽 "지금 키를 받는 곳"을 본다'],
    before: before2,
    after: after2,
    states: [
      { name: '올리는 중, 위에 동기화 상태', state: { layers: [{ kind: 'upload', phase: 'uploading' }, { kind: 'syncStatus' }], percent: 62 } },
      { name: '동기화 상태 위에 업로드', state: { layers: [{ kind: 'syncStatus' }, { kind: 'upload', phase: 'uploading' }], percent: 62 } },
      { name: '세 창이 다 뜸', state: { layers: [{ kind: 'upload', phase: 'uploading' }, { kind: 'syncStatus' }, { kind: 'shortcuts' }], percent: 62 } },
    ],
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
    states: [
      { name: '빈 입력창', state: { input: { text: '', composing: false }, sent: [] } },
      { name: '치는 중', state: { input: { text: '안녕하세요', composing: true }, sent: [] } },
      { name: '한 번 보냄', state: { input: { text: '', composing: false }, sent: ['안녕하세요'] } },
      { name: '여러 번 보냄, 다음 글 치는 중', state: { input: { text: '저녁', composing: true }, sent: ['안녕하세요', '회의 끝났어요', '이따 봬요'] } },
    ],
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
    states: [
      { name: '아직 안 고름', state: { status: 'idle' } },
      { name: 'B를 기다리는 중', state: { status: 'loading', id: 'B' } },
      { name: 'B가 보임', state: { status: 'ready', id: 'B', data: { title: '문서 B', body: 'B의 내용입니다.' } } },
      { name: 'A를 못 불러옴', state: { status: 'failed', id: 'A' } },
    ],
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
    states: [
      { name: '아무것도 안 옴', state: { status: 'loading' } },
      { name: '목록만 옴', state: { status: 'loading', list: [{ id: 1, title: '3분기 보고서' }] } },
      { name: '목록 오고 공지 실패, 사용자 기다리는 중', state: { status: 'loading', list: [{ id: 1, title: '3분기 보고서' }], notices: 'failed' } },
      { name: '다 옴', state: { status: 'ready', list: [{ id: 1, title: '3분기 보고서' }, { id: 2, title: '회의록' }], notices: [{ id: 1, text: '토요일 02시 점검' }], user: { name: '사용자' } } },
      { name: '다 왔는데 공지만 실패', state: { status: 'ready', list: [{ id: 1, title: '3분기 보고서' }], notices: 'failed', user: { name: '사용자' } } },
      { name: '화면을 그릴 수 없음', state: { status: 'failed' } },
      { name: '로그인으로 떠남', state: { status: 'left' } },
    ],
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
    h('details', {}, h('summary', {}, file), codeBlock(raw[path], path)),
  ]
}

const app = document.querySelector<HTMLElement>('#app')!
const params = new URLSearchParams(location.search)
const index = Number(params.get('demo') ?? 0) - 1
const demo = demos[index]
const v = params.get('v')
const variant = v === 'after' ? 'after' : v === 'catalog' ? 'catalog' : v === 'dialog' && demo?.dialog ? 'dialog' : v === 'vue' && demo?.vue ? 'vue' : v === 'react' && demo?.react ? 'react' : 'before'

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
      'blockquote',
      {},
      h('p', {}, 'The fundamental idea I want to discuss is the definition of an application’s UI as a pure function of application state.'),
      h('cite', {}, 'Guillermo Rauch, ', h('a', { href: 'https://rauchg.com/2015/pure-ui' }, 'Pure UI'), ', 2015'),
    ),
    h(
      'ul',
      { class: 'index' },
      ...demos.map((d, i) =>
        h('li', {}, d.title, ' ', h('a', { href: `?demo=${i + 1}&v=before` }, '고치기 전'), ' ', h('a', { href: `?demo=${i + 1}&v=after` }, '고친 뒤'), ' ', d.dialog ? h('a', { href: `?demo=${i + 1}&v=dialog` }, '<dialog>로') : '', ' ', d.vue ? h('a', { href: `?demo=${i + 1}&v=vue` }, 'Vue로') : '', ' ', d.react ? h('a', { href: `?demo=${i + 1}&v=react` }, 'React로') : '', ' ', h('a', { href: `?demo=${i + 1}&v=catalog` }, '카탈로그')),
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

  // 카탈로그. 상태 값 하나를 넣으면 그 화면이 뜬다. 앞 단계를 눌러서 거기까지 갈 필요가 없다.
  const picked = Number(params.get('s') ?? 0)
  const edited = params.get('json')
  let initialState: unknown = demo.states[picked]?.state ?? demo.states[0].state
  let jsonError = ''
  if (edited !== null) {
    try {
      initialState = JSON.parse(edited)
    } catch (e) {
      jsonError = `JSON을 읽지 못했다: ${(e as Error).message}`
    }
  }
  function catalogBar() {
    const go = (extra: Record<string, string>) => `?${new URLSearchParams({ demo: String(index + 1), v: 'catalog', ...extra })}`
    const editor = h('textarea', { id: 'edit', spellcheck: false, value: edited ?? JSON.stringify(initialState, null, 2) })
    const apply = h('button', {}, '이 값으로 띄우기')
    apply.onclick = () => (location.href = go({ json: editor.value }))
    return h(
      'div',
      { class: 'catalog' },
      h('p', {}, '상태 값 하나를 넣으면 그 화면이 뜬다. 앞 단계를 눌러서 거기까지 갈 필요가 없다. 시간과 서버는 멈춰 있고 키와 버튼은 살아 있다.'),
      h('div', { class: 'tabs states' }, ...demo.states.map((st, i) => h('a', { href: go({ s: String(i) }), class: edited === null && i === picked ? 'on' : '' }, st.name))),
      h('h4', {}, '넣을 상태 (고쳐서 띄워 볼 수 있다)'),
      editor,
      h('div', { class: 'row' }, apply),
      jsonError ? h('p', { class: 'error-text' }, jsonError) : '',
    )
  }

  app.append(
    h('h1', {}, demo.title),
    h('p', {}, demo.problem),
    h('div', { class: 'tabs' }, link('before', '고치기 전'), link('after', '고친 뒤'), demo.dialog ? link('dialog', '<dialog>로') : '', demo.vue ? link('vue', 'Vue로') : '', demo.react ? link('react', 'React로') : '', link('catalog', '카탈로그')),
    variant === 'after' ? h('p', { class: 'fix' }, demo.fix) : '',
    variant === 'dialog' ? h('p', { class: 'fix' }, demo.dialogNote ?? '') : '',
    variant === 'vue' ? h('p', { class: 'fix' }, demo.vueNote ?? '') : '',
    variant === 'react' ? h('p', { class: 'fix' }, demo.reactNote ?? '') : '',
    variant === 'catalog' ? catalogBar() : h('ol', { class: 'steps' }, ...demo.steps.map(s => h('li', {}, s))),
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
    variant === 'catalog' ? '' : h('h2', {}, '유닛 테스트'),
    ...(variant === 'catalog'
      ? []
      : variant !== 'before'
      ? testSection(demo.tests)
      : [h('p', {}, '유닛 테스트로는 쓸 수 없다. 닫을지, 보낼지, 받을지를 정하는 코드가 이벤트 핸들러 안에서 DOM을 직접 건드리고, 값을 넣고 값을 받을 함수가 없다. 확인하려면 화면을 띄워 그 순간을 만들어야 한다. 게다가 핸들러 하나씩은 맞게 동작한다. 버그는 둘이 만나는 곳에 있는데, 그 만남을 담은 코드가 없다.')]),
    h('h2', {}, '코드'),
    ...(demo.sources[variant === 'catalog' ? 'after' : variant] ?? []).map(path =>
      h('details', { open: !path.includes('/shared/') }, h('summary', {}, path.replace('./', 'src/')), codeBlock(raw[path], path)),
    ),
  )

  const ctx: Ctx = {
    stage,
    params,
    initial: variant === 'catalog' ? initialState : undefined,
    frozen: variant === 'catalog',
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

  stage.classList.toggle('frozen', ctx.frozen)
  demo[variant === 'catalog' ? 'after' : variant]!(ctx)
}
