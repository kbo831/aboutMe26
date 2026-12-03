(() => {
    const board = document.querySelector(".board-inner");
    if (!board) return;

    const tabs = [...board.querySelectorAll(".board-tab")];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

    function select(index) {
        tabs.forEach((tab, position) => {
            const active = position === index;
            tab.setAttribute("aria-expanded", String(active));
            panels[position].hidden = !active;
        });
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener("focus", () => select(index));
        tab.addEventListener("click", () => select(index));
        tab.addEventListener("keydown", (event) => {
            // 역방향 탐색 시 닫힌 이전 목록을 열고 마지막 항목으로 돌아간다.
            if (event.key === "Tab" && event.shiftKey && index > 0) {
                event.preventDefault();
                select(index - 1);
                panels[index - 1].querySelector(".board-more").focus();
                return;
            }

            let next;
            switch (event.key) {
                case "ArrowRight": next = (index + 1) % tabs.length; break;
                case "ArrowLeft": next = (index - 1 + tabs.length) % tabs.length; break;
                case "Home": next = 0; break;
                case "End": next = tabs.length - 1; break;
                default: return;
            }
            event.preventDefault();
            tabs[next].focus();
        });
    });

    board.addEventListener("click", (event) => {
        if (event.target.closest('a[href="#"]')) event.preventDefault();
    });
})();
