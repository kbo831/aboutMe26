import { ref, computed, onMounted, onBeforeUnmount } from "vue";

// 이미지 팝업 : item = { title, images: [...], labels?: [...] }
// 시안 선택 버튼이 있는 경우 모바일에서도 좌우로 넘김
export default {
  name: "ImagePopup",
  props: {
    item: { type: Object, required: true },
  },
  emits: ["close"],
  setup(props, { emit }) {
    const single = computed(() => props.item.images.length === 1);
    const page = ref(0); // 현재 페이지 (0부터)
    const pages = ref(null);
    const closeBtn = ref(null);
    let isSliding = false;
    let slideTimer = null;
    let drag = null;

    const stopSliding = () => {
      clearTimeout(slideTimer);
      isSliding = false;
    };

    const scrollBehavior = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

    const goPage = (index) => {
      const el = pages.value;
      if (!el) return;
      const next = Math.min(Math.max(index, 0), props.item.images.length - 1);
      page.value = next; // 연속 입력 시에도 바로 반영 (스크롤 애니메이션 중에는 onPagesScroll이 덮어쓰지 않음)
      isSliding = true;
      clearTimeout(slideTimer);
      slideTimer = setTimeout(stopSliding, 600);
      el.scrollTo({ left: next * el.clientWidth, behavior: scrollBehavior() });
    };

    // 터치/트랙패드로 직접 넘겼을 때 현재 페이지 갱신
    const onPagesScroll = () => {
      const el = pages.value;
      if (isSliding || !el || !el.clientWidth) return;
      const index = Math.round(el.scrollLeft / el.clientWidth);
      page.value = Math.min(Math.max(index, 0), props.item.images.length - 1);
    };

    // 터치는 브라우저의 가로 스크롤에 맡기고 마우스 왼쪽 버튼만 직접 처리
    const startDrag = (e) => {
      if (!props.item.labels || !e.isPrimary || e.button !== 0) return;
      stopSliding();
      if (e.pointerType !== "mouse" || e.target.tagName !== "IMG") return;
      const el = pages.value;
      if (!el.clientWidth) return;
      drag = { id: e.pointerId, x: e.clientX, left: el.scrollLeft, start: Math.round(el.scrollLeft / el.clientWidth) };
      e.target.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
    };

    const moveDrag = (e) => {
      if (drag?.id !== e.pointerId) return;
      pages.value.scrollLeft = drag.left + drag.x - e.clientX;
    };

    const endDrag = (e) => {
      if (drag?.id !== e.pointerId) return;
      const el = pages.value;
      const distance = e.type === "pointerup" ? drag.x - e.clientX : 0;
      const threshold = Math.min(60, el.clientWidth * 0.15);
      const step = Math.abs(distance) >= threshold ? Math.sign(distance) : 0;
      const target = drag.start + step;
      drag = null;
      el.classList.remove("is-dragging");
      goPage(target);
    };

    const close = () => emit("close");

    const onKeydown = (e) => {
      if (e.key === "Escape") close();
      else if (!single.value && e.key === "ArrowLeft") goPage(page.value - 1);
      else if (!single.value && e.key === "ArrowRight") goPage(page.value + 1);
    };

    // 이미지 바깥(배경) 클릭 시 닫기
    const onBackdrop = (e) => {
      if (e.target.tagName !== "IMG" && !e.target.closest("button")) close();
    };

    onMounted(() => {
      document.body.style.overflow = "hidden"; // 뒤 화면 스크롤 잠금
      window.addEventListener("keydown", onKeydown);
      if (closeBtn.value) closeBtn.value.focus();
    });

    onBeforeUnmount(() => {
      stopSliding();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeydown);
    });

    return { single, page, pages, closeBtn, goPage, onPagesScroll, startDrag, moveDrag, endDrag, close, onBackdrop };
  },
  template: `
<teleport to="body">
    <div class="pop-modal" :class="{ 'pop-single': single, 'pop-variants': item.labels }" role="dialog" aria-modal="true" :aria-label="item.title" @click="onBackdrop">
        <button type="button" class="pop-close" ref="closeBtn" @click="close"><span class="sr-only">닫기</span></button>
        <div v-if="single" class="pop-single-scroll">
            <img :src="item.images[0]" :alt="item.title">
        </div>
        <template v-else>
            <div v-if="item.labels" class="pop-choices" role="group" aria-label="시안 선택" @click.stop>
                <button v-for="(label, i) in item.labels" :key="label" type="button" :aria-pressed="page === i" @click="goPage(i)">{{ label }}</button>
            </div>
            <div class="pop-viewer">
                <button type="button" class="pop-nav pop-prev" :disabled="page === 0" @click="goPage(page - 1)"><span class="sr-only">이전 이미지</span></button>
                <div class="pop-pages" ref="pages" @scroll="onPagesScroll"
                     @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="endDrag"
                     @pointercancel="endDrag" @lostpointercapture="endDrag">
                    <div class="pop-page" v-for="(src, i) in item.images" :key="src">
                        <img :src="src" :draggable="item.labels ? false : null" :alt="item.title + ' ' + (item.labels?.[i] || (i + 1) + ' / ' + item.images.length)" :loading="i === 0 ? 'eager' : 'lazy'">
                    </div>
                </div>
                <button type="button" class="pop-nav pop-next" :disabled="page === item.images.length - 1" @click="goPage(page + 1)"><span class="sr-only">다음 이미지</span></button>
            </div>
            <p class="pop-count" aria-live="polite">{{ page + 1 }} / {{ item.images.length }}</p>
        </template>
    </div>
</teleport>
  `,
};
