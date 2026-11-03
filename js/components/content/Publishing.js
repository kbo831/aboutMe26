import { ref, computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import publishingProjects from "../../data/publishingProjects.js";
import shortsList from "../../data/shortsList.js";

const ROLLING_SPEED = 60; // 롤링 속도 (px/초) : 항목 개수와 관계없이 같은 속도로 보이게 함

// 가로 롤링 슬라이더 공통 로직 (홈페이지 메인 퍼블리싱, 쇼츠 디자인에서 같이 사용)
const useMarquee = (list) => {
  const box = ref(null);
  const copies = ref(1); // 목록 반복 횟수
  const isStatic = ref(false); // 항목이 화면에 다 들어가면 롤링 없이 가운데 정렬
  const shift = ref(0); // 한 세트 너비(px) : 이 거리만큼 이동하면 처음 위치와 이어짐
  const isReady = ref(false);
  const count = list.length; // 복제본 구분용 (index >= count 이면 복제본)

  // 화면 너비 안을 채울 만큼 목록을 반복
  const loop = computed(() => Array.from({ length: copies.value }, () => list).flat());
  const trackStyle = computed(() => ({
    "--pub-shift": shift.value + "px",
    "--pub-duration": Math.max(shift.value / ROLLING_SPEED, 1) + "s",
  }));

  // 항목 개수/화면 너비에 맞춰 반복 횟수와 이동 거리 계산
  let observer = null;
  const measure = () => {
    const el = box.value;
    if (!el) return;
    const items = el.querySelectorAll(".pub-item");
    if (items.length < count) return;
    const first = items[0];
    const last = items[count - 1];
    const gap = parseFloat(getComputedStyle(first).marginRight) || 0;
    const fitWidth = last.offsetLeft + last.offsetWidth - first.offsetLeft; // 한 세트 너비(마지막 간격 제외)
    isStatic.value = fitWidth <= el.clientWidth;
    shift.value = fitWidth + gap;
    copies.value = isStatic.value ? 1 : Math.ceil(el.clientWidth / shift.value) + 1;
    isReady.value = true;
  };

  const start = () => {
    if (!box.value) return; // css 로딩 중 컴포넌트가 사라진 경우
    measure();
    observer = new ResizeObserver(measure);
    observer.observe(box.value);
  };
  const stop = () => observer && observer.disconnect();

  return { box, isStatic, isReady, loop, trackStyle, count, start, stop };
};

export default {
  name: "PublishingSection", // 컴포넌트 이름
  setup() {
    const { box: mainBox, isStatic: mainStatic, isReady: mainReady, loop: mainLoop, trackStyle: mainStyle, count: mainCount, start: startMain, stop: stopMain } = useMarquee(publishingProjects);
    const { box: marquee, isStatic, isReady, loop: shortsLoop, trackStyle, count: shortsCount, start: startShorts, stop: stopShorts } = useMarquee(shortsList);

    const closeBtn = ref(null);
    let opener = null; // 팝업 닫을 때 포커스를 돌려줄 썸네일
    const scrollBehavior = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

    // 홈페이지 메인 시안 팝업 : 전체 이미지 한 장 (팝업 안에서 세로 스크롤)
    const activeMain = ref(null);

    const openMain = (item, e) => {
      opener = e.currentTarget;
      activeMain.value = item;
      lockPopup();
    };

    function closeMain() {
      activeMain.value = null;
      unlockPopup();
    }

    // 쇼츠 팝업 (PC/태블릿: 한 장씩 슬라이드, 모바일: CSS로 세로 나열)
    const activeShorts = ref(null); // 열려 있는 시리즈
    const activePage = ref(0); // 현재 페이지 (0부터)
    const pages = ref(null);
    let isSliding = false;
    let slideTimer = null;

    const goPage = (index) => {
      const el = pages.value;
      if (!el) return;
      const next = Math.min(Math.max(index, 0), activeShorts.value.images.length - 1);
      activePage.value = next; // 연속 입력 시에도 바로 반영 (스크롤 애니메이션 중에는 onPagesScroll이 덮어쓰지 않음)
      isSliding = true;
      clearTimeout(slideTimer);
      slideTimer = setTimeout(() => (isSliding = false), 600);
      el.scrollTo({ left: next * el.clientWidth, behavior: scrollBehavior() });
    };

    // 터치/트랙패드로 직접 넘겼을 때 현재 페이지 갱신
    const onPagesScroll = () => {
      const el = pages.value;
      if (!isSliding && el && el.clientWidth) activePage.value = Math.round(el.scrollLeft / el.clientWidth);
    };

    const openShorts = (item, e) => {
      opener = e.currentTarget;
      activeShorts.value = item;
      activePage.value = 0;
      lockPopup();
    };

    function closeShorts() {
      activeShorts.value = null;
      unlockPopup();
    }

    // 팝업 공통 : 뒤 화면 스크롤 잠금, 키보드 처리, 닫기 버튼 포커스
    const onKeydown = (e) => {
      if (e.key === "Escape") {
        if (activeMain.value) closeMain();
        else if (activeShorts.value) closeShorts();
      } else if (activeShorts.value && e.key === "ArrowLeft") goPage(activePage.value - 1);
      else if (activeShorts.value && e.key === "ArrowRight") goPage(activePage.value + 1);
    };

    function lockPopup() {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeydown);
      nextTick(() => closeBtn.value && closeBtn.value.focus());
    }

    function unlockPopup() {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeydown);
      if (opener) opener.focus();
    }

    // 이미지 바깥(배경) 클릭 시 닫기
    const onBackdrop = (e) => {
      if (e.target.tagName === "IMG" || e.target.closest("button")) return;
      if (activeMain.value) closeMain();
      else closeShorts();
    };

    // 마운트 될 때 css 태그 생성 (롤링 너비 계산은 css가 적용된 뒤에 시작)
    onMounted(() => {
      let link = document.querySelector('link[href*="publishing.css"]');
      const cssReady = new Promise((resolve) => {
        if (link && link.sheet) return resolve();
        if (!link) {
          link = document.createElement("link"); //태그 생성
          link.rel = "stylesheet";
          link.href = "./assets/css/content/publishing.css";
          document.head.appendChild(link); //head 태그에 추가
        }
        link.addEventListener("load", resolve, { once: true });
        link.addEventListener("error", resolve, { once: true });
      });
      cssReady.then(() => {
        startMain();
        startShorts();
      });
    });

    onBeforeUnmount(() => {
      stopMain();
      stopShorts();
      window.removeEventListener("keydown", onKeydown);
      document.body.style.overflow = "";
    });

    return {
      mainBox,
      mainStatic,
      mainReady,
      mainLoop,
      mainStyle,
      mainCount,
      activeMain,
      openMain,
      closeMain,
      marquee,
      isStatic,
      isReady,
      shortsLoop,
      shortsCount,
      trackStyle,
      activeShorts,
      activePage,
      pages,
      closeBtn,
      openShorts,
      closeShorts,
      goPage,
      onPagesScroll,
      onBackdrop,
    };
  },
  //html 마크업
  template: `
<section id="publishing-section" class="sc sub-content">
    <div class="sc-inner">
        <h2 class="publishing-title">Publishing</h2>

        <!-- 홈페이지 메인 퍼블리싱 : 시안 카드 가로 롤링 (hover 시 일시정지, 시안을 누르면 전체 이미지 팝업) -->
        <div class="pub-main">
            <h3 class="pub-subtitle">홈페이지 메인 퍼블리싱</h3>
            <div class="pub-marquee" ref="mainBox" :class="{ 'is-static': mainStatic, 'is-ready': mainReady, 'is-paused': activeMain }">
                <ul class="pub-track" :style="mainStyle">
                    <li class="pub-item pub-main-item" v-for="(item, index) in mainLoop" :key="item.id + '-' + index" :aria-hidden="index >= mainCount ? 'true' : null">
                        <article class="pub-card">
                            <h4 class="pub-card-title">{{ item.title }}</h4>
                            <figure class="pub-figure">
                                <component :is="item.designImage ? 'button' : 'div'" class="pub-img" :type="item.designImage ? 'button' : null" :aria-haspopup="item.designImage ? 'dialog' : null" :tabindex="item.designImage && index >= mainCount ? -1 : null" @click="item.designImage && openMain(item, $event)">
                                    <img v-if="item.designImage" :src="item.designImage" :alt="index >= mainCount ? '' : item.title + ' 시안 이미지 (크게 보기)'">
                                    <span v-else class="pub-placeholder">시안 이미지</span>
                                </component>
                                <figcaption>시안</figcaption>
                            </figure>
                            <p class="pub-desc">{{ item.description }}</p>
                            <ul class="pub-tools">
                                <li v-for="tool in item.tools" :key="tool">{{ tool }}</li>
                            </ul>
                            <a class="btn basic-btn pub-link" :class="{ 'is-disabled': !item.link }" :href="item.link || null" :target="item.link ? '_blank' : null" :rel="item.link ? 'noopener noreferrer' : null" :aria-disabled="item.link ? null : 'true'" :tabindex="index >= mainCount ? -1 : null">보러가기<span v-if="item.link" class="sr-only"> (새 창 열림)</span></a>
                        </article>
                    </li>
                </ul>
            </div>
        </div>

        <!-- 쇼츠 디자인 : 시리즈별 대표 이미지 가로 롤링 (hover 시 일시정지, 시리즈가 적으면 정지 상태로 가운데 정렬) -->
        <div class="pub-shorts">
            <h3 class="pub-subtitle">쇼츠 디자인</h3>
            <div class="pub-marquee" ref="marquee" :class="{ 'is-static': isStatic, 'is-ready': isReady, 'is-paused': activeShorts }">
                <ul class="pub-track" :style="trackStyle">
                    <li class="pub-item" v-for="(item, index) in shortsLoop" :key="item.id + '-' + index" :aria-hidden="index >= shortsCount ? 'true' : null">
                        <button type="button" class="shorts-thumb" :title="item.title" :tabindex="index >= shortsCount ? -1 : null" aria-haspopup="dialog" @click="openShorts(item, $event)">
                            <img :src="item.cover" :alt="index >= shortsCount ? '' : item.title + ' 쇼츠 디자인 (대표 이미지)'">
                        </button>
                    </li>
                </ul>
            </div>
        </div>
    </div>

    <!-- 메인 시안 팝업 : 전체 이미지 한 장 -->
    <teleport to="body">
        <div v-if="activeMain" class="shorts-modal pub-view" role="dialog" aria-modal="true" :aria-label="activeMain.title + ' 시안'" @click="onBackdrop">
            <button type="button" class="shorts-close" ref="closeBtn" @click="closeMain"><span class="sr-only">닫기</span></button>
            <div class="pub-view-scroll">
                <img :src="activeMain.designImage" :alt="activeMain.title + ' 시안 전체 이미지'">
            </div>
        </div>
    </teleport>

    <!-- 쇼츠 팝업 : 시리즈의 전체 이미지 (PC 슬라이드 / 모바일 세로 나열) -->
    <teleport to="body">
        <div v-if="activeShorts" class="shorts-modal" role="dialog" aria-modal="true" :aria-label="activeShorts.title + ' 쇼츠 디자인'" @click="onBackdrop">
            <button type="button" class="shorts-close" ref="closeBtn" @click="closeShorts"><span class="sr-only">닫기</span></button>
            <div class="shorts-viewer">
                <button type="button" class="shorts-nav shorts-prev" :disabled="activePage === 0" @click="goPage(activePage - 1)"><span class="sr-only">이전 이미지</span></button>
                <div class="shorts-pages" ref="pages" @scroll="onPagesScroll">
                    <div class="shorts-page" v-for="(src, i) in activeShorts.images" :key="src">
                        <img :src="src" :alt="activeShorts.title + ' ' + (i + 1) + ' / ' + activeShorts.images.length" :loading="i === 0 ? 'eager' : 'lazy'">
                    </div>
                </div>
                <button type="button" class="shorts-nav shorts-next" :disabled="activePage === activeShorts.images.length - 1" @click="goPage(activePage + 1)"><span class="sr-only">다음 이미지</span></button>
            </div>
            <p class="shorts-count" aria-live="polite">{{ activePage + 1 }} / {{ activeShorts.images.length }}</p>
        </div>
    </teleport>
</section>
  `,
};
