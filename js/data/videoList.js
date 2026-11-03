// 영상 섹션 목록 (가로형, 세로형을 하나의 가로 롤링 슬라이더에 표시, 클릭 시 팝업에서 재생)
// 슬라이드에 나오는 순서 그대로 배열에 작성 (같은 형태가 붙지 않게 섞어 둠)
// 영상 파일은 assets/video/ 아래에 둠 (파일 하나가 100MB를 넘으면 GitHub에 올라가지 않으므로 압축해서 사용)
// 새 항목 추가: 영상을 넣은 뒤 video() 한 줄 추가
// - orientation: "vertical"(세로형 9:16) 또는 "horizontal"(가로형 16:9), 뱃지 문구와 썸네일 비율이 이에 따라 정해짐
// - poster: 썸네일로 쓸 이미지 (없으면 영상의 첫 장면을 사용)
const VIDEO = "assets/video";

const labels = { vertical: "세로형", horizontal: "가로형" };

const video = (id, orientation, title, file, poster) => ({
  id: `video-${id}`,
  orientation,
  category: labels[orientation],
  title,
  src: encodeURI(`${VIDEO}/${file}`),
  poster: poster ? encodeURI(poster) : "",
});

export default [
  video("oGrande", "vertical", "익산 배산 제일오투그란데 1편", "익산배산제일오투그란데1편.mp4"),
  video("splitWindow", "horizontal", "입면분할창 시공", "고구려시스템입며분할창시공.mp4"),
  // TODO: 시공측량가이드.mp4는 약 510MB라 GitHub에 올릴 수 없음 → 압축한 뒤 주석 해제
  // video("guide", "horizontal", "시공 측량 가이드", "시공측량가이드.mp4"),
  video("panorama", "horizontal", "프리미엄 파노라마 유리난간 시공", "고구려시스템프리미엄파노라마유리난간시공.mp4"),
];
