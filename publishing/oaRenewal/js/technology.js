(() => {
    const row = document.querySelector(".technology-cards");
    if (!row) return;

    const desktop = window.matchMedia("(min-width: 1200px) and (hover: hover) and (pointer: fine)");
    const cards = [...row.querySelectorAll(".technology-card")];
    const triggers = cards.map((card) => card.querySelector(".technology-card-trigger"));
    const details = cards.map((card) => card.querySelector(".technology-card-copy ul"));
    let hoveredCard = null;
    let focusedCard = null;
    let selectedCard = null;
    let activeCard = null;
    let lastPointer = null;

    function update() {
        activeCard = desktop.matches ? focusedCard || selectedCard || hoveredCard : null;
        row.toggleAttribute("data-active", Boolean(activeCard));

        cards.forEach((card, index) => {
            const expanded = card === activeCard;
            card.classList.toggle("is-active", expanded);
            details[index].inert = desktop.matches && !expanded;
            triggers[index].setAttribute("aria-expanded", String(expanded));
        });
    }

    function syncMode() {
        row.toggleAttribute("data-enhanced", desktop.matches);
        hoveredCard = null;
        focusedCard = null;
        selectedCard = null;
        lastPointer = null;
        update();
    }

    row.addEventListener("pointermove", (event) => {
        if (!desktop.matches || event.pointerType === "touch") return;
        // 재배치로 포인터 아래 요소만 바뀐 경우에는 카드 선택을 유지한다.
        if (lastPointer?.x === event.clientX && lastPointer?.y === event.clientY) return;
        lastPointer = { x: event.clientX, y: event.clientY };
        const card = event.target.closest(".technology-card");
        if (card === hoveredCard && !selectedCard) return;
        selectedCard = null;
        hoveredCard = card;
        update();
    });

    row.addEventListener("pointerleave", () => {
        lastPointer = null;
        hoveredCard = null;
        update();
    });

    row.addEventListener("focusin", (event) => {
        if (!desktop.matches || !event.target.matches(".technology-card-trigger:focus-visible")) return;
        selectedCard = null;
        focusedCard = event.target.closest(".technology-card");
        update();
    });

    row.addEventListener("focusout", () => {
        focusedCard = null;
        selectedCard = null;
        update();
    });

    row.addEventListener("click", (event) => {
        const trigger = event.target.closest(".technology-card-trigger");
        if (!desktop.matches || !trigger) return;
        const card = trigger.closest(".technology-card");
        if (card === hoveredCard && event.pointerType === "mouse") return;
        const open = card !== activeCard;
        focusedCard = null;
        hoveredCard = null;
        selectedCard = open ? card : null;
        update();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !activeCard || event.defaultPrevented) return;
        hoveredCard = null;
        focusedCard = null;
        selectedCard = null;
        update();
    });

    desktop.addEventListener("change", syncMode);
    syncMode();
})();
