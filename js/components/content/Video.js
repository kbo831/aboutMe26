import { onMounted, onBeforeUnmount } from "vue";
import videoList from "../../data/videoList.js";
import useMarquee from "../../utils/useMarquee.js";
import loadCss from "../../utils/loadCss.js";

export default {
  name: "VideoSection", // 컴포넌트 이름
  setup() {
    const { box, isStatic, isReady, loop, trackStyle, count, start, stop } = useMarquee(videoList);

    // 마운트 될 때 css 태그 생성 (롤링 너비 계산은 css가 적용된 뒤에 시작)
    onMounted(() => {
      Promise.all([loadCss("slider.css"), loadCss("video.css")]).then(start);
    });

    onBeforeUnmount(stop);

    return { box, isStatic, isReady, loop, trackStyle, count };
  },
  //html 마크업
  template: `
<section id="video-section" class="sc sub-content">
    <div class="sc-inner">
        <h2 class="video-title">Video</h2>

        <!-- 시공, 청소 영상 : 카테고리 뱃지가 붙은 가로 롤링 (hover 시 일시정지, 항목이 적으면 정지 상태로 가운데 정렬, 클릭하면 영상 링크가 새 창으로 열림) -->
        <div class="video-wrap">
            <div class="pub-marquee" ref="box" :class="{ 'is-static': isStatic, 'is-ready': isReady }">
                <ul class="pub-track" :style="trackStyle">
                    <li class="pub-item" v-for="(item, index) in loop" :key="item.id + '-' + index" :aria-hidden="index >= count ? 'true' : null">
                        <a class="video-thumb" :href="item.link" target="_blank" rel="noopener noreferrer" :title="item.title + ' (새 창 열림)'" :tabindex="index >= count ? -1 : null">
                            <img v-if="item.poster" :src="item.poster" alt="">
                            <span v-else class="video-empty">썸네일 준비 중</span>
                            <span class="video-play" aria-hidden="true"></span>
                            <span class="video-badge" :class="'is-' + (item.category === '청소' ? 'clean' : 'build')">{{ item.category }}</span>
                            <span class="sr-only">{{ item.title }} (새 창 열림)</span>
                        </a>
                        <p class="video-caption" aria-hidden="true">{{ item.title }}</p>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</section>
  `,
};
