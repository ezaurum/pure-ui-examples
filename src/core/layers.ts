// 창 스택. 떠 있는 창을 배열 하나로 둔다. 마지막 것이 맨 위다.

export type Layer =
  | { kind: 'upload'; phase: 'uploading' | 'confirmCancel'; percent: number } // 진행률은 올리는 동안에만 있다
  | { kind: 'upload'; phase: 'done' }
  | { kind: 'shortcuts' }
  | { kind: 'syncStatus' }

export type State = { layers: Layer[] }

export const initial: State = { layers: [] }

const replaceTop = (s: State, layer: Layer): State => ({ ...s, layers: [...s.layers.slice(0, -1), layer] })

/** 창을 맨 위에 올린다. 같은 창이 이미 떠 있으면 그대로 둔다. */
export function open(s: State, layer: Layer): State {
  if (s.layers.some(l => l.kind === layer.kind)) return s
  return { ...s, layers: [...s.layers, layer] }
}

export function startUpload(s: State): State {
  return open(s, { kind: 'upload', phase: 'uploading', percent: 0 })
}

/** ESC. 화면 전체에서 한 군데서만 듣고 이 함수에 넘긴다. */
export function onEscape(s: State): State {
  const top = s.layers.at(-1)
  if (!top) return s
  if (top.kind === 'upload' && top.phase === 'uploading')
    return replaceTop(s, { ...top, phase: 'confirmCancel' }) // 닫지 않고 되묻는다
  if (top.kind === 'upload' && top.phase === 'confirmCancel')
    return replaceTop(s, { ...top, phase: 'uploading' }) // 되묻는 것만 닫는다
  return { ...s, layers: s.layers.slice(0, -1) } // 맨 위 하나만 닫는다
}

/** "취소한다"를 눌렀을 때. */
export function cancelUpload(s: State): State {
  return { ...s, layers: s.layers.filter(l => l.kind !== 'upload') }
}

/** 시간이 흘렀다. 올리는 중이면 1% 나아간다. 되묻는 동안에도 업로드는 계속된다. */
export function tick(s: State): State {
  if (!s.layers.some(l => l.kind === 'upload' && l.phase !== 'done')) return s
  return { ...s, layers: s.layers.map(advance) }
}

function advance(l: Layer): Layer {
  if (l.kind !== 'upload' || l.phase === 'done') return l
  return l.percent >= 99 ? { kind: 'upload', phase: 'done' } : { ...l, percent: l.percent + 1 }
}

/** 그릴 때 쓸 진행률. 다 올린 뒤에는 100이다. */
export function percentOf(l: Layer & { kind: 'upload' }): number {
  return l.phase === 'done' ? 100 : l.percent
}

/** 브라우저가 창을 닫았다(<dialog>의 close). 상태가 따라간다. */
export function onClosed(s: State, kind: Layer['kind']): State {
  if (!s.layers.some(l => l.kind === kind)) return s
  return { ...s, layers: s.layers.filter(l => l.kind !== kind) }
}

export type LayerProps = { layer: Layer; zIndex: number; inert: boolean; autoFocus: boolean }

/** 그릴 때 쓸 값. 쌓이는 순서와 입력받는 창이 같은 배열에서 나온다. <dialog>로 띄우면 필요 없다. */
export function layerProps(layers: Layer[]): LayerProps[] {
  return layers.map((layer, i) => {
    const isTop = i === layers.length - 1
    return { layer, zIndex: i, inert: !isTop, autoFocus: isTop }
  })
}
