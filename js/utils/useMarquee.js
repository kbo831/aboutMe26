import { ref, computed } from "vue";

const ROLLING_SPEED = 60; // 롤링 속도 (px/초) : 항목 개수와 관계없이 같은 속도로 보이게 함
const STEP_TIME = 400; // 좌우 버튼으로 한 칸 이동하는 시간 (ms)

// 가로 롤링 슬라이더 공통 로직 (퍼블리싱, 디자인, 영상 섹션에서 같이 사용)
// isHeld : 팝업이 열려 있는 동안처럼 섹션에서 잠시 멈춰야 할 때 true 를 돌려주는 함수
export default (list, isHeld = () => false) => {
  const box = ref(null);
  const copies = ref(1); // 목록 반복 횟수
  const isStatic = ref(false); // 항목이 화면에 다 들어가면 롤링 없이 가운데 정렬 (컨트롤도 숨김)
  const isReady = ref(false);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const playing = ref(!reducedMotion.matches); // 재생/정지 버튼 상태 (동작 줄이기 설정이면 정지 상태로 시작)
  const count = list.length; // 복제본 구분용 (index >= count 이면 복제본)

  // 화면 너비 안을 채울 만큼 목록을 반복
  const loop = computed(() => Array.from({ length: copies.value }, () => list).flat());

  let shift = 0; // 한 세트 너비(px) : 이 거리만큼 이동하면 처음 위치와 이어짐
  let positions = []; // 한 세트 안에서 각 항목의 시작 위치(px)
  let offset = 0; // 누적 이동 거리(px) : 화면에는 shift 로 나눈 나머지만큼 이동
  let tween = null; // 한 칸 이동 중이면 { from, to, startedAt }
  let hovered = false; // 마우스를 올려 둔 상태
  let focused = false; // 슬라이드 안에 키보드/마우스 포커스가 있는 상태
  let frame = 0;
  let lastTime = 0;

  const wrap = (value) => (shift ? ((value % shift) + shift) % shift : 0);

  const render = () => {
    const track = box.value && box.value.querySelector(".pub-track");
    if (track) track.style.transform = isStatic.value ? "" : `translate3d(${-wrap(offset)}px,0,0)`;
  };

  const moveTo = (to) => {
    if (reducedMotion.matches) {
      tween = null;
      offset = to;
      render();
    } else {
      tween = { from: offset, to, startedAt: performance.now() };
    }
  };

  // 한 칸 이동 (direction : 1 다음, -1 이전). 보려는 항목이 흘러가지 않도록 자동 재생은 정지
  const step = (direction) => {
    if (isStatic.value || !positions.length) return;
    playing.value = false;
    const base = tween ? tween.to : offset; // 이동 중에 연속으로 누르면 목표 위치에서 이어서 계산
    const lap = Math.floor((base + 1) / shift) * shift;
    const rest = base - lap;
    let to;
    if (direction > 0) {
      const next = positions.find((p) => p > rest + 1);
      to = lap + (next === undefined ? shift : next);
    } else {
      const prevList = positions.filter((p) => p < rest - 1);
      to = prevList.length ? lap + prevList[prevList.length - 1] : lap - shift + positions[positions.length - 1];
    }
    moveTo(to);
  };
  const prev = () => step(-1);
  const next = () => step(1);
  const toggle = () => {
    playing.value = !playing.value;
    if (playing.value) tween = null;
  };

  const tick = (time) => {
    const elapsed = Math.min(time - lastTime, 100); // 탭을 다시 열었을 때 한 번에 건너뛰지 않게 제한
    lastTime = time;
    if (!isStatic.value && shift) {
      if (tween) {
        const t = Math.min(Math.max((time - tween.startedAt) / STEP_TIME, 0), 1);
        offset = tween.from + (tween.to - tween.from) * (1 - Math.pow(1 - t, 3));
        if (t === 1) tween = null;
        render();
      } else if (playing.value && !hovered && !focused && !isHeld()) {
        offset = wrap(offset + (ROLLING_SPEED * elapsed) / 1000);
        render();
      }
    }
    frame = requestAnimationFrame(tick);
  };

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
    const ratio = shift ? wrap(offset) / shift : 0; // 화면 너비가 바뀌어도 보던 위치 유지
    isStatic.value = fitWidth <= el.clientWidth;
    shift = fitWidth + gap;
    positions = Array.from(items).slice(0, count).map((item) => item.offsetLeft - first.offsetLeft);
    copies.value = isStatic.value ? 1 : Math.ceil(el.clientWidth / shift) + 1;
    offset = isStatic.value ? 0 : ratio * shift;
    tween = null;
    isReady.value = true;
    render();
  };

  const onPointerEnter = (e) => {
    if (e.pointerType === "mouse") hovered = true;
  };
  const onPointerLeave = () => (hovered = false);

  // 키보드로 이동한 항목이 화면 밖에 있으면 보이는 위치로 옮김
  const onFocusIn = (e) => {
    focused = true;
    const el = box.value;
    el.scrollLeft = 0; // 포커스 때문에 브라우저가 상자를 스크롤한 값은 되돌림
    if (isStatic.value || !e.target.matches(":focus-visible")) return;
    const item = e.target.closest(".pub-item");
    const items = Array.from(el.querySelectorAll(".pub-item"));
    const index = items.indexOf(item);
    if (index < 0 || index >= count) return;
    const left = positions[index] - wrap(offset);
    if (left >= 0 && left + item.offsetWidth <= el.clientWidth) return;
    tween = null;
    offset = positions[index];
    render();
  };
  const onFocusOut = (e) => {
    if (!box.value.contains(e.relatedTarget)) focused = false;
  };
  const onScroll = () => {
    if (!isStatic.value && box.value.scrollLeft) box.value.scrollLeft = 0;
  };

  const listeners = { pointerenter: onPointerEnter, pointerleave: onPointerLeave, focusin: onFocusIn, focusout: onFocusOut, scroll: onScroll };
  let element = null;

  const start = () => {
    if (!box.value) return; // css 로딩 중 컴포넌트가 사라진 경우
    element = box.value;
    Object.entries(listeners).forEach(([type, handler]) => element.addEventListener(type, handler));
    measure();
    observer = new ResizeObserver(measure);
    observer.observe(element);
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    if (observer) observer.disconnect();
    if (element) Object.entries(listeners).forEach(([type, handler]) => element.removeEventListener(type, handler));
  };

  return { box, isStatic, isReady, loop, count, playing, prev, next, toggle, start, stop };
};
