// 글자 조합. 조합 중인지를 입력창 상태에 넣는다.

export type Input = { text: string; composing: boolean }

export type Chat = { input: Input; sent: string[] }

export const initial: Chat = { input: { text: '', composing: false }, sent: [] }

/** Enter. 보낼지 말지를 정하고, 보낼 문자열을 값으로 돌려준다. */
export function onEnter(s: Input): { next: Input; send?: string } {
  if (s.composing || s.text === '') return { next: s } // 조합 중이면 아무 일도 없다
  return { next: { text: '', composing: false }, send: s.text }
}

/** 채팅 화면 전체로 본 Enter. 보낸 글은 목록에 쌓인다. */
export function onChatEnter(s: Chat, input: Input): Chat {
  const { next, send } = onEnter(input)
  return { input: next, sent: send === undefined ? s.sent : [...s.sent, send] }
}
