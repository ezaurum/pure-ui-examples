// React로. useReducer 의 리듀서가 core/layers 의 순수 함수를 부르기만 한다.
// core 는 한 줄도 바뀌지 않았고, 유닛 테스트도 그대로다.
import { useEffect, useReducer, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import type { Ctx } from '../../harness'
import { cancelUpload, initial, layerProps, onEscape, open, startUpload, tick, type State, percentOf } from '../../core/layers'

type Action = 'escape' | 'startUpload' | 'openHelp' | 'cancelUpload' | 'tick'

function reducer(s: State, action: Action): State {
  switch (action) {
    case 'escape':
      return onEscape(s)
    case 'startUpload':
      return startUpload(s)
    case 'openHelp':
      return open(s, { kind: 'shortcuts' })
    case 'cancelUpload':
      return cancelUpload(s)
    case 'tick':
      return tick(s)
  }
}

function ReactDemo({ ctx }: { ctx: Ctx }) {
  const [state, dispatch] = useReducer(reducer, initial)
  const act = (action: Action, what: string) => {
    ctx.log(what)
    dispatch(action)
  }

  // 상태 → 화면. 아래 JSX는 여기서 계산한 값만 본다
  const layers = layerProps(state.layers)
  useEffect(() => {
    ctx.showState(state)
  }, [state])

  // 맨 위 창이나 그 안의 단계가 바뀌면 포커스를 맨 위 창으로 옮긴다
  const root = useRef<HTMLDivElement>(null)
  const topLayer = state.layers.at(-1)
  const top = topLayer ? topLayer.kind + ('phase' in topLayer ? topLayer.phase : '') : ''
  useEffect(() => {
    const win = root.current?.querySelector<HTMLElement>('.win[data-autofocus]')
    if (win && !win.contains(document.activeElement)) win.querySelector('button')?.focus()
  }, [top])

  // 이벤트 → 상태
  useEffect(() => {
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') act('escape', 'ESC')
      if (e.key === '?') act('openHelp', '단축키 안내 열기')
    }
    window.addEventListener('keydown', onKeydown)
    const timer = window.setInterval(() => dispatch('tick'), 300)
    return () => {
      window.removeEventListener('keydown', onKeydown)
      clearInterval(timer)
    }
  }, [])

  return (
    <div ref={root}>
      <div className="toolbar">
        <button onClick={() => act('startUpload', '업로드 시작')}>업로드 시작</button>
        <button onClick={() => act('openHelp', '단축키 안내 열기')}>단축키 안내</button>
      </div>

      {layers.map(p => (
        <section key={p.layer.kind} className={`win ${p.layer.kind}`} data-win={p.layer.kind} style={{ zIndex: p.zIndex + 1 }} inert={p.inert} data-autofocus={p.autoFocus || undefined}>
          {p.layer.kind === 'upload' && (
            <>
              <h3>파일 업로드</h3>
              <div className="track">
                <div className="bar" style={{ width: `${percentOf(p.layer)}%` }} />
              </div>
              <p className="status">{p.layer.phase === 'done' ? '업로드 완료' : `report.pdf 올리는 중 ${percentOf(p.layer)}%`}</p>
              {p.layer.phase === 'uploading' && (
                <div className="row">
                  <button onClick={() => act('escape', '업로드 취소 버튼')}>업로드 취소</button>
                </div>
              )}
              {p.layer.phase === 'confirmCancel' && (
                <div className="confirm">
                  <p>업로드를 취소할까요?</p>
                  <div className="row">
                    <button onClick={() => act('escape', '계속 올리기')}>계속 올리기</button>
                    <button className="danger" onClick={() => act('cancelUpload', '취소한다')}>
                      취소한다
                    </button>
                  </div>
                </div>
              )}
              {p.layer.phase === 'done' && (
                <div className="row">
                  <button onClick={() => act('escape', '업로드창 닫기')}>닫기</button>
                </div>
              )}
            </>
          )}
          {p.layer.kind === 'shortcuts' && (
            <>
              <h3>단축키 안내</h3>
              <p>ESC 맨 위 창 닫기</p>
              <p>? 이 안내 열기</p>
              <div className="row">
                <button onClick={() => act('escape', '안내창 닫기')}>닫기</button>
              </div>
            </>
          )}
        </section>
      ))}
    </div>
  )
}

/** React 판을 예시 화면에 올린다. */
export function react(ctx: Ctx) {
  createRoot(ctx.stage).render(<ReactDemo ctx={ctx} />)
}
