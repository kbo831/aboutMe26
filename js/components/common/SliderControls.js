// 슬라이더 컨트롤 : 이전 / 재생·정지 / 다음
// label : 어느 슬라이더의 버튼인지 스크린리더가 구분할 수 있는 이름, controls : 조작하는 목록의 id
export default {
  name: "SliderControls",
  props: {
    label: { type: String, required: true },
    controls: { type: String, required: true },
    playing: { type: Boolean, required: true },
  },
  emits: ["prev", "toggle", "next"],
  template: `
<div class="slide-ctrl" role="group" :aria-label="label + ' 슬라이드 조작'">
    <button type="button" class="slide-btn is-prev" :aria-controls="controls" :aria-label="label + ' 이전 슬라이드'" title="이전" @click="$emit('prev')"></button>
    <button type="button" class="slide-btn" :class="playing ? 'is-pause' : 'is-play'" :aria-controls="controls" :aria-label="label + (playing ? ' 자동 슬라이드 정지' : ' 자동 슬라이드 재생')" :title="playing ? '정지' : '재생'" @click="$emit('toggle')"></button>
    <button type="button" class="slide-btn is-next" :aria-controls="controls" :aria-label="label + ' 다음 슬라이드'" title="다음" @click="$emit('next')"></button>
</div>
  `,
};
