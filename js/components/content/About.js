import {onMounted} from 'vue';

export default {
  name: "AboutSection", // 컴포넌트 이름
  setup() {

    // 마운트 될 때 css 태그 생성
    onMounted(()=>{
        // html 문서 전체에서 괄호 내 태그 찾기 => CSS를 불러오는 <link> 태그 중에서, href(경로)에 about.css 포함된 태그
        if (!document.querySelector('link[href*="about.css"]')){
            const link = document.createElement('link'); //태그 생성
            link.rel = 'stylesheet';
            link.href = './assets/css/content/about.css';
            document.head.appendChild(link); //head 태그에 추가
        }
    });
    //onMount end

    return {};
  },
  //html 마크업
  template: `
<section class="sc sub-content">
    <div id="about" class="about-trigger-section">
        <article class="about-slide bg02">
            <div class="slide-inner sc-con">

                <!--왼쪽 사진영역 -->
                <div class="lst-con left">
                    <figure class="figure">
                        <div class="img-box"  id="real-photo">
                            <div class="img-inner">
                                <img src="./assets/image/about/5.png" alt="김태은 캐릭터">
                            </div>
                        </div>
                    </figure>
                 </div>
               <!--왼쪽 사진영역 끝 -->
               <!--오른쪽 소개영역 -->
               <div class="lst-con right">
                    <div class="object leaf"></div>
                    <h2>About Me</h2>
                    <h3 class="link-title">김태은<span class="small-text">여.1991.(만 34세)</span></h3>
                    <!-- 경력 -->
                    <div class="info-row career">
                        <h4 class="con-title">경력</h4>
                        <ul class="desc">
                            <li>
                                <strong class="desc-title">SNS 마케팅</strong>
                                <span>블로그 포스팅, SEO 블로그 콘텐츠 작성, 홍보 영상 제작 및 SNS 채널 운영 <span class="period">(26.08 ~ 현재)</span></span>
                            </li>
                            <li>
                                <strong class="desc-title">웹 퍼블리셔</strong>
                                <span>전략사업팀 · 사원/팀원 2년 · UI/UX개발 <span class="period">(21.05.03 ~ 23.05.12)</span></span>
                            </li>
                            <li>
                                <strong class="desc-title">중국어 전임강사</strong>
                                <span>대전 시사중국어 <span class="period">(19.04 ~ 20.01)</span></span>
                            </li>
                        </ul>
                    </div>
                    <!-- 경력 -->
                    <!-- 학력 -->
                    <div class="info-row education">
                        <h4 class="con-title">학력</h4>
                        <ul class="desc">
                            <li>
                                <strong class="desc-title">우석대학교</strong>
                                신문방송학과, 중국어학과 졸업
                            </li>
                            <li>
                                <strong class="desc-title">산동사범대학교</strong>
                                국제한어교육학과 석사졸업
                            </li>
                        </ul>
                    </div>
                    <!-- 학력 -->
                    <!-- 자격증 -->
                    <div class="info-row license">
                        <h4 class="con-title">자격증</h4>
                        <ul class="desc">
                            <li>
                                <strong class="desc-title">정보처리기사
                                </strong>
                                <span>한국산업인력공단</span>
                                <span>(24.12)</span>
                            </li>
                            <li>
                                <strong class="desc-title">SQL개발자(SQLD)</strong>
                                <span>한국데이터베이스진흥센터</span>
                                <span>(24.09)</span>
                            </li>
                            <li>
                                <strong class="desc-title">
                                    웹디자인기능사
                                </strong>
                                <span>한국산업인력공단</span>
                                <span>(21.04)</span>
                            </li>
                            <li>
                                <strong class="desc-title">
                                    GTQ(그래픽기술자격 1급)
                                </strong>
                                <span>한국생산성본부</span>
                                <span>(21.02)</span>
                            </li>
                            <li>
                                <strong class="desc-title">
                                기타
                                </strong>
                                <ul class="desc">
                                    <li>한국사능력검정시험 1급 (20.11)</li>
                                    <li>워드프로세서 (12.08)</li>
                                    <li>한자실력 2급 (12.06)</li>
                                </ul>
                            </li>
                        </ul>
                    </div>
                    <!-- 자격증 -->
                </div>
               <!--오른쪽 소개영역 끝 -->
            </div>
        </article>
    </div>
</section>
    `,
};
