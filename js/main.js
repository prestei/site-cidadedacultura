(function () {
  const header = document.querySelector(".site-header");
  const nav = document.getElementById("menu-principal");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelectorAll(".nav-link");

  function closeMenu() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    header?.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  function openMenu() {
    nav?.classList.add("is-open");
    header?.classList.add("nav-open");
    toggle?.setAttribute("aria-expanded", "true");
  }

  toggle?.addEventListener("click", () => {
    const isOpen = nav?.classList.contains("is-open");
    if (isOpen) closeMenu();
    else openMenu();
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  const sections = [
    { id: "inicio" },
    { id: "galeria" },
    { id: "historia" },
    { id: "ponto-memoria" },
    { id: "gastronomia" },
    { id: "localizacao" },
  ];

  function getSectionTop(el) {
    return el.getBoundingClientRect().top + window.scrollY;
  }

  function setActiveNav() {
    const scrollY = window.scrollY + (header?.offsetHeight || 0) + 40;
    let current = "inicio";

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el && getSectionTop(el) <= scrollY) current = id;
    });

    const active = sections.find((s) => s.id === current);
    const activeHrefs = new Set([
      current,
      ...(active?.aliases ?? []),
    ]);

    navLinks.forEach((link) => {
      const href = link.getAttribute("href")?.slice(1);
      link.classList.toggle("is-active", !!href && activeHrefs.has(href));
    });
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(() => {
          if (header) {
            header.classList.toggle("is-scrolled", window.scrollY > 20);
          }
          setActiveNav();
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );

  setActiveNav();

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 0.08, 0.4)}s`;
      observer.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight || 0);
      window.scrollTo({ top, behavior: "smooth" });
    });
  });
})();