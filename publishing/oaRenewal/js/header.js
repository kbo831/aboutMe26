(() => {
    const toggle = document.querySelector(".gnb-toggle");
    if (!toggle) return;

    const nav = document.getElementById(toggle.getAttribute("aria-controls"));
    const header = toggle.closest(".header");
    const mobile = window.matchMedia("(max-width: 767px)");

    const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

    function closeMenu(returnFocus = false) {
        if (returnFocus) toggle.focus();
        toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", String(!isOpen()));
    });

    header.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !isOpen()) return;
        event.preventDefault();
        closeMenu(true);
    });

    header.addEventListener("focusout", (event) => {
        if (event.relatedTarget && !header.contains(event.relatedTarget)) closeMenu();
    });

    nav.addEventListener("click", (event) => {
        if (isOpen() && event.target.closest("a")) closeMenu(nav.contains(document.activeElement));
    });

    document.addEventListener("click", (event) => {
        if (isOpen() && !header.contains(event.target)) closeMenu(nav.contains(document.activeElement));
    });

    mobile.addEventListener("change", () => {
        closeMenu(mobile.matches && nav.contains(document.activeElement));
    });

    toggle.hidden = false;
})();
