import { ref, computed, onMounted } from "vue";
import publishingProjects from "../../data/publishingProjects.js";
import shortsList from "../../data/shortsList.js";

export default {
  name: "PublishingSection", // 컴포넌트 이름
  setup() {
    // 무한 롤링용: 목록을 2배로 복제 (CSS에서 translateX(-50%)만큼 이동하면 처음 위치와 이어짐)
    const shortsLoop = computed(() => [...shortsList, ...shortsList]);
    const shortsCount = shortsList.length; // 복제본 구분용 (index >= shortsCount 이면 복제본)

    // 마운트 될 때 css 태그 생성
    onMounted(() => {
      if (!document.querySelector('link[href*="publishing.css"]')) {
        const link = document.createElement("link"); //태그 생성
        link.rel = "stylesheet";
        link.href = "./assets/css/content/publishing.css";
        document.head.appendChild(link); //head 태그에 추가
      }
    });

    return {
      publishingProjects,
      shortsLoop,
      shortsCount,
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

        <!-- 쇼츠 디자인 : 썸네일 가로 무한 롤링 (hover 시 일시정지) -->
        <div class="pub-shorts">
            <h3 class="pub-subtitle">쇼츠 디자인</h3>
            <div class="shorts-marquee">
                <ul class="shorts-track">
                    <li class="shorts-item" v-for="(item, index) in shortsLoop" :key="item.id + '-' + index" :aria-hidden="index >= shortsCount ? 'true' : null">
                        <component :is="item.link ? 'a' : 'div'" class="shorts-thumb" :href="item.link || null" :target="item.link ? '_blank' : null" :rel="item.link ? 'noopener noreferrer' : null" :tabindex="item.link && index >= shortsCount ? -1 : null">
                            <img v-if="item.thumbnail" :src="item.thumbnail" :alt="index >= shortsCount ? '' : item.title">
                            <span v-else class="pub-placeholder">{{ item.title }}</span>
                        </component>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</section>
  `,
};
