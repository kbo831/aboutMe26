(() => {
    const slider = document.querySelector(".solutions-slider");
    if (!slider) return;

    const track = slider.querySelector(".solutions-slides");
    const cards = [...track.children];
    const controls = slider.querySelector(".solutions-controls");
    const play = slider.querySelector(".solutions-play");
    const count = slider.querySelector(".solutions-count");
    const status = slider.querySelector(".solutions-status");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const autoplayDelay = 3000;
    const centered = window.matchMedia("(min-width: 1024px)");

    function cloneCard(card) {
        const clone = card.cloneNode(true);
        // 복제 카드는 읽기·Tab 순서에서 빼되 마우스 호버는 허용한다.
        clone.removeAttribute("tabindex");
        clone.setAttribute("aria-hidden", "true");
        return clone;
    }

    // 가운데 정렬과 순환 시 화면 밖에도 앞뒤 카드가 이어지도록 둔다.
    const leadingCards = cards.slice(-2).map(cloneCard);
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
    let playing = !motion.matches;
    let visible = false;
    let hovered = false;

    function cardLeft(card) {
        return card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    }

    function scrollTarget(card) {
        const centerOffset = centered.matches ? (track.clientWidth - card.getBoundingClientRect().width) / 2 : 0;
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
        count.textContent = `${current + 1} / ${cards.length}`;
        if (announce) status.textContent = `${current + 1} / ${cards.length} · ${cards[current].querySelector("h3").textContent}`;
    }

    function jumpToCurrent() {
        destination = firstOriginal + current;
        track.scrollTo({ left: scrollTarget(cards[current]), behavior: "instant" });
    }

    function moveTo(index, announce = true, immediate = false) {
        const forwardWrap = index === cards.length && !immediate && !motion.matches;
        setCurrent((index + cards.length) % cards.length, announce);
        const visualIndex = forwardWrap ? firstLoop : firstOriginal + current;
        const target = scrollTarget(visualCards[visualIndex]);

        if (forwardWrap) loopCards[0].classList.add("is-loop-current");
        else loopCards[0].classList.remove("is-loop-current");

        if (Math.abs(target - track.scrollLeft) < 2) {
            destination = null;
            updateTabStops();
            return;
        }

        destination = visualIndex;
        const backwardWrap = index < 0;
        track.scrollTo({ left: target, behavior: immediate || backwardWrap || motion.matches ? "instant" : "smooth" });
    }

    function syncTimer() {
        window.clearInterval(timer);
        if (playing && visible && !hovered && !document.hidden) {
            timer = window.setInterval(() => moveTo(current + 1, false), autoplayDelay);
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
                loopCards[0].classList.remove("is-loop-current");
                jumpToCurrent();
            } else {
                destination = null;
            }
            updateTabStops();
        }, 160);
    }, { passive: true });

    track.addEventListener("pointerdown", interrupt);
    track.addEventListener("wheel", (event) => {
        if (event.deltaX || event.shiftKey) interrupt();
    }, { passive: true });
    track.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        hovered = true;
        syncTimer();
    });
    track.addEventListener("pointerleave", () => {
        hovered = false;
        syncTimer();
    });
    slider.addEventListener("focusin", (event) => {
        if (event.target.matches(":focus-visible")) setPlaying(false);
    });
    slider.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const cardIndex = cards.indexOf(event.target);
        setPlaying(false);
        moveTo((cardIndex < 0 ? current : cardIndex) + (event.key === "ArrowRight" ? 1 : -1));
        if (cardIndex >= 0) cards[current].focus({ preventScroll: true });
    });

    slider.querySelector(".solutions-prev").addEventListener("click", () => {
        setPlaying(false);
        moveTo(current - 1);
    });
    slider.querySelector(".solutions-next").addEventListener("click", () => {
        setPlaying(false);
        moveTo(current + 1);
    });
    play.addEventListener("click", () => setPlaying(!playing));
    document.addEventListener("visibilitychange", syncTimer);
    motion.addEventListener("change", () => setPlaying(false));
    new ResizeObserver(() => moveTo(current, false, true)).observe(track);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncTimer();
    }, { threshold: 0.2 }).observe(slider);

    controls.hidden = false;
    slider.classList.add("is-ready");
    moveTo(0, false, true);
    setPlaying(playing);
})();
