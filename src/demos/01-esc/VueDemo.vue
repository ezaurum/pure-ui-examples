<script setup lang="ts">
// Vue로. 상태는 ref 하나에 두고, 바꿀 때는 core/layers 의 순수 함수만 거친다.
// core 는 한 줄도 바뀌지 않았고, 유닛 테스트도 그대로다.
import { computed, nextTick, onMounted, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue'
import type { Ctx } from '../../harness'
import { cancelUpload, initial, layerProps, onEscape, open, startUpload, tick, type State, percentOf } from '../../core/layers'

const props = defineProps<{ ctx: Ctx }>()

const state = shallowRef<State>(initial)

function update(f: (s: State) => State, what?: string) {
  const next = f(state.value)
  if (what && next !== state.value) props.ctx.log(what)
  state.value = next
}

// 상태 → 화면. 템플릿은 여기서 계산한 값만 본다
const layers = computed(() => layerProps(state.value.layers))
watch(state, s => props.ctx.showState(s), { immediate: true })

// 맨 위 창이나 그 안의 단계가 바뀌면 포커스를 맨 위 창으로 옮긴다
const root = useTemplateRef<HTMLElement>('root')
const top = computed(() => {
  const layer = state.value.layers.at(-1)
  return layer ? layer.kind + ('phase' in layer ? layer.phase : '') : ''
})
watch(top, async () => {
  await nextTick()
  const win = root.value?.querySelector<HTMLElement>('.win[data-autofocus]')
  if (win && !win.contains(document.activeElement)) win.querySelector('button')?.focus()
})

// 이벤트 → 상태
const openHelp = () => update(s => open(s, { kind: 'shortcuts' }), '단축키 안내 열기')
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') update(onEscape, 'ESC')
  if (e.key === '?') openHelp()
}
let timer = 0
onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  timer = window.setInterval(() => update(tick), 300)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  clearInterval(timer)
})
</script>

<template>
  <div ref="root">
    <div class="toolbar">
      <button @click="update(startUpload, '업로드 시작')">업로드 시작</button>
      <button @click="openHelp">단축키 안내</button>
    </div>

    <section
      v-for="p in layers"
      :key="p.layer.kind"
      class="win"
      :class="p.layer.kind"
      :data-win="p.layer.kind"
      :style="{ zIndex: p.zIndex + 1 }"
      :inert="p.inert"
      :data-autofocus="p.autoFocus || undefined"
    >
      <template v-if="p.layer.kind === 'upload'">
        <h3>파일 업로드</h3>
        <div class="track"><div class="bar" :style="{ width: percentOf(p.layer) + '%' }" /></div>
        <p class="status">
          {{ p.layer.phase === 'done' ? '업로드 완료' : `report.pdf 올리는 중 ${percentOf(p.layer)}%` }}
        </p>
        <div v-if="p.layer.phase === 'uploading'" class="row">
          <button @click="update(onEscape, '업로드 취소 버튼')">업로드 취소</button>
        </div>
        <div v-else-if="p.layer.phase === 'confirmCancel'" class="confirm">
          <p>업로드를 취소할까요?</p>
          <div class="row">
            <button @click="update(onEscape, '계속 올리기')">계속 올리기</button>
            <button class="danger" @click="update(cancelUpload, '취소한다')">취소한다</button>
          </div>
        </div>
        <div v-else class="row">
          <button @click="update(onEscape, '업로드창 닫기')">닫기</button>
        </div>
      </template>

      <template v-else-if="p.layer.kind === 'shortcuts'">
        <h3>단축키 안내</h3>
        <p>ESC 맨 위 창 닫기</p>
        <p>? 이 안내 열기</p>
        <div class="row"><button @click="update(onEscape, '안내창 닫기')">닫기</button></div>
      </template>
    </section>
  </div>
</template>
