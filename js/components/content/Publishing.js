import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import publishingProjects from "../../data/publishingProjects.js";
import useMarquee from "../../utils/useMarquee.js";
import loadCss from "../../utils/loadCss.js";
import ImagePopup from "../common/ImagePopup.js";
import SliderControls from "../common/SliderControls.js";

export default {
  name: "PublishingSection", // 컴포넌트 이름
  components: { "image-popup": ImagePopup, "slider-controls": SliderControls },
  setup() {
    // 팝업이 열려 있는 동안은 롤링 정지
    const { box: mainBox, isStatic: mainStatic, isReady: mainReady, loop: mainLoop, count: mainCount, playing: mainPlaying, prev: mainPrev, next: mainNext, toggle: mainToggle, start: startMain, stop: stopMain } = useMarquee(publishingProjects, () => !!popup.value);

    // 열려 있는 팝업 { title, images } (없으면 null), 닫을 때 포커스를 돌려줄 썸네일
    const popup = ref(null);
    let opener = null;

    const openMain = (item, e) => {
      opener = e.currentTarget;
      popup.value = { title: item.title + " 시안", images: [item.designImage] };
    };

    const closePopup = () => {
      popup.value = null;
      if (opener) opener.focus();
    };

    // 마운트 될 때 css 태그 생성 (롤링 너비 계산은 css가 적용된 뒤에 시작)
    onMounted(() => {
      Promise.all([loadCss("slider.css"), loadCss("publishing.css")]).then(() => {
        startMain();
      });
    });

    onBeforeUnmount(() => {
      stopMain();
    });

    return {
      publishingProjects,
      mainBox,
      mainStatic,
      mainReady,
      mainLoop,
      mainPlaying,
      mainPrev,
      mainNext,
      mainToggle,
      mainCount,
      popup,
      openMain,
      closePopup,
    };
  },
  //html 마크업
  template: `
<section id="publishing-section" class="sc sub-content">
    <div class="sc-inner">
        <h2 class="publishing-title">Publishing</h2>

        <!-- 홈페이지 메인 퍼블리싱 : 시안 카드 가로 롤링 (hover 시 일시정지, 시안을 누르면 전체 이미지 팝업) -->
        <div class="pub-main" role="group" aria-label="홈페이지 메인 퍼블리싱">
            <slider-controls v-if="mainReady && !mainStatic" label="Publishing" controls="publishing-track" :playing="mainPlaying" @prev="mainPrev" @toggle="mainToggle" @next="mainNext"></slider-controls>
            <div class="pub-marquee" ref="mainBox" :class="{ 'is-static': mainStatic }">
                <ul class="pub-track" id="publishing-track">
                    <li class="pub-item pub-main-item" v-for="(item, index) in mainLoop" :key="item.id + '-' + index" :aria-hidden="index >= mainCount ? 'true' : null">
                        <article class="pub-card">
                            <h4 class="pub-card-title">{{ item.title }}</h4>
                            <figure class="pub-figure">
                                <component :is="item.designImage ? 'button' : 'div'" class="pub-img" :type="item.designImage ? 'button' : null" :aria-haspopup="item.designImage ? 'dialog' : null" :tabindex="item.designImage && index >= mainCount ? -1 : null" @click="item.designImage && openMain(item, $event)">
                                    <img v-if="item.designImage" :src="item.designImage"
                                         :style="item.thumbnailScale ? { scale: item.thumbnailScale, transformOrigin: 'top center' } : null"
                                         :alt="index >= mainCount ? '' : item.title + ' 시안 이미지 (크게 보기)'">
                                    <span v-else class="pub-placeholder">시안 이미지</span>
                                    <span class="pub-badge">{{ item.category }}</span>
                                </component>
                                <figcaption>시안</figcaption>
                            </figure>
                            <p class="pub-desc">{{ item.description }}</p>
                            <div class="pub-actions">
                                <a v-for="version in item.versions" :key="version.label" class="btn basic-btn pub-link" :class="{ 'is-disabled': !version.link }" :href="version.link || null" :target="version.link ? '_blank' : null" :rel="version.link ? 'noopener noreferrer' : null" :aria-disabled="version.link ? null : 'true'" :tabindex="index >= mainCount ? -1 : null">{{ version.label }} 보기<span class="sr-only">{{ version.link ? ' (새 창 열림)' : ' (준비 중)' }}</span></a>
                            </div>
                        </article>
                    </li>
                </ul>
            </div>
        </div>
    </div>

    <!-- 이미지 팝업 (여러 장이면 슬라이드, 한 장이면 크게 보기) -->
    <image-popup v-if="popup" :item="popup" @close="closePopup"></image-popup>
</section>
  `,
};
