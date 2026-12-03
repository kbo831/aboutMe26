(() => {
    const slider = document.querySelector(".solutions-slider");
    if (!slider) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    let stopCarousel;

    function syncMode() {
        if (desktop.matches) {
            stopCarousel ??= startCarousel();
            return;
        }
        stopCarousel?.();
        stopCarousel = undefined;
    }

    desktop.addEventListener("change", syncMode);
    syncMode();

    function startCarousel() {
        const track = slider.querySelector(".solutions-slides");
        const cards = [...track.children];
        const controls = slider.querySelector(".solutions-controls");
        const play = slider.querySelector(".solutions-play");
        const status = slider.querySelector(".solutions-status");
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const autoplayDelay = 3000;
        const controller = new AbortController();
        const events = { signal: controller.signal };
        const passiveEvents = { ...events, passive: true };

        function cloneCard(card) {
            const clone = card.cloneNode(true);
            // 복제 카드는 읽기·Tab 순서에서 빼되 마우스 호버는 허용한다.
            clone.removeAttribute("tabindex");
            clone.setAttribute("aria-hidden", "true");
            return clone;
        }

        // 가운데 정렬과 순환 시 화면 밖에도 앞뒤 카드가 이어지도록 둔다.
        const leadingCards = cards.slice(-4).map(cloneCard);
        const loopCards = cards.slice(0, 4).map(cloneCard);
        const firstOriginal = leadingCards.length;
        const firstLoop = firstOriginal + cards.length;
        track.prepend(...leadingCards);
        track.append(...loopCards);
        const visualCards = [...leadingCards, ...cards, ...loopCards];

        let current = 0;
        let timer;
        let scrollTimer;
        let destination = null;
        let loopCurrent = null;
        let focusAfterScroll = false;
        const pendingMoves = [];
        let playing = !motion.matches;
        let visible = false;
        let hovered = false;

        function cardLeft(card) {
            return card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
        }

        function scrollTarget(card) {
            const centerOffset = (track.clientWidth - card.getBoundingClientRect().width) / 2;
            return cardLeft(card) - centerOffset;
        }

        function updateTabStops() {
            const left = track.scrollLeft;
            const right = left + track.clientWidth;
            cards.forEach((card) => {
                const start = cardLeft(card);
                card.tabIndex = start + card.offsetWidth > left + 2 && start < right - 2 ? 0 : -1;
            });
        }

        function setCurrent(index, announce) {
            cards[current].removeAttribute("aria-current");
            current = index;
            cards[current].setAttribute("aria-current", "true");
            if (announce) status.textContent = `${current + 1} / ${cards.length} · ${cards[current].querySelector("h3").textContent}`;
        }

        function clearLoopCurrent() {
            loopCurrent?.classList.remove("is-loop-current");
            loopCurrent = null;
        }

        function finishMove() {
            updateTabStops();
            if (focusAfterScroll) {
                focusAfterScroll = false;
                cards[current].focus({ preventScroll: true });
            }
            const next = pendingMoves.shift();
            if (next) requestMove(next.step, next.announce, next.focus);
        }

        function moveTo(index, announce = true, immediate = false) {
            const inMotion = !immediate && !motion.matches;
            const useLoop = inMotion && (index < 0 || index >= cards.length);
            setCurrent((index + cards.length) % cards.length, announce);
            const visualIndex = firstOriginal + (useLoop ? index : current);
            const target = scrollTarget(visualCards[visualIndex]);

            clearLoopCurrent();
            if (useLoop) {
                loopCurrent = visualCards[visualIndex];
                loopCurrent.classList.add("is-loop-current");
            }

            if (Math.abs(target - track.scrollLeft) < 2) {
                destination = null;
                finishMove();
                return;
            }

            destination = visualIndex;
            track.scrollTo({ left: target, behavior: inMotion ? "smooth" : "instant" });
        }

        function requestMove(step, announce = true, focus = false) {
            if (destination !== null) {
                pendingMoves.push({ step, announce, focus });
                return;
            }
            focusAfterScroll = focus;
            const source = focus ? cards.indexOf(document.activeElement) : -1;
            moveTo((source < 0 ? current : source) + step, announce);
        }

        function syncTimer() {
            window.clearInterval(timer);
            if (!controller.signal.aborted && playing && visible && !hovered && !document.hidden) {
                timer = window.setInterval(() => requestMove(1, false), autoplayDelay);
            }
        }

        function setPlaying(value) {
            playing = value;
            play.classList.toggle("is-playing", playing);
            play.setAttribute("aria-label", playing ? "자동 재생 일시정지" : "자동 재생");
            syncTimer();
        }

        function interrupt() {
            destination = null;
            pendingMoves.length = 0;
            focusAfterScroll = false;
            clearLoopCurrent();
            setPlaying(false);
        }

        track.addEventListener("scroll", () => {
            window.clearTimeout(scrollTimer);
            scrollTimer = window.setTimeout(() => {
                let visualIndex = destination;
                if (visualIndex === null) {
                    const closest = visualCards.reduce((best, card, index) => {
                        const difference = Math.abs(scrollTarget(card) - track.scrollLeft);
                        return difference < best.difference ? { index, difference } : best;
                    }, { index: firstOriginal + current, difference: Infinity });
                    visualIndex = closest.index;
                    const index = (visualIndex - firstOriginal + cards.length) % cards.length;
                    if (index !== current) setCurrent(index, true);
                }
                if (visualIndex < firstOriginal || visualIndex >= firstLoop) {
                    // 같은 카드 배열을 가진 원본 좌표로, 전환이 끝난 뒤에만 되돌린다.
                    clearLoopCurrent();
                    destination = firstOriginal + current;
                    track.scrollTo({ left: scrollTarget(cards[current]), behavior: "instant" });
                } else {
                    destination = null;
                    finishMove();
                }
            }, 160);
        }, passiveEvents);

        track.addEventListener("pointerdown", interrupt, events);
        track.addEventListener("wheel", (event) => {
            if (event.deltaX || event.shiftKey) interrupt();
        }, passiveEvents);
        track.addEventListener("pointerenter", (event) => {
            if (event.pointerType !== "mouse") return;
            hovered = true;
            syncTimer();
        }, events);
        track.addEventListener("pointerleave", () => {
            hovered = false;
            syncTimer();
        }, events);
        slider.addEventListener("focusin", (event) => {
            if (event.target.matches(":focus-visible")) setPlaying(false);
        }, events);
        slider.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            setPlaying(false);
            requestMove(event.key === "ArrowRight" ? 1 : -1, true, cards.includes(event.target));
        }, events);

        slider.querySelector(".solutions-prev").addEventListener("click", () => {
            setPlaying(false);
            requestMove(-1);
        }, events);
        slider.querySelector(".solutions-next").addEventListener("click", () => {
            setPlaying(false);
            requestMove(1);
        }, events);
        play.addEventListener("click", () => setPlaying(!playing), events);
        document.addEventListener("visibilitychange", syncTimer, events);
        motion.addEventListener("change", () => setPlaying(false), events);
        const resizeObserver = new ResizeObserver(() => {
            if (!controller.signal.aborted) moveTo(current, false, true);
        });
        const intersectionObserver = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncTimer();
        }, { threshold: 0.2 });

        controls.hidden = false;
        slider.classList.add("is-ready");
        moveTo(0, false, true);
        setPlaying(playing);
        resizeObserver.observe(track);
        intersectionObserver.observe(slider);

        return () => {
            controller.abort();
            resizeObserver.disconnect();
            intersectionObserver.disconnect();
            window.clearInterval(timer);
            window.clearTimeout(scrollTimer);

            if (slider.contains(document.activeElement)) {
                document.getElementById("section4-title").focus({ preventScroll: true });
            }
            clearLoopCurrent();
            [...leadingCards, ...loopCards].forEach((card) => card.remove());
            cards.forEach((card) => {
                card.removeAttribute("tabindex");
                card.removeAttribute("aria-current");
            });
            controls.hidden = true;
            status.textContent = "";
            slider.classList.remove("is-ready");
            track.scrollLeft = 0;
        };
    }
})();
