// 화면 단계. 호출마다 플래그를 두지 않고 화면 전체의 단계를 하나로 둔다.

export type Item = { id: number; title: string }
export type Notice = { id: number; text: string }
export type User = { name: string }

type Parts = { list: Item[]; notices: Notice[] | 'failed'; user: User }

export type Screen =
  | ({ status: 'loading' } & Partial<Parts>)
  | ({ status: 'ready' } & Parts)
  | { status: 'failed' }
  | { status: 'left' } // 로그인으로 떠남

export type Result =
  | { kind: 'ok'; part: Partial<Parts> }
  | { kind: 'failed' } // 이 화면을 그릴 수 없는 실패
  | { kind: 'unauthorized' }

export const initial: Screen = { status: 'loading' }

/** 호출 하나가 끝났다. 모든 응답은 이 함수를 거쳐서만 화면을 바꾼다. */
export function onResult(s: Screen, r: Result): Screen {
  if (s.status === 'left') return s // 떠난 화면은 아무것도 받지 않는다
  if (r.kind === 'unauthorized') return { status: 'left' }
  if (s.status !== 'loading') return s
  if (r.kind === 'failed') return { status: 'failed' }
  const next = { ...s, ...r.part } // 도착한 조각을 채운다
  if (next.list && next.notices && next.user)
    return { status: 'ready', list: next.list, notices: next.notices, user: next.user }
  return next
}

export type Call = 'list' | 'notices' | 'user'
export type Reply = { status: number; data?: unknown }

/** 서버 응답을 "이 화면에 무슨 일이 일어났나"로 옮긴다. 호출마다 실패의 뜻이 다르다. */
export function toResult(call: Call, reply: Reply): Result {
  if (reply.status === 401) return { kind: 'unauthorized' }
  if (reply.status !== 200) {
    // 공지는 못 불러와도 화면은 쓸 수 있다. 목록과 사용자는 없으면 화면을 그릴 수 없다.
    return call === 'notices' ? { kind: 'ok', part: { notices: 'failed' } } : { kind: 'failed' }
  }
  if (call === 'list') return { kind: 'ok', part: { list: reply.data as Item[] } }
  if (call === 'notices') return { kind: 'ok', part: { notices: reply.data as Notice[] } }
  return { kind: 'ok', part: { user: reply.data as User } }
}

/** 로딩 표시에 쓸 값. 도착한 조각 수. */
export function arrived(s: Screen): number {
  if (s.status !== 'loading') return 0
  return [s.list, s.notices, s.user].filter(Boolean).length
}

/** 공지 실패 안내를 띄울지. 응답 처리 코드가 띄우는 게 아니라 상태를 그린 결과다. */
export function showNoticeFailure(s: Screen): boolean {
  return (s.status === 'loading' || s.status === 'ready') && s.notices === 'failed'
}
