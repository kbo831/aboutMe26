import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import publishingProjects from "../../data/publishingProjects.js";
import useMarquee from "../../utils/useMarquee.js";
import loadCss from "../../utils/loadCss.js";
import ImagePopup from "../common/ImagePopup.js";
import ToolsPopup from "../common/ToolsPopup.js";
import SliderControls from "../common/SliderControls.js";

export default {
  name: "PublishingSection", // 컴포넌트 이름
  components: { "image-popup": ImagePopup, "tools-popup": ToolsPopup, "slider-controls": SliderControls },
  setup() {
    // 팝업이 열려 있는 동안은 롤링 정지
    const { box: mainBox, isStatic: mainStatic, isReady: mainReady, loop: mainLoop, count: mainCount, playing: mainPlaying, prev: mainPrev, next: mainNext, toggle: mainToggle, start: startMain, stop: stopMain } = useMarquee(publishingProjects, () => !!(popup.value || toolsPopup.value));

    // 열려 있는 팝업 { title, images } (없으면 null), 닫을 때 포커스를 돌려줄 썸네일
    const popup = ref(null);
    let opener = null;

    const openMain = (item, e) => {
      opener = e.currentTarget;
      popup.value = { title: item.title + " 시안", images: [item.designImage] };
    };

    // 기술스택 팝업 { title, tools } (모바일 767px 이하에서 기술스택 버튼을 눌렀을 때)
    const toolsPopup = ref(null);

    const openTools = (item, e) => {
      opener = e.currentTarget;
      toolsPopup.value = { title: item.title, tools: item.tools };
    };

    const closeTools = () => {
      toolsPopup.value = null;
      if (opener) opener.focus();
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
      toolsPopup,
      openTools,
      closeTools,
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
                                    <img v-if="item.designImage" :src="item.designImage" :alt="index >= mainCount ? '' : item.title + ' 시안 이미지 (크게 보기)'">
                                    <span v-else class="pub-placeholder">시안 이미지</span>
                                    <span class="pub-badge">{{ item.category }}</span>
                                </component>
                                <figcaption>시안</figcaption>
                            </figure>
                            <p class="pub-desc">{{ item.description }}</p>
                            <ul class="pub-tools">
                                <li v-for="tool in item.tools" :key="tool">{{ tool }}</li>
                            </ul>
                            <div class="pub-actions">
                                <button type="button" class="btn basic-btn pub-tools-btn" aria-haspopup="dialog" :tabindex="index >= mainCount ? -1 : null" @click="openTools(item, $event)">기술스택</button>
                                <a class="btn basic-btn pub-link" :class="{ 'is-disabled': !item.link }" :href="item.link || null" :target="item.link ? '_blank' : null" :rel="item.link ? 'noopener noreferrer' : null" :aria-disabled="item.link ? null : 'true'" :tabindex="index >= mainCount ? -1 : null">보러가기<span v-if="item.link" class="sr-only"> (새 창 열림)</span></a>
                            </div>
                        </article>
                    </li>
                </ul>
            </div>
        </div>
    </div>

    <!-- 이미지 팝업 (여러 장이면 슬라이드, 한 장이면 크게 보기) -->
    <image-popup v-if="popup" :item="popup" @close="closePopup"></image-popup>
    <tools-popup v-if="toolsPopup" :item="toolsPopup" @close="closeTools"></tools-popup>
</section>
  `,
};
