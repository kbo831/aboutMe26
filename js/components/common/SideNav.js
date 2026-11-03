import { ref, onMounted, onBeforeUnmount } from "vue";

// 오른쪽 고정 섹션 메뉴 : About 섹션을 지나면 나타나고, 현재 보는 섹션(또는 클릭한 메뉴)이 크게 표시됨
const menus = [
  { id: "design-section", label: "Design" },
  { id: "publishing-section", label: "Publishing" },
  { id: "video-section", label: "Video" },
  { id: "development-section", label: "Development" },
  { id: "timeline-section", label: "Experience" },
];

export default {
  name: "SideNav",
  emits: ["open-contact"],
  setup() {
    const isVisible = ref(false); // About 섹션을 지나갔는지
    const active = ref(menus[0].id); // 현재 섹션
    let lockTimer = null; // 클릭 후 스크롤 이동 중에는 스크롤 감지로 active를 바꾸지 않음
    let ticking = false;

    const update = () => {
      ticking = false;
      const about = document.getElementById("about");
      isVisible.value = !!about && about.getBoundingClientRect().bottom < window.innerHeight * 0.5;

      if (lockTimer) return;
      // 화면 위쪽 40% 지점을 지난 마지막 섹션을 현재 섹션으로 판단
      const line = window.innerHeight * 0.4;
      let current = menus[0].id;
      menus.forEach((m) => {
        const el = document.getElementById(m.id);
        if (el && el.getBoundingClientRect().top <= line) current = m.id;
      });
      active.value = current;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    const go = (id) => {
      const el = document.getElementById(id);
      if (!el) return;
      active.value = id;
      clearTimeout(lockTimer);
      lockTimer = setTimeout(() => {
        lockTimer = null;
        update();
      }, 900);
      const headerH = document.querySelector(".header-inner")?.offsetHeight || 0;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - headerH, behavior: reduce ? "auto" : "smooth" });
    };

    onMounted(() => {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      update();
    });

    onBeforeUnmount(() => {
      clearTimeout(lockTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    });

    return { menus, isVisible, active, go };
  },
  template: `
<nav class="side-nav" :class="{ 'is-visible': isVisible }" aria-label="섹션 이동">
    <ul>
        <li v-for="m in menus" :key="m.id">
            <a :href="'#' + m.id" :class="{ 'is-active': active === m.id }" :aria-current="active === m.id ? 'true' : null" :tabindex="isVisible ? null : -1" @click.prevent="go(m.id)">{{ m.label }}</a>
        </li>
        <li>
            <button type="button" :tabindex="isVisible ? null : -1" @click="$emit('open-contact')">Contact</button>
        </li>
    </ul>
</nav>
  `,
};
