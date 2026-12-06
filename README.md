# 화면 = f(상태) 예시

바탕이 된 글: [Pure UI](https://rauchg.com/2015/pure-ui) (Guillermo Rauch, 2015)

> The fundamental idea I want to discuss is the definition of an application’s UI as a pure function of application state.

돌아가는 것: https://ezaurum.com/pure-ui-examples/

상황마다 고치기 전(창과 호출이 각자 처리)과 고친 뒤(상태 하나를 거침)가 있다.

| | 상황 | 순수 함수 | 고치기 전 / 고친 뒤 |
|---|---|---|---|
| 1 | ESC를 눌렀더니 업로드창이 닫혔다 | `src/core/layers.ts` | `src/demos/01-esc/` |
| 2 | 보이는 창과 키를 받는 창이 다르다 | `src/core/layers.ts` | `src/demos/02-focus/` |
| 3 | 한글 Enter가 두 번 나간다 | `src/core/input.ts` | `src/demos/03-ime/` |
| 4 | B를 골랐는데 A의 내용이 보인다 | `src/core/detail.ts` | `src/demos/04-stale/` |
| 5 | 세 호출이 각자 끝나고 각자 처리한다 | `src/core/screen.ts` | `src/demos/05-overlap/` |

- `src/core/` 판단이 전부 여기 있다. 버그는 여기의 유닛 테스트(`*.test.ts`)가 잡는다. 브라우저가 필요 없다.
- `src/demos/shared/` 생김새와 가짜 서버. 창 스택의 얇은 부분은 `layersView.ts`.
- 상황마다 카탈로그가 있다. 상태 값 하나를 넣으면 고친 뒤 화면이 그 상태로 뜬다. 값을 고쳐서 띄워 볼 수도 있다.
- 1번에는 Vue 판(`VueDemo.vue`)과 React 판(`ReactDemo.tsx`)이 있다. `src/core/` 와 유닛 테스트는 그대로 쓴다.
- 1, 2번에는 `<dialog>`로 띄운 판(`dialog.ts`, `dialogLayersView.ts`)이 따로 있다. 쌓이는 순서와 포커스를 브라우저에 맡기면 판단(`onEscape`)만 남는다.

## 실행

node 22와 npm이 필요하다.

```sh
npm install
npm run dev        # http://localhost:5173/
npm test           # 유닛 테스트. 결과는 예시 쪽에도 표시된다
```
