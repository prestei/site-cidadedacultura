/**
 * Galeria — Memória Fotográfica (data/palco-timeline.json)
 */
(function () {
  const DATA_URL = "data/palco-timeline.json";
  const PAGE_SIZE = 8;

  const yearsEl = document.getElementById("memoria-foto-years");
  const grid = document.getElementById("memoria-foto-grid");
  const yearline = document.getElementById("memoria-foto-yearline");
  const moreBtn = document.getElementById("memoria-foto-more");
  const lightbox = document.getElementById("memoria-lightbox");
  const lightboxImg = document.getElementById("memoria-lightbox-img");
  const lightboxClose = document.getElementById("memoria-lightbox-close");

  if (!yearsEl || !grid) return;

  const calendarIcon =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.8"/>' +
    '<path d="M8 3v4M16 3v4M3 10h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  let years = [];
  let activeYear = null;
  let visibleCount = PAGE_SIZE;

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function escapeAttr(text) {
    return escapeHtml(text).replace(/"/g, "&quot;");
  }

  function currentEntry() {
    return years.find((y) => y.year === activeYear) || null;
  }

  function buildYearline(year) {
    return `${year}: a partir da divulgação na internet.`;
  }

  function renderYears() {
    yearsEl.innerHTML = years
      .map((entry) => {
        const disabled = !entry.available;
        const active = entry.year === activeYear;
        return (
          `<button type="button" class="memoria-year-btn${active ? " is-active" : ""}${disabled ? " is-muted" : ""}" ` +
          `data-year="${entry.year}" ${disabled ? "disabled" : ""} ` +
          `${active ? 'aria-current="true"' : ""}>` +
          `${entry.year}` +
          `</button>`
        );
      })
      .join("");
  }

  function cardHtml(img, year, index) {
    const src = img.file || img.thumb || img.url;
    const alt = `Registro fotográfico de ${year} — Cidade da Cultura`;
    return (
      `<button type="button" class="memoria-card" data-full="${escapeAttr(src)}" aria-label="${escapeAttr(alt)}">` +
      `<span class="memoria-card-media">` +
      `<img src="${escapeAttr(src)}" alt="" width="480" height="480" loading="${index < 8 ? "eager" : "lazy"}" decoding="async">` +
      `<span class="memoria-card-meta">${calendarIcon}<span>${escapeHtml(String(year))}</span></span>` +
      `</span>` +
      `</button>`
    );
  }

  function renderGrid() {
    const entry = currentEntry();
    if (!entry || !entry.images?.length) {
      grid.innerHTML = '<p class="memoria-foto-empty">Não há fotos publicadas para este ano.</p>';
      moreBtn.hidden = true;
      return;
    }

    const slice = entry.images.slice(0, visibleCount);
    grid.innerHTML = slice.map((img, i) => cardHtml(img, entry.year, i)).join("");
    moreBtn.hidden = visibleCount >= entry.images.length;
    moreBtn.textContent =
      visibleCount >= entry.images.length
        ? "Ver mais fotos"
        : `Ver mais fotos (${entry.images.length - visibleCount} restantes)`;
  }

  function selectYear(year) {
    const entry = years.find((y) => y.year === year && y.available);
    if (!entry) return;
    activeYear = entry.year;
    visibleCount = PAGE_SIZE;
    if (yearline) yearline.textContent = buildYearline(activeYear);
    renderYears();
    renderGrid();
  }

  function openLightbox(src) {
    if (!lightbox || !lightboxImg || !src) return;
    lightboxImg.src = src;
    lightbox.hidden = false;
    document.body.classList.add("memoria-lightbox-open");
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
    document.body.classList.remove("memoria-lightbox-open");
  }

  function bindEvents() {
    yearsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".memoria-year-btn");
      if (!btn || btn.disabled) return;
      selectYear(Number(btn.dataset.year));
    });

    grid.addEventListener("click", (e) => {
      const card = e.target.closest(".memoria-card");
      if (card) openLightbox(card.dataset.full);
    });

    moreBtn?.addEventListener("click", () => {
      visibleCount += PAGE_SIZE;
      renderGrid();
    });

    lightboxClose?.addEventListener("click", closeLightbox);
    lightbox?.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  function applyData(data) {
    years = Array.isArray(data?.years) ? data.years : [];
    if (!years.length) throw new Error("empty");
    const first = years.find((y) => y.available) || years[0];
    activeYear = first?.year ?? 2008;
    if (yearline) yearline.textContent = buildYearline(activeYear);
    bindEvents();
    renderYears();
    renderGrid();
  }

  async function loadData() {
    if (window.CIDADE_PALCO_TIMELINE?.years?.length) {
      return window.CIDADE_PALCO_TIMELINE;
    }
    const res = await fetch(DATA_URL, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function init() {
    grid.innerHTML = '<p class="memoria-foto-empty">Carregando memória fotográfica…</p>';
    if (moreBtn) moreBtn.hidden = true;
    try {
      applyData(await loadData());
    } catch {
      grid.innerHTML = '<p class="memoria-foto-empty">Não foi possível carregar as fotos agora.</p>';
      if (moreBtn) moreBtn.hidden = true;
    }
  }

  init();
})();
