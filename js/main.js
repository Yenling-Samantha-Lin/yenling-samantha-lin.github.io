// Small helpers used on every page.

// 1. Open and close the menu on phones.
const toggle = document.querySelector(".nav__toggle");
const links = document.querySelector(".nav__links");
if (toggle && links) {
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });
}

// 2. Keep the year in the footer up to date.
document.querySelectorAll(".year").forEach((el) => {
  el.textContent = new Date().getFullYear();
});
