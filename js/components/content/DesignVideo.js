import DesignGallery from "./Design.js";
import VideoGallery from "./Video.js";

// 디자인 + 영상 섹션 : 한 섹션 안에 슬라이더 두 줄 (Design 줄, Video 줄)
export default {
  name: "DesignVideoSection", // 컴포넌트 이름
  components: { "design-gallery": DesignGallery, "video-gallery": VideoGallery },
  //html 마크업
  template: `
<section id="design-video-section" class="sc sub-content">
    <div class="sc-inner">
        <h2 class="design-title">Design &amp; Video</h2>
        <design-gallery></design-gallery>
        <video-gallery></video-gallery>
    </div>
</section>
  `,
};
