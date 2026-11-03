import {ref, onMounted, onBeforeUnmount} from 'vue';

export default {
    name : 'HeaderSection', // 컴포넌트 이름
    emits : ['open-contact'],
    setup(){ // js 코드 

        // 1024px 이하 토글 메뉴 열림 상태
        const isOpen = ref(false);

        const toggleMenu = () => { isOpen.value = !isOpen.value; };
        const closeMenu = () => { isOpen.value = false; };

        const onKeydown = (e) => { if (e.key === 'Escape') closeMenu(); };
        const onResize = () => { if (window.innerWidth > 1024) closeMenu(); }; // PC 크기로 돌아가면 닫기

        onMounted(() => {
            window.addEventListener('keydown', onKeydown);
            window.addEventListener('resize', onResize);
        });

        onBeforeUnmount(() => {
            window.removeEventListener('keydown', onKeydown);
            window.removeEventListener('resize', onResize);
        });

        return { isOpen, toggleMenu, closeMenu };
    },
    //html 마크업
    template: `
       <header class="main-header">
        <!-- Header-inner-->
        <div  id="header"  class="header-inner">
            <h1 class="logo">
                <a href="/aboutMe26" class="link">
                    <span class="sr-only">taeng's 로고</span>
                </a>
            </h1>
            <!-- 1024px 이하에서만 보이는 메뉴 토글 버튼 -->
            <button type="button" class="gnb-toggle" :class="{ 'is-open': isOpen }" aria-controls="gnb" :aria-expanded="isOpen ? 'true' : 'false'" @click="toggleMenu">
                <span class="sr-only">{{ isOpen ? '메뉴 닫기' : '메뉴 열기' }}</span>
                <span class="gnb-bar" aria-hidden="true"></span>
            </button>
            <!-- Header gnb -->
            <div class="gnb" id="gnb" :class="{ 'is-open': isOpen }" @click="closeMenu">
                <!-- Header nav -->
                <nav class="gnb-nav" aria-label="주요 메뉴">
                    <ul class="nav-ul">
                        <li class="nav-li">
                            <a class="nav-link" href="#design-video-section"><span>디자인·영상</span></a>
                        </li>
                        <li class="nav-li">
                            <a class="nav-link" href="#publishing-section"><span>퍼블리싱</span></a>
                        </li>
                        <li class="nav-li">
                            <a class="nav-link" href="#development-section"><span>개발</span></a>
                        </li>
                    <li class="nav-li contact">
                            <a  class="nav-link" href="https://app.notion.com/p/36f31ef0839480cb9cdfe98d976f5f5f?source=copy_link" target="_blank" rel="noopener noreferrer" title="노션 새창열림"> <span>노션</span></a>
                        </li>
                        <li class="nav-li contact">
                            <button type="button" @click="$emit('open-contact')" class="nav-link">
                                <span>연락</span>
                            </button>
                        </li>
                    </ul>
                </nav>
                <!-- Header nav end -->
            </div>
            <!-- Header gnb end-->
        </div>
        <!-- Header-inner end-->
    </header>
    `
    
};
