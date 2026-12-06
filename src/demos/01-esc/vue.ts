// Vue 판을 예시 화면에 올린다.
import { createApp } from 'vue'
import type { Ctx } from '../../harness'
import VueDemo from './VueDemo.vue'

export function vue(ctx: Ctx) {
  createApp(VueDemo, { ctx }).mount(ctx.stage)
}
