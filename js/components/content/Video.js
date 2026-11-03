import { ref, onMounted, onBeforeUnmount } from "vue";
import videoList from "../../data/videoList.js";
import useMarquee from "../../utils/useMarquee.js";
import loadCss from "../../utils/loadCss.js";
import VideoPopup from "../common/VideoPopup.js";

export default {
  name: "VideoSection", // 컴포넌트 이름
  components: { "video-popup": VideoPopup },
  setup() {
    const { box, isStatic, isReady, loop, trackStyle, count, start, stop } = useMarquee(videoList);

    // 열려 있는 팝업 (없으면 null), 닫을 때 포커스를 돌려줄 썸네일
    const popup = ref(null);
    let opener = null;

    const openPopup = (item, e) => {
      opener = e.currentTarget;
      popup.value = item;
    };

    const closePopup = () => {
      popup.value = null;
      if (opener) opener.focus();
    };

    // 마운트 될 때 css 태그 생성 (롤링 너비 계산은 css가 적용된 뒤에 시작)
    onMounted(() => {
      Promise.all([loadCss("slider.css"), loadCss("video.css")]).then(start);
    });

    onBeforeUnmount(stop);

    return { box, isStatic, isReady, loop, trackStyle, count, popup, openPopup, closePopup };
  },
  //html 마크업
  template: `
<section id="video-section" class="sc sub-content">
    <div class="sc-inner">
        <h2 class="video-title">Video</h2>

        <!-- 가로형, 세로형 영상 : 형태 뱃지가 붙은 가로 롤링 (hover 시 일시정지, 항목이 적으면 정지 상태로 가운데 정렬, 클릭하면 팝업에서 재생) -->
        <div class="video-wrap">
            <div class="pub-marquee" ref="box" :class="{ 'is-static': isStatic, 'is-ready': isReady, 'is-paused': popup }">
                <ul class="pub-track" :style="trackStyle">
                    <li class="pub-item" v-for="(item, index) in loop" :key="item.id + '-' + index" :aria-hidden="index >= count ? 'true' : null">
                        <button type="button" class="video-thumb" :class="'is-' + item.orientation" :title="item.title + ' 재생'" :tabindex="index >= count ? -1 : null" aria-haspopup="dialog" @click="openPopup(item, $event)">
                            <img v-if="item.poster" :src="item.poster" alt="">
                            <video v-else :src="item.src + '#t=0.5'" preload="metadata" muted playsinline tabindex="-1" aria-hidden="true"></video>
                            <span class="video-play" aria-hidden="true"></span>
                            <span class="video-badge" :class="'is-' + item.orientation">{{ item.category }}</span>
                            <span class="sr-only">{{ item.title }} 재생</span>
                        </button>
                        <p class="video-caption" aria-hidden="true">{{ item.title }}</p>
                    </li>
                </ul>
            </div>
        </div>
    </div>

    <!-- 영상 팝업 -->
    <video-popup v-if="popup" :item="popup" @close="closePopup"></video-popup>
</section>
  `,
};
