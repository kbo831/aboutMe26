import {ref, onMounted, onBeforeUnmount} from 'vue';

// 페이지 안의 섹션으로 이동하는 메뉴 (화면의 섹션 순서와 같게 작성)
const sectionMenus = [
    { id: 'design-video-section', label: '디자인·영상' },
    { id: 'publishing-section', label: '퍼블리싱' },
    { id: 'development-section', label: '개발' },
    { id: 'timeline-section', label: '경험' },
];

export default {
    name : 'HeaderSection', // 컴포넌트 이름
    emits : ['open-contact'],
    setup(){ // js 코드 

        // 1024px 이하 토글 메뉴 열림 상태
        const isOpen = ref(false);

        const toggleMenu = () => { isOpen.value = !isOpen.value; };
        const closeMenu = () => { isOpen.value = false; };

        // 아이콘 메뉴의 말풍선 : Esc 를 누르면 닫고, 다시 마우스를 올리거나 포커스하면 표시
        const isTipClosed = ref(false);
        const showTip = () => { isTipClosed.value = false; };

        const onKeydown = (e) => {
            if (e.key !== 'Escape') return;
            closeMenu();
            isTipClosed.value = true;
        };
        const onResize = () => { if (window.innerWidth > 1024) closeMenu(); }; // PC 크기로 돌아가면 닫기

        // 스크롤을 시작하면 헤더를 화면 위에 고정 (첫 화면을 지나도 메뉴를 사용할 수 있게)
        const isFixed = ref(false);

        // 지금 보고 있는 섹션 (첫 화면처럼 해당하는 메뉴가 없으면 빈 문자열)
        const activeId = ref('');
        const updateActive = () => {
            // 화면 위쪽 40% 지점을 지난 마지막 섹션을 현재 섹션으로 판단
            const line = window.innerHeight * 0.4;
            let current = '';
            sectionMenus.forEach(({ id }) => {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= line) current = id;
            });
            // 화면이 커서 마지막 섹션이 기준선까지 못 올라오는 경우 : 페이지 끝이면 마지막 메뉴
            const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
            activeId.value = atBottom ? sectionMenus[sectionMenus.length - 1].id : current;
        };

        const onScroll = () => {
            isFixed.value = window.scrollY > 0;
            updateActive();
        };

        onMounted(() => {
            window.addEventListener('keydown', onKeydown);
            window.addEventListener('resize', onResize);
            window.addEventListener('resize', updateActive);
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll(); // 새로고침으로 중간 위치에서 시작하는 경우
        });

        onBeforeUnmount(() => {
            window.removeEventListener('keydown', onKeydown);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('resize', updateActive);
            window.removeEventListener('scroll', onScroll);
        });

        return { isOpen, isFixed, sectionMenus, activeId, isTipClosed, showTip, toggleMenu, closeMenu };
    },
    //html 마크업
    template: `
       <header class="main-header">
        <!-- Header-inner-->
        <div  id="header"  class="header-inner" :class="{ 'is-fixed': isFixed }">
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
                    <!-- 섹션 메뉴 : PC에서는 헤더 가운데 -->
                    <ul class="nav-ul nav-section">
                        <li class="nav-li" v-for="menu in sectionMenus" :key="menu.id">
                            <a class="nav-link" :class="{ 'is-active': activeId === menu.id }" :href="'#' + menu.id" :aria-current="activeId === menu.id ? 'location' : null"><span :data-text="menu.label">{{ menu.label }}</span></a>
                        </li>
                    </ul>
                    <!-- 바로가기 메뉴 : PC에서는 헤더 오른쪽 -->
                    <ul class="nav-ul nav-extra">
                        <!-- 아이콘 메뉴 : 글자는 sr-only 로 숨기고, 마우스 오버/키보드 포커스 때 말풍선으로 표시 (Esc 로 닫기) -->
                        <li class="nav-li contact">
                            <a class="nav-link nav-icon-link" :class="{ 'is-tip-closed': isTipClosed }" href="https://pricey-pot-e94.notion.site/42731ef0839481139bcfd99f384ff479?v=42731ef083948197a5cb000c9f58aa03&source=copy_link" target="_blank" rel="noopener noreferrer" @mouseenter="showTip" @focus="showTip">
                                <span class="nav-icon is-notion" aria-hidden="true"></span>
                                <span class="sr-only nav-tip">노션</span>
                                <span class="sr-only">(새 창 열림)</span>
                            </a>
                        </li>
                        <li class="nav-li contact">
                            <button type="button" @click="$emit('open-contact')" class="nav-link nav-icon-link" :class="{ 'is-tip-closed': isTipClosed }" aria-haspopup="dialog" @mouseenter="showTip" @focus="showTip">
                                <span class="nav-icon is-phone" aria-hidden="true"></span>
                                <span class="sr-only nav-tip">연락</span>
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
