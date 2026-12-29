// 디자인 섹션 목록 (카드뉴스와 홍보물을 하나의 가로 롤링 슬라이더에 표시, 클릭 시 팝업)
// 슬라이드에 나오는 순서 그대로 배열에 작성 (같은 종류가 붙지 않게 섞어 둠)
// 여러 장은 팝업 슬라이드로 표시 (모바일은 시안 선택 버튼이 있을 때만 가로 전환)
// 새 항목 추가: 이미지를 넣은 뒤 cardNews() 또는 single() 한 줄 추가
// - thumb: 슬라이드용 가벼운 썸네일 (원본이 큰 경우에만 따로 지정, 없으면 첫 번째 이미지)
const SHORT = "assets/image/short";
const POSTER = "assets/image/poster";

// 카드뉴스 : 기본은 short 폴더에 "<폴더> (1).jpg" ~ "(N).jpg" 형태로 저장 (파일명에 공백, 괄호, 한글이 있어 encodeURI 사용)
// 저장 위치나 파일명 규칙이 다르면 pathOf(번호)로 경로를 지정
const cardNews = (folder, title, count, pathOf = (n) => `${SHORT}/${folder}/${folder} (${n}).jpg`) => {
  const images = Array.from({ length: count }, (_, i) => encodeURI(pathOf(i + 1)));
  return { id: `design-${folder}`, type: "cardnews", category: "카드뉴스", title, thumb: images[0], images };
};

// 한 장짜리 홍보물
const single = (id, type, title, path, thumbPath) => {
  const image = encodeURI(`${POSTER}/${path}`);
  return { id: `design-${id}`, type, category: "홍보물", title, thumb: thumbPath ? encodeURI(`${POSTER}/${thumbPath}`) : image, images: [image] };
};

const groupbuyDesigns = [
  encodeURI(`${POSTER}/09/공동구매시안_겨울.jpg`),
  encodeURI(`${POSTER}/09/공동구매시안_공통.jpg`),
];

export default [
  single("screenGroupbuy", "poster", "방충망 공동구매", "08/방충망 공동구매 포스터.jpg"),
  {
    id: "design-groupbuyVariants",
    type: "poster",
    category: "홍보물",
    title: "유리난간 공동구매",
    thumb: groupbuyDesigns[0],
    images: groupbuyDesigns,
    labels: ["시안 1 · 겨울", "시안 2 · 공통"],
  },
  cardNews("prusio", "prusio", 6),
  single("groupbuy", "poster", "유리난간 공동구매", "04/공도구매_A5_600DPI.jpg", "04/thumb.jpg"),
  cardNews("safeChild", "safeChild", 7),
  single("cafe", "poster", "카페 홍보자료", "01/카페홍보자료_전체.jpg", "01/thumb.jpg"),
  single("brochure", "brochure", "속표지", "02/브로슈어속표지.jpg"),
  single("groupbuyAutumn", "poster", "유리난간 공동구매 가을", "05/공동구매A5_600DPI.jpg", "05/thumb.jpg"),
  cardNews("livingInterior", "유리난간 거실인테리어", 8, (n) => `${POSTER}/07/거실인테리어${n}.jpg`),
  single("nonwoven", "flyer", "유리난간·방충망 부직포", "06/A5부직포홍보물(2000_2000)_261129.jpg", "06/thumb.jpg"),
  single("glass", "poster", "유리난간 A4", "03/A4규격 유리난간 포스터.jpg"),
];
