// 영상 섹션 목록 (가로 롤링 슬라이더에 표시, 클릭하면 링크가 새 창으로 열림)
// 영상 파일은 GitHub 용량 문제로 올리지 않고, 영상이 올라간 주소(link)로 연결함
// 슬라이드에 나오는 순서 그대로 배열에 작성
// 새 항목 추가: video() 한 줄 추가
// - category: 썸네일 왼쪽 위 뱃지 문구 ("시공" 또는 "청소", 다른 문구는 video.css에 색 추가)
// - poster: 썸네일 이미지 경로 (영상 업로드 후 추가, 비어 있으면 "썸네일 준비 중" 표시)
// TODO: 각 항목의 poster 썸네일 이미지 추가
const POSTER = "assets/image/video";

const video = (id, category, title, link, poster) => ({
  id: `video-${id}`,
  category,
  title,
  link,
  poster: poster ? encodeURI(`${POSTER}/${poster}`) : "",
});

export default [
  video("panorama", "시공", "프리미엄 파노라마 유리난간 안전시공", "https://naver.me/xjYQm9MY"),
  video("splitWindow", "시공", "입면분할창", "https://naver.me/FbV15pfI"),
  video("oGrande", "청소", "익산제일 오투그란데 유리창청소", "https://naver.me/GXFWte9M"),
  video("desianRoom", "청소", "익산 부송동 데시앙 유리창청소 (안방)", "https://blog.naver.com/aurajayjay/224404476077"),
  video("desianLiving", "청소", "익산 부송동 데시앙 유리창청소 (거실)", "https://blog.naver.com/aurajayjay/224403730926"),
];
