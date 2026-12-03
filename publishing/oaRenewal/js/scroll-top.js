(() => {
    const button = document.querySelector(".btn-top");
    const target = document.getElementById("section1");
    if (!button || !target) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const footerArea = button.closest(".footer-area");

    // BOARD의 자유 스크롤 영역이 실제 푸터 하단까지 이어지도록 맞춘다.
    function syncFooterHeight() {
        document.documentElement.style.setProperty("--footer-height", `${footerArea.offsetHeight}px`);
    }

    syncFooterHeight();
    new ResizeObserver(syncFooterHeight).observe(footerArea);

    button.addEventListener("click", (event) => {
        if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

        event.preventDefault();
        if (window.location.hash !== button.hash) {
            window.history.pushState(window.history.state, "", button.hash);
        }

        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth", block: "start" });
    });
})();
