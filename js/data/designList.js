// 디자인 섹션 목록 (카드뉴스, 브로슈어, 포스터를 하나의 가로 롤링 슬라이더에 표시, 클릭 시 팝업)
// 슬라이드에 나오는 순서 그대로 배열에 작성 (같은 종류가 붙지 않게 섞어 둠)
// 이미지가 여러 장이면 팝업이 슬라이드(모바일은 세로 나열), 한 장이면 크게 보기로 열림
// 새 항목 추가: 이미지를 넣은 뒤 cardNews() 또는 single() 한 줄 추가
// - ratio: 썸네일 가로/세로 비율 (이미지 가로 px / 세로 px). 슬라이드에서 썸네일 너비를 정하는 데 사용
// - thumb: 슬라이드용 가벼운 썸네일 (원본이 큰 경우에만 따로 지정, 없으면 첫 번째 이미지)
const SHORT = "assets/image/short";
const POSTER = "assets/image/poster";

// 카드뉴스 : 폴더에 "<폴더> (1).jpg" ~ "(N).jpg" 형태로 저장 (파일명에 공백, 괄호가 있어 encodeURI 사용)
const cardNews = (folder, title, count, ratio) => {
  const images = Array.from({ length: count }, (_, i) => encodeURI(`${SHORT}/${folder}/${folder} (${i + 1}).jpg`));
  return { id: `design-${folder}`, type: "cardnews", category: "카드뉴스", title, ratio, thumb: images[0], images };
};

// 한 장짜리 (브로슈어, 포스터)
const single = (id, type, category, title, ratio, path, thumbPath) => {
  const image = encodeURI(`${POSTER}/${path}`);
  return { id: `design-${id}`, type, category, title, ratio, thumb: thumbPath ? encodeURI(`${POSTER}/${thumbPath}`) : image, images: [image] };
};

export default [
  cardNews("prusio", "prusio", 6, 1080 / 1920),
  single("cafe", "poster", "포스터", "카페 홍보자료", 1672 / 941, "01/카페홍보자료_전체.jpg", "01/thumb.jpg"),
  cardNews("safeChild", "safeChild", 8, 1180 / 1920),
  single("brochure", "brochure", "브로슈어", "속표지", 1195 / 842, "02/브로슈어속표지.jpg"),
  single("glass", "poster", "포스터", "유리난간 A4", 630 / 891, "03/A4규격 유리난간 포스터.jpg"),
];
