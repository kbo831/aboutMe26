// 홈페이지 메인 퍼블리싱 목록 (시안 이미지 카드 가로 롤링 슬라이더에 사용)
// category: 시안 이미지 왼쪽 위에 표시되는 뱃지 문구
// 시안 이미지는 assets/image/publishing/mains/<폴더>/ 아래에 둠 (카드의 시안을 누르면 전체 이미지가 팝업으로 열림)
// versions: 카드 하단 버튼. label 하나마다 "<label> 보기" 버튼이 생김 (HTML 은 기본, 프레임워크 버전은 필요할 때 추가)
// TODO: 완성된 페이지를 만들면 link에 주소 입력 (예: "./publishing/bookStore/index.html") → 해당 버튼이 새 창 링크로 활성화됨 (비어 있으면 비활성)
const BASE = "assets/image/publishing/mains";

export default [
  {
    id: "publishing-theBook",
    title: "도서판매",
    category: "웹", // 슬라이드 이미지에 붙는 종류 뱃지
    description: "개인 디자인 시안",
    designImage: encodeURI(`${BASE}/theBook/도서판매시안_전체디자인.jpg`),
    versions: [
      { label: "HTML", link: "" }, // TODO: 결과물 링크 (없으면 빈 문자열)
      { label: "React", link: "" }, // TODO: 결과물 링크
    ],
  },
  {
    id: "publishing-oaTech",
    title: "오아테크",
    category: "웹", // 슬라이드 이미지에 붙는 종류 뱃지
    description: "오아테크 리뉴얼(메인)",
    designImage: `${BASE}/oaTech/OATECH_1920_1080_PC.jpg`,
    thumbnailScale: 1.12, // 썸네일에는 상단 로딩 화면만 표시
    versions: [
      { label: "HTML", link: "./publishing/oaRenewal/index.html" },
      { label: "Vue", link: "" }, // TODO: 결과물 링크
    ],
  },
];
