(() => {
    const board = document.querySelector(".board-inner");
    if (!board) return;

    const tablist = board.querySelector(".board-tabs");
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
    const moreLinks = panels.map((panel) => board.querySelector(`[data-board-more="${panel.id}"]`));

    function select(index, focus = false) {
        tabs.forEach((tab, position) => {
            const active = position === index;
            tab.setAttribute("aria-selected", String(active));
            tab.tabIndex = active ? 0 : -1;
            panels[position].hidden = !active;
            moreLinks[position].hidden = !active;
        });
        if (focus) tabs[index].focus();
    }

    tabs.forEach((tab, index) => tab.addEventListener("click", () => select(index)));
    tablist.addEventListener("keydown", (event) => {
        const index = tabs.indexOf(event.target);
        if (index === -1) return;

        let next;
        switch (event.key) {
            case "ArrowRight": next = (index + 1) % tabs.length; break;
            case "ArrowLeft": next = (index - 1 + tabs.length) % tabs.length; break;
            case "Home": next = 0; break;
            case "End": next = tabs.length - 1; break;
            default: return;
        }
        event.preventDefault();
        select(next, true);
    });

    board.addEventListener("click", (event) => {
        if (event.target.closest('a[href="#"]')) event.preventDefault();
    });
})();
