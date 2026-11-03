// 홈페이지 메인 퍼블리싱 목록 (시안 이미지 카드 가로 롤링 슬라이더에 사용)
// category: 시안 이미지 왼쪽 위에 표시되는 뱃지 문구
// 시안 이미지는 assets/image/publishing/mains/<폴더>/ 아래에 둠 (카드의 시안을 누르면 전체 이미지가 팝업으로 열림)
// TODO: description, tools를 실제 내용으로 교체
// TODO: 완성된 페이지를 만들면 link에 주소 입력 (예: "./works/cellBook/index.html") → 카드 하단 "보러가기"가 새 창 링크로 활성화됨 (비어 있으면 비활성)
const BASE = "assets/image/publishing/mains";

export default [
  {
    id: "publishing-cellBook",
    title: "도서판매",
    category: "웹", // 슬라이드 이미지에 붙는 종류 뱃지
    description: "TODO: 작업 설명을 입력하세요.",
    tools: ["HTML5", "CSS3", "JavaScript"], // TODO: 실제 사용 기술
    designImage: encodeURI(`${BASE}/cellBook/도서판매시안_전체디자인.jpg`),
    link: "", // TODO: 결과물 링크 (없으면 빈 문자열)
  },
  {
    id: "publishing-oaTech",
    title: "오아테크",
    category: "웹", // 슬라이드 이미지에 붙는 종류 뱃지
    description: "TODO: 작업 설명을 입력하세요.",
    tools: ["HTML5", "SCSS", "GSAP"], // TODO: 실제 사용 기술
    designImage: encodeURI(`${BASE}/oaTech/오아테크시안_전체디자인시안.jpg`),
    link: "", // TODO: 결과물 링크 (없으면 빈 문자열)
  },
];
