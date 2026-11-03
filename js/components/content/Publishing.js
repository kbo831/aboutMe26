import { ref, computed, onMounted, onBeforeUnmount } from "vue";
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
    });

    return {
      publishingProjects,
      shortsLoop,
      shortsCount,
      marquee,
      isStatic,
      isReady,
      trackStyle,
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
            <ul class="pub-cards">
                <li class="pub-card" v-for="item in publishingProjects" :key="item.id">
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
                </li>
            </ul>
        </div>

        <!-- 쇼츠 디자인 : 시리즈별 대표 이미지 가로 롤링 (hover 시 일시정지, 시리즈가 적으면 정지 상태로 가운데 정렬) -->
        <div class="pub-shorts">
            <h3 class="pub-subtitle">쇼츠 디자인</h3>
            <div class="shorts-marquee" ref="marquee" :class="{ 'is-static': isStatic, 'is-ready': isReady }">
                <ul class="shorts-track" :style="trackStyle">
                    <li class="shorts-item" v-for="(item, index) in shortsLoop" :key="item.id + '-' + index" :aria-hidden="index >= shortsCount ? 'true' : null">
                        <button type="button" class="shorts-thumb" :title="item.title" :tabindex="index >= shortsCount ? -1 : null">
                            <img :src="item.cover" :alt="index >= shortsCount ? '' : item.title + ' 쇼츠 디자인 (대표 이미지)'">
                        </button>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</section>
  `,
};
