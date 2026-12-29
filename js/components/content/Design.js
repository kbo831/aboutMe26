import { ref, onMounted, onBeforeUnmount } from "vue";
import designList from "../../data/designList.js";
import useMarquee from "../../utils/useMarquee.js";
import loadCss from "../../utils/loadCss.js";
import ImagePopup from "../common/ImagePopup.js";
import SliderControls from "../common/SliderControls.js";

export default {
  name: "DesignSection", // 컴포넌트 이름
  components: { "image-popup": ImagePopup, "slider-controls": SliderControls },
  setup() {
    // 팝업이 열려 있는 동안은 롤링 정지
    const { box, isStatic, isReady, loop, count, playing, prev, next, toggle, start, stop } = useMarquee(designList, () => !!popup.value);

    // 열려 있는 팝업 { title, images } (없으면 null), 닫을 때 포커스를 돌려줄 썸네일
    const popup = ref(null);
    let opener = null;

    const openPopup = (item, e) => {
      opener = e.currentTarget;
      popup.value = { title: item.category + " " + item.title, images: item.images, labels: item.labels };
    };

    const closePopup = () => {
      popup.value = null;
      if (opener) opener.focus();
    };

    // 마운트 될 때 css 태그 생성 (롤링 너비 계산은 css가 적용된 뒤에 시작)
    onMounted(() => {
      Promise.all([loadCss("slider.css"), loadCss("design.css")]).then(start);
    });

    onBeforeUnmount(stop);

    return { box, isStatic, isReady, loop, count, playing, prev, next, toggle, popup, openPopup, closePopup };
  },
  //html 마크업
  template: `
<div class="dv-block">
        <h3 class="dv-sub">Design</h3>

        <!-- 카드뉴스와 홍보물 가로 롤링 (hover 시 일시정지, 항목이 적으면 정지 상태로 가운데 정렬) -->
        <div class="design-wrap">
            <slider-controls v-if="isReady && !isStatic" label="Design" controls="design-track" :playing="playing" @prev="prev" @toggle="toggle" @next="next"></slider-controls>
            <div class="pub-marquee" ref="box" :class="{ 'is-static': isStatic }">
                <ul class="pub-track" id="design-track">
                    <li class="pub-item" v-for="(item, index) in loop" :key="item.id + '-' + index" :aria-hidden="index >= count ? 'true' : null">
                        <button type="button" class="design-thumb" :title="item.category + ' ' + item.title" :tabindex="index >= count ? -1 : null" aria-haspopup="dialog" @click="openPopup(item, $event)">
                            <img :src="item.thumb" :alt="index >= count ? '' : item.category + ' ' + item.title">
                            <span class="design-zoom" aria-hidden="true">크게 보기</span>
                            <span class="design-badge" :class="'is-' + item.type">{{ item.category }}</span>
                        </button>
                    </li>
                </ul>
            </div>
        </div>

    <!-- 이미지 팝업 (여러 장이면 슬라이드, 한 장이면 크게 보기) -->
    <image-popup v-if="popup" :item="popup" @close="closePopup"></image-popup>
</div>
  `,
};
