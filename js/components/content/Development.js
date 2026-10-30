import { ref, onMounted } from "vue";
import devProjects from "../../data/devProjects.js";

export default {
  name: "DevelopmentSection", // 컴포넌트 이름
  setup() {
    // 마운트 될 때 css 태그 생성
    onMounted(() => {
      if (!document.querySelector('link[href*="development.css"]')) {
        const link = document.createElement("link"); //태그 생성
        link.rel = "stylesheet";
        link.href = "./assets/css/content/development.css";
        document.head.appendChild(link); //head 태그에 추가
      }
    });

    return {
      devProjects,
    };
  },
  //html 마크업
  template: `
<section id="development-section" class="sc sub-content">
    <div class="sc-inner">
        <h2 class="development-title">Development</h2>

        <ul class="dev-cards">
            <li class="dev-card" v-for="item in devProjects" :key="item.id">
                <div class="dev-img">
                    <img v-if="item.image" :src="item.image" :alt="item.title + ' 이미지'">
                    <span v-else class="dev-placeholder">이미지</span>
                </div>
                <div class="dev-info">
                    <h3 class="dev-card-title">{{ item.title }}</h3>
                    <p class="dev-summary">{{ item.summary }}</p>
                    <ul class="dev-stack">
                        <li v-for="tech in item.stack" :key="tech">{{ tech }}</li>
                    </ul>
                    <div v-if="item.links.length" class="dev-links">
                        <a v-for="link in item.links" :key="link.href" class="btn basic-btn" :href="link.href" target="_blank" rel="noopener noreferrer">{{ link.label }}</a>
                    </div>
                </div>
            </li>
        </ul>
    </div>
</section>
  `,
};
