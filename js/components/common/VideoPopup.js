import { ref, onMounted, onBeforeUnmount } from "vue";

// 영상 팝업 : item = { title, src, poster, orientation }
// 팝업이 열릴 때 재생되고, 닫으면(컴포넌트가 사라지면) 영상 다운로드와 재생이 멈춤
export default {
  name: "VideoPopup",
  props: {
    item: { type: Object, required: true },
  },
  emits: ["close"],
  setup(props, { emit }) {
    const closeBtn = ref(null);

    const close = () => emit("close");

    const onKeydown = (e) => {
      if (e.key === "Escape") close();
    };

    // 영상 바깥(배경) 클릭 시 닫기
    const onBackdrop = (e) => {
      if (e.target.tagName !== "VIDEO" && !e.target.closest("button")) close();
    };

    onMounted(() => {
      document.body.style.overflow = "hidden"; // 뒤 화면 스크롤 잠금
      window.addEventListener("keydown", onKeydown);
      if (closeBtn.value) closeBtn.value.focus();
    });

    onBeforeUnmount(() => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeydown);
    });

    return { closeBtn, close, onBackdrop };
  },
  template: `
<teleport to="body">
    <div class="pop-modal pop-video-modal" role="dialog" aria-modal="true" :aria-label="item.title" @click="onBackdrop">
        <button type="button" class="pop-close" ref="closeBtn" @click="close"><span class="sr-only">닫기</span></button>
        <p class="pop-video-title">{{ item.title }}</p>
        <video class="pop-video" :class="'is-' + item.orientation" :src="item.src" :poster="item.poster || null" controls autoplay playsinline preload="auto"></video>
    </div>
</teleport>
  `,
};
