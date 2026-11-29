import { onMounted, onBeforeUnmount } from "vue";
import videoList from "../../data/videoList.js";
import useMarquee from "../../utils/useMarquee.js";
import loadCss from "../../utils/loadCss.js";
import SliderControls from "../common/SliderControls.js";

export default {
  name: "VideoSection", // 컴포넌트 이름
  components: { "slider-controls": SliderControls },
  setup() {
    const { box, isStatic, isReady, loop, count, playing, prev, next, toggle, start, stop } = useMarquee(videoList);

    // 마운트 될 때 css 태그 생성 (롤링 너비 계산은 css가 적용된 뒤에 시작)
    onMounted(() => {
      Promise.all([loadCss("slider.css"), loadCss("video.css")]).then(start);
    });

    onBeforeUnmount(stop);

    return { box, isStatic, isReady, loop, count, playing, prev, next, toggle };
  },
  //html 마크업
  template: `
<div class="dv-block">
        <h3 class="dv-sub">Video</h3>

        <!-- 시공, 청소 영상 : 카테고리 뱃지가 붙은 가로 롤링 (hover 시 일시정지, 항목이 적으면 정지 상태로 가운데 정렬, 클릭하면 영상 링크가 새 창으로 열림) -->
        <div class="video-wrap">
            <slider-controls v-if="isReady && !isStatic" label="Video" controls="video-track" :playing="playing" @prev="prev" @toggle="toggle" @next="next"></slider-controls>
            <div class="pub-marquee" ref="box" :class="{ 'is-static': isStatic }">
                <ul class="pub-track" id="video-track">
                    <li class="pub-item" v-for="(item, index) in loop" :key="item.id + '-' + index" :aria-hidden="index >= count ? 'true' : null">
                        <a class="video-thumb" :href="item.link" target="_blank" rel="noopener noreferrer" :title="item.title + ' (새 창 열림)'" :tabindex="index >= count ? -1 : null">
                            <span class="video-cover">
                                <span class="video-name">{{ item.title }}</span>
                                <span class="video-play" aria-hidden="true"><span class="video-go">보러가기</span></span>
                            </span>
                            <span class="video-badge" :class="'is-' + (item.category === '청소' ? 'clean' : 'build')">{{ item.category }}</span>
                            <span class="sr-only">(새 창 열림)</span>
                        </a>
                    </li>
                </ul>
            </div>
        </div>
</div>
  `,
};
