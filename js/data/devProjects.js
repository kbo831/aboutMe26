// 개발 학습/프로젝트 카드 목록 (첫 항목은 이 포트폴리오 사이트 자체)
// detailIndex: 아래 Projects 영역(.portfolio-card)의 카드 순서. 있으면 "자세히 보기" 버튼으로 해당 카드로 이동
export default [
  {
    id: "dev-aboutme26",
    title: "포트폴리오 사이트 (aboutMe26)",
    summary: "Vue 3 CDN(ES Module) 방식으로 만든 개인 포트폴리오 웹사이트",
    stack: ["Vue 3 (CDN)", "GSAP ScrollTrigger", "Intersection Observer"],
    image: "", // TODO: 대표 이미지 경로 (비워두면 자리표시자가 표시됨)
    links: [{ label: "원격저장소", href: "https://github.com/kbo831/aboutMe26" }],
  },
  {
    id: "dev-facelogin",
    title: "얼굴로그인",
    summary: "얼굴 인식(MediaPipe) 기반 다중 인증(MFA)을 활용한 보안 로그인 시스템",
    stack: ["Java(Spring Boot)", "Spring Security", "Python", "PostgreSQL", "pgvector", "Hugging Face", "Docker"],
    image: "assets/image/portfolio/faceLogin/faceLogin.jpg",
    links: [{ label: "원격저장소", href: "https://github.com/TaengAndJong/faceLogin.git" }],
    detailIndex: 0,
  },
  {
    id: "dev-thebook",
    title: "도서판매(the book)",
    summary: "React(Vite)와 Spring Boot 기반의 역할별 권한 분리 도서 판매 서비스",
    stack: ["Java(Spring Boot)", "Spring Security", "React", "JavaScript", "Oracle", "PostgreSQL", "MyBatis", "Swiper", "GSAP"],
    image: "assets/image/portfolio/theBook/theBook.jpg",
    links: [{ label: "원격저장소", href: "https://github.com/TaengAndJong/team01.git" }],
    detailIndex: 1,
  },
  {
    id: "dev-ddit",
    title: "AI기술을 활용한 소프트웨어 엔지니어링 (대덕인재개발원)",
    summary: "호텔예약(Java CLI) → 학사관리(Servlet/JSP) → PMS 및 AI 맛집 추천 시스템(Spring)",
    stack: ["Spring Framework", "Spring Security", "Java Servlet", "JSP", "jQuery", "Oracle", "MyBatis", "Python"],
    image: "assets/image/portfolio/ddit/PMS.jpg",
    links: [{ label: "원격저장소", href: "https://github.com/TaengAndJong/DDit.git" }],
    detailIndex: 2,
  },
];
