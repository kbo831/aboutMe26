// 쇼츠 디자인 시리즈 목록 (가로 롤링 슬라이더 + 클릭 시 팝업)
// 이미지는 assets/image/publishing/shorts/<폴더>/<폴더> (1).jpg ~ (N).jpg 형태로 둠
// 시리즈 추가: 폴더를 만들고 이미지를 넣은 뒤, 아래 series() 한 줄 추가 (폴더명, 화면에 표시할 제목, 이미지 개수)
const BASE = "assets/image/publishing/shorts";

const series = (folder, title, count) => {
  // 파일명에 공백과 괄호가 있어 encodeURI로 경로 변환
  const images = Array.from({ length: count }, (_, i) => encodeURI(`${BASE}/${folder}/${folder} (${i + 1}).jpg`));
  return { id: `shorts-${folder}`, title, cover: images[0], images }; // 대표 이미지는 항상 첫 번째 이미지
};

export default [
  series("prusio", "prusio", 6),
  series("safeChild", "safeChild", 8),
];
