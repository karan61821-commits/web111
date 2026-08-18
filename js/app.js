/* =======================================================
   app.js
   Shared behavior used on BOTH pages (Explore + Upload).
   Currently just handles the mobile nav menu toggle.
   ======================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");

  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const isOpen = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }
});
