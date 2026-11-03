import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import publishingProjects from "../../data/publishingProjects.js";
import shortsList from "../../data/shortsList.js";
import useMarquee from "../../utils/useMarquee.js";
import loadCss from "../../utils/loadCss.js";
import ImagePopup from "../common/ImagePopup.js";

export default {
  name: "PublishingSection", // 컴포넌트 이름
  components: { "image-popup": ImagePopup },
  setup() {
    const { box: mainBox, isStatic: mainStatic, isReady: mainReady, loop: mainLoop, trackStyle: mainStyle, count: mainCount, start: startMain, stop: stopMain } = useMarquee(publishingProjects);
    const { box: marquee, isStatic, isReady, loop: shortsLoop, trackStyle, count: shortsCount, start: startShorts, stop: stopShorts } = useMarquee(shortsList);

    // 열려 있는 팝업 { title, images } (없으면 null), 닫을 때 포커스를 돌려줄 썸네일
    const popup = ref(null);
    let opener = null;

    const openMain = (item, e) => {
      opener = e.currentTarget;
      popup.value = { title: item.title + " 시안", images: [item.designImage] };
    };

    const openShorts = (item, e) => {
      opener = e.currentTarget;
      popup.value = { title: item.title + " 쇼츠 디자인", images: item.images };
    };

    const closePopup = () => {
      popup.value = null;
      if (opener) opener.focus();
    };

    // 마운트 될 때 css 태그 생성 (롤링 너비 계산은 css가 적용된 뒤에 시작)
    onMounted(() => {
      Promise.all([loadCss("slider.css"), loadCss("publishing.css")]).then(() => {
        startMain();
        startShorts();
      });
    });

    onBeforeUnmount(() => {
      stopMain();
      stopShorts();
    });

    return {
      publishingProjects,
      mainBox,
      mainStatic,
      mainReady,
      mainLoop,
      mainStyle,
      mainCount,
      marquee,
      isStatic,
      isReady,
      shortsLoop,
      shortsCount,
      trackStyle,
      popup,
      openMain,
      openShorts,
      closePopup,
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
            <div class="pub-marquee" ref="mainBox" :class="{ 'is-static': mainStatic, 'is-ready': mainReady, 'is-paused': popup }">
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
            <div class="pub-marquee" ref="marquee" :class="{ 'is-static': isStatic, 'is-ready': isReady, 'is-paused': popup }">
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

    <!-- 이미지 팝업 (여러 장이면 슬라이드, 한 장이면 크게 보기) -->
    <image-popup v-if="popup" :item="popup" @close="closePopup"></image-popup>
</section>
  `,
};
