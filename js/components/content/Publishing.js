import { ref, computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import publishingProjects from "../../data/publishingProjects.js";
import shortsList from "../../data/shortsList.js";

const ROLLING_SPEED = 60; // 롤링 속도 (px/초) : 시리즈 개수와 관계없이 같은 속도로 보이게 함

export default {
  name: "PublishingSection", // 컴포넌트 이름
  setup() {
    const shortsCount = shortsList.length; // 복제본 구분용 (index >= shortsCount 이면 복제본)
    const marquee = ref(null);
    const copies = ref(1); // 목록 반복 횟수
    const isStatic = ref(false); // 시리즈가 화면에 다 들어가면 롤링 없이 가운데 정렬
    const shift = ref(0); // 한 세트 너비(px) : 이 거리만큼 이동하면 처음 위치와 이어짐
    const isReady = ref(false);

    // 화면 너비 안을 채울 만큼 목록을 반복
    const shortsLoop = computed(() => Array.from({ length: copies.value }, () => shortsList).flat());
    const trackStyle = computed(() => ({
      "--shorts-shift": shift.value + "px",
      "--shorts-duration": Math.max(shift.value / ROLLING_SPEED, 1) + "s",
    }));

    // 시리즈 개수/화면 너비에 맞춰 반복 횟수와 이동 거리 계산
    let observer = null;
    const measure = () => {
      const box = marquee.value;
      if (!box) return;
      const items = box.querySelectorAll(".shorts-item");
      if (items.length < shortsCount) return;
      const first = items[0];
      const last = items[shortsCount - 1];
      const gap = parseFloat(getComputedStyle(first).marginRight) || 0;
      const fitWidth = last.offsetLeft + last.offsetWidth - first.offsetLeft; // 한 세트 너비(마지막 간격 제외)
      isStatic.value = fitWidth <= box.clientWidth;
      shift.value = fitWidth + gap;
      copies.value = isStatic.value ? 1 : Math.ceil(box.clientWidth / shift.value) + 1;
      isReady.value = true;
    };

    // 홈페이지 메인 퍼블리싱 슬라이드 (카드 한 장씩 scroll-snap, 버튼/점/방향키/스와이프)
    const pubSlides = ref(null);
    const pubPage = ref(0);
    let pubSliding = false;
    let pubTimer = null;

    const goPub = (index) => {
      const box = pubSlides.value;
      if (!box) return;
      const next = Math.min(Math.max(index, 0), publishingProjects.length - 1);
      pubPage.value = next; // 연속 입력 시에도 바로 반영 (스크롤 애니메이션 중에는 onPubScroll이 덮어쓰지 않음)
      pubSliding = true;
      clearTimeout(pubTimer);
      pubTimer = setTimeout(() => (pubSliding = false), 600);
      box.scrollTo({ left: box.children[next].offsetLeft - box.children[0].offsetLeft, behavior: scrollBehavior() });
    };

    // 터치/트랙패드로 직접 넘겼을 때 현재 페이지 갱신
    const onPubScroll = () => {
      const box = pubSlides.value;
      if (pubSliding || !box || box.children.length < 2) return;
      const step = box.children[1].offsetLeft - box.children[0].offsetLeft;
      pubPage.value = Math.round(box.scrollLeft / step);
    };

    // 쇼츠 팝업 (PC/태블릿: 한 장씩 슬라이드, 모바일: CSS로 세로 나열)
    const activeShorts = ref(null); // 열려 있는 시리즈
    const activePage = ref(0); // 현재 페이지 (0부터)
    const pages = ref(null);
    const closeBtn = ref(null);
    let opener = null; // 팝업 닫을 때 포커스를 돌려줄 썸네일
    let isSliding = false;
    let slideTimer = null;

    const scrollBehavior = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

    const goPage = (index) => {
      const box = pages.value;
      if (!box) return;
      const next = Math.min(Math.max(index, 0), activeShorts.value.images.length - 1);
      activePage.value = next; // 연속 입력 시에도 바로 반영 (스크롤 애니메이션 중에는 onPagesScroll이 덮어쓰지 않음)
      isSliding = true;
      clearTimeout(slideTimer);
      slideTimer = setTimeout(() => (isSliding = false), 600);
      box.scrollTo({ left: next * box.clientWidth, behavior: scrollBehavior() });
    };

    // 터치/트랙패드로 직접 넘겼을 때 현재 페이지 갱신
    const onPagesScroll = () => {
      const box = pages.value;
      if (!isSliding && box && box.clientWidth) activePage.value = Math.round(box.scrollLeft / box.clientWidth);
    };

    const onKeydown = (e) => {
      if (e.key === "Escape") closeShorts();
      else if (e.key === "ArrowLeft") goPage(activePage.value - 1);
      else if (e.key === "ArrowRight") goPage(activePage.value + 1);
    };

    const openShorts = (item, e) => {
      opener = e.currentTarget;
      activeShorts.value = item;
      activePage.value = 0;
      document.body.style.overflow = "hidden"; // 뒤 화면 스크롤 잠금
      window.addEventListener("keydown", onKeydown);
      nextTick(() => closeBtn.value && closeBtn.value.focus());
    };

    function closeShorts() {
      activeShorts.value = null;
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeydown);
      if (opener) opener.focus();
    }

    // 이미지 바깥(배경) 클릭 시 닫기
    const onBackdrop = (e) => {
      if (e.target.tagName !== "IMG" && !e.target.closest("button")) closeShorts();
    };

    // 마운트 될 때 css 태그 생성
    onMounted(() => {
      if (!document.querySelector('link[href*="publishing.css"]')) {
        const link = document.createElement("link"); //태그 생성
        link.rel = "stylesheet";
        link.href = "./assets/css/content/publishing.css";
        document.head.appendChild(link); //head 태그에 추가
      }
      measure();
      observer = new ResizeObserver(measure);
      observer.observe(marquee.value);
    });

    onBeforeUnmount(() => {
      if (observer) observer.disconnect();
      window.removeEventListener("keydown", onKeydown);
      document.body.style.overflow = "";
    });

    return {
      publishingProjects,
      pubSlides,
      pubPage,
      goPub,
      onPubScroll,
      shortsLoop,
      shortsCount,
      marquee,
      isStatic,
      isReady,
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

        <!-- 홈페이지 메인 퍼블리싱 : 시안 / 완성 결과물 카드 -->
        <div class="pub-main">
            <h3 class="pub-subtitle">홈페이지 메인 퍼블리싱</h3>
            <div class="pub-slider" role="group" aria-roledescription="carousel" aria-label="홈페이지 메인 퍼블리싱">
                <div class="pub-slides" ref="pubSlides" tabindex="0" @scroll="onPubScroll" @keydown.left.prevent="goPub(pubPage - 1)" @keydown.right.prevent="goPub(pubPage + 1)">
                <article class="pub-card pub-slide" v-for="(item, index) in publishingProjects" :key="item.id" role="group" aria-roledescription="slide" :aria-label="(index + 1) + ' / ' + publishingProjects.length">
                    <h4 class="pub-card-title">{{ item.title }}</h4>
                    <div class="pub-compare">
                        <figure class="pub-figure">
                            <div class="pub-img">
                                <img v-if="item.designImage" :src="item.designImage" :alt="item.title + ' 시안 이미지'">
                                <span v-else class="pub-placeholder">시안 이미지</span>
                            </div>
                            <figcaption>시안</figcaption>
                        </figure>
                        <figure class="pub-figure">
                            <div class="pub-img">
                                <img v-if="item.resultImage" :src="item.resultImage" :alt="item.title + ' 완성 결과물 이미지'">
                                <span v-else class="pub-placeholder">완성 결과물 이미지</span>
                            </div>
                            <figcaption>완성 결과물</figcaption>
                        </figure>
                    </div>
                    <p class="pub-desc">{{ item.description }}</p>
                    <ul class="pub-tools">
                        <li v-for="tool in item.tools" :key="tool">{{ tool }}</li>
                    </ul>
                    <a v-if="item.link" class="btn basic-btn" :href="item.link" target="_blank" rel="noopener noreferrer">결과물 보기</a>
                </article>
                </div>
                <div class="pub-ctrl" v-if="publishingProjects.length > 1">
                    <button type="button" class="pub-nav pub-nav-prev" :disabled="pubPage === 0" @click="goPub(pubPage - 1)"><span class="sr-only">이전 작업</span></button>
                    <div class="pub-dots">
                        <button type="button" class="pub-dot" v-for="(item, index) in publishingProjects" :key="item.id" :class="{ 'is-active': index === pubPage }" :aria-current="index === pubPage ? 'true' : null" @click="goPub(index)"><span class="sr-only">{{ index + 1 }}번째 작업 보기</span></button>
                    </div>
                    <button type="button" class="pub-nav pub-nav-next" :disabled="pubPage === publishingProjects.length - 1" @click="goPub(pubPage + 1)"><span class="sr-only">다음 작업</span></button>
                </div>
            </div>
        </div>

        <!-- 쇼츠 디자인 : 시리즈별 대표 이미지 가로 롤링 (hover 시 일시정지, 시리즈가 적으면 정지 상태로 가운데 정렬) -->
        <div class="pub-shorts">
            <h3 class="pub-subtitle">쇼츠 디자인</h3>
            <div class="shorts-marquee" ref="marquee" :class="{ 'is-static': isStatic, 'is-ready': isReady, 'is-paused': activeShorts }">
                <ul class="shorts-track" :style="trackStyle">
                    <li class="shorts-item" v-for="(item, index) in shortsLoop" :key="item.id + '-' + index" :aria-hidden="index >= shortsCount ? 'true' : null">
                        <button type="button" class="shorts-thumb" :title="item.title" :tabindex="index >= shortsCount ? -1 : null" aria-haspopup="dialog" @click="openShorts(item, $event)">
                            <img :src="item.cover" :alt="index >= shortsCount ? '' : item.title + ' 쇼츠 디자인 (대표 이미지)'">
                        </button>
                    </li>
                </ul>
            </div>
        </div>
    </div>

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
