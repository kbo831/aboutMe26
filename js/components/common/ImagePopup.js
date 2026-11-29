import { ref, computed, onMounted, onBeforeUnmount } from "vue";

// 이미지 팝업 : item = { title, images: [...] }
// 이미지가 여러 장이면 슬라이드(PC/태블릿) / 세로 나열(모바일), 한 장이면 크게 보여주고 팝업 안에서 세로 스크롤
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

    const scrollBehavior = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

    const goPage = (index) => {
      const el = pages.value;
      if (!el) return;
      const next = Math.min(Math.max(index, 0), props.item.images.length - 1);
      page.value = next; // 연속 입력 시에도 바로 반영 (스크롤 애니메이션 중에는 onPagesScroll이 덮어쓰지 않음)
      isSliding = true;
      clearTimeout(slideTimer);
      slideTimer = setTimeout(() => (isSliding = false), 600);
      el.scrollTo({ left: next * el.clientWidth, behavior: scrollBehavior() });
    };

    // 터치/트랙패드로 직접 넘겼을 때 현재 페이지 갱신
    const onPagesScroll = () => {
      const el = pages.value;
      if (!isSliding && el && el.clientWidth) page.value = Math.round(el.scrollLeft / el.clientWidth);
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
      clearTimeout(slideTimer);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeydown);
    });

    return { single, page, pages, closeBtn, goPage, onPagesScroll, close, onBackdrop };
  },
  template: `
<teleport to="body">
    <div class="pop-modal" :class="{ 'pop-single': single }" role="dialog" aria-modal="true" :aria-label="item.title" @click="onBackdrop">
        <button type="button" class="pop-close" ref="closeBtn" @click="close"><span class="sr-only">닫기</span></button>
        <div v-if="single" class="pop-single-scroll">
            <img :src="item.images[0]" :alt="item.title">
        </div>
        <template v-else>
            <div class="pop-viewer">
                <button type="button" class="pop-nav pop-prev" :disabled="page === 0" @click="goPage(page - 1)"><span class="sr-only">이전 이미지</span></button>
                <div class="pop-pages" ref="pages" @scroll="onPagesScroll">
                    <div class="pop-page" v-for="(src, i) in item.images" :key="src">
                        <img :src="src" :alt="item.title + ' ' + (i + 1) + ' / ' + item.images.length" :loading="i === 0 ? 'eager' : 'lazy'">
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
