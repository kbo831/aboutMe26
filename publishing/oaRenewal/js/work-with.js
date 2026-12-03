(() => {
    const slider = document.querySelector(".work-with-slider");
    if (!slider) return;

    const track = slider.querySelector(".work-with-slides");
    const cards = [...track.children];
    const controls = slider.querySelector(".work-with-controls");
    const play = slider.querySelector(".work-with-play");
    const count = slider.querySelector(".work-with-count");
    const status = slider.querySelector(".work-with-status");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0;
    let timer;
    let scrollTimer;
    let destination = null;

    function cardLeft(card) {
        return card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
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

    function moveTo(index, announce = true, immediate = false) {
        setCurrent((index + cards.length) % cards.length, announce);
        const left = cardLeft(cards[current]);
        const max = track.scrollWidth - track.clientWidth;
        const target = Math.min(left, max);

        if (Math.abs(target - track.scrollLeft) < 2) {
            destination = null;
            updateTabStops();
            return;
        }

        destination = target;
        track.scrollTo({ left: target, behavior: immediate || motion.matches ? "instant" : "smooth" });
    }

    function setPlaying(playing) {
        window.clearInterval(timer);
        timer = playing ? window.setInterval(() => moveTo(current + 1, false), 4500) : undefined;
        play.classList.toggle("is-playing", playing);
        play.setAttribute("aria-label", playing ? "자동 재생 일시정지" : "자동 재생");
    }

    function interrupt() {
        destination = null;
        setPlaying(false);
    }

    track.addEventListener("scroll", () => {
        window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
            if (destination === null) {
                const closest = cards.reduce((best, card, index) => {
                    const difference = Math.abs(cardLeft(card) - track.scrollLeft);
                    return difference < best.difference ? { index, difference } : best;
                }, { index: current, difference: Infinity });
                if (closest.index !== current) setCurrent(closest.index, true);
            }
            destination = null;
            updateTabStops();
        }, 160);
    }, { passive: true });

    track.addEventListener("pointerdown", interrupt);
    track.addEventListener("wheel", (event) => {
        if (event.deltaX || event.shiftKey) interrupt();
    }, { passive: true });
    slider.addEventListener("pointerenter", () => setPlaying(false));
    slider.addEventListener("focusin", () => setPlaying(false));
    slider.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const cardIndex = cards.indexOf(event.target);
        setPlaying(false);
        moveTo((cardIndex < 0 ? current : cardIndex) + (event.key === "ArrowRight" ? 1 : -1));
        if (cardIndex >= 0) cards[current].focus({ preventScroll: true });
    });

    slider.querySelector(".work-with-prev").addEventListener("click", () => {
        setPlaying(false);
        moveTo(current - 1);
    });
    slider.querySelector(".work-with-next").addEventListener("click", () => {
        setPlaying(false);
        moveTo(current + 1);
    });
    play.addEventListener("click", () => setPlaying(!play.classList.contains("is-playing")));
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) setPlaying(false);
    });
    motion.addEventListener("change", () => setPlaying(false));
    new ResizeObserver(() => moveTo(current, false, true)).observe(track);

    controls.hidden = false;
    slider.classList.add("is-ready");
    setCurrent(0, false);
    updateTabStops();
})();
