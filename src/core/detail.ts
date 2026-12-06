// 기다리는 요청. 무엇을 골랐고 무엇을 기다리는지를 상태에 둔다.

export type Data = { title: string; body: string }

export type Detail =
  | { status: 'idle' }
  | { status: 'loading'; id: string }
  | { status: 'ready'; id: string; data: Data }
  | { status: 'failed'; id: string }

export const initial: Detail = { status: 'idle' }

/** 항목을 골랐다. 이제부터 기다리는 것은 이 id다. */
export function select(_s: Detail, id: string): Detail {
  return { status: 'loading', id }
}

/** 응답이 왔다. 응답에는 어느 요청의 것인지가 붙어 온다. */
export function onResponse(s: Detail, res: { id: string; data: Data }): Detail {
  if (s.status !== 'loading' || s.id !== res.id) return s // 기다리던 것이 아니면 버린다
  return { status: 'ready', id: res.id, data: res.data }
}

export function onFailure(s: Detail, id: string): Detail {
  if (s.status !== 'loading' || s.id !== id) return s
  return { status: 'failed', id }
}

/** 목록에서 강조할 항목. 따로 기억하지 않고 상태에서 읽는다. */
export function selectedId(s: Detail): string | undefined {
  return s.status === 'idle' ? undefined : s.id
}
