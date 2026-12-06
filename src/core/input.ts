// 글자 조합. 조합 중인지는 브라우저가 쥐고 있다. Enter가 올 때 같이 넘겨받는다.

export type Chat = { text: string; sent: string[] }

export const initial: Chat = { text: '', sent: [] }

/** Enter. 보낼지 말지를 정하고, 보낼 문자열을 값으로 돌려준다. */
export function onEnter(text: string, composing: boolean): { next: string; send?: string } {
  if (composing || text === '') return { next: text } // 조합 중이면 아무 일도 없다
  return { next: '', send: text }
}

/** 채팅 화면 전체로 본 Enter. 보낸 글은 목록에 쌓인다. */
export function onChatEnter(s: Chat, composing: boolean): Chat {
  const { next, send } = onEnter(s.text, composing)
  return { text: next, sent: send === undefined ? s.sent : [...s.sent, send] }
}
