import { ref, onMounted, onBeforeUnmount } from "vue";

// 기술스택 팝업 : item = { title, tools: [...] } (모바일에서 카드의 기술스택 버튼을 눌렀을 때 사용)
export default {
  name: "ToolsPopup",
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

    // 팝업 상자 바깥(배경) 클릭 시 닫기
    const onBackdrop = (e) => {
      if (!e.target.closest(".pop-tools-box") && !e.target.closest("button")) close();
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
    <div class="pop-modal pop-tools-modal" role="dialog" aria-modal="true" :aria-label="item.title + ' 기술스택'" @click="onBackdrop">
        <button type="button" class="pop-close" ref="closeBtn" @click="close"><span class="sr-only">닫기</span></button>
        <div class="pop-tools-box">
            <h4 class="pop-tools-title">{{ item.title }} 기술스택</h4>
            <ul class="pop-stack">
                <li v-for="tool in item.tools" :key="tool">{{ tool }}</li>
            </ul>
        </div>
    </div>
</teleport>
  `,
};
