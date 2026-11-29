import { ref, computed } from "vue";

const ROLLING_SPEED = 60; // 롤링 속도 (px/초) : 항목 개수와 관계없이 같은 속도로 보이게 함

// 가로 롤링 슬라이더 공통 로직 (홈페이지 메인 퍼블리싱, 디자인 섹션에서 같이 사용)
export default (list) => {
  const box = ref(null);
  const copies = ref(1); // 목록 반복 횟수
  const isStatic = ref(false); // 항목이 화면에 다 들어가면 롤링 없이 가운데 정렬
  const shift = ref(0); // 한 세트 너비(px) : 이 거리만큼 이동하면 처음 위치와 이어짐
  const isReady = ref(false);
  const count = list.length; // 복제본 구분용 (index >= count 이면 복제본)

  // 화면 너비 안을 채울 만큼 목록을 반복
  const loop = computed(() => Array.from({ length: copies.value }, () => list).flat());
  const trackStyle = computed(() => ({
    "--pub-shift": shift.value + "px",
    "--pub-duration": Math.max(shift.value / ROLLING_SPEED, 1) + "s",
  }));

  // 항목 개수/화면 너비에 맞춰 반복 횟수와 이동 거리 계산
  let observer = null;
  const measure = () => {
    const el = box.value;
    if (!el) return;
    const items = el.querySelectorAll(".pub-item");
    if (items.length < count) return;
    const first = items[0];
    const last = items[count - 1];
    const gap = parseFloat(getComputedStyle(first).marginRight) || 0;
    const fitWidth = last.offsetLeft + last.offsetWidth - first.offsetLeft; // 한 세트 너비(마지막 간격 제외)
    isStatic.value = fitWidth <= el.clientWidth;
    shift.value = fitWidth + gap;
    copies.value = isStatic.value ? 1 : Math.ceil(el.clientWidth / shift.value) + 1;
    isReady.value = true;
  };

  const start = () => {
    if (!box.value) return; // css 로딩 중 컴포넌트가 사라진 경우
    measure();
    observer = new ResizeObserver(measure);
    observer.observe(box.value);
  };
  const stop = () => observer && observer.disconnect();

  return { box, isStatic, isReady, loop, trackStyle, count, start, stop };
};
