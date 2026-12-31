const filterBtns = document.querySelectorAll(".filter-btn");
const cards = document.querySelectorAll(".linear-card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.filter;
    filterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    cards.forEach((card) => {
      const show = mode === "all" || card.dataset.category === mode;
      card.classList.toggle("is-hidden", !show);
      if (show) card.classList.add("is-visible");
    });
  });
});

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  navLinks.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// AEXDeck-style smooth ambient cursor spotlight & scroll reveal
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const ambientCursor = document.getElementById("ambient-cursor");
if (ambientCursor && !prefersReduced && finePointer) {
  let tx = 0, ty = 0, cx = 0, cy = 0, init = false, raf = null;
  const tick = () => {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    ambientCursor.style.setProperty("--cursor-x", `${cx.toFixed(1)}px`);
    ambientCursor.style.setProperty("--cursor-y", `${cy.toFixed(1)}px`);
    if (Math.abs(tx - cx) < 0.4 && Math.abs(ty - cy) < 0.4) { raf = null; return; }
    raf = requestAnimationFrame(tick);
  };
  window.addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!init) { cx = tx; cy = ty; init = true; }
    ambientCursor.classList.add("is-visible");
    if (!raf) raf = requestAnimationFrame(tick);
  });
  document.documentElement.addEventListener("pointerleave", () => ambientCursor.classList.remove("is-visible"));
}

const reveals = document.querySelectorAll("[data-reveal]");
if (reveals.length) {
  if (prefersReduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach((el) => io.observe(el));
  }
}
