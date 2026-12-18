/**
 * Agenda — fonte de eventos para integração com painel ou API.
 *
 * Produção: defina USE_DEMO_DATA como false e preencha via fetchEvents()
 * ou substitua window.CIDADE_DA_CULTURA_EVENTS antes de carregar a página.
 */
(function () {
  const USE_DEMO_DATA = false;

  const DEMO_EVENTS = [
    {
      id: "demo-1",
      title: "Forró Pé de Serra",
      category: "Forró",
      day: 20,
      month: "DEZ",
      time: "20h",
      image: "assets/images/evento-1.jpg",
      imageAlt: "Apresentação musical na Cidade da Cultura",
      published: true,
    },
    {
      id: "demo-2",
      title: "Samba de Raiz",
      category: "Samba",
      day: 22,
      month: "DEZ",
      time: "19h",
      image: "assets/images/evento-2.jpg",
      imageAlt: "Instrumentos e música de raiz",
      published: true,
    },
    {
      id: "demo-3",
      title: "Cultura Popular",
      category: "Festa Junina",
      day: 24,
      month: "DEZ",
      time: "18h",
      image: "assets/images/evento-3.jpg",
      imageAlt: "Cultura popular e manifestações nordestinas",
      published: true,
    },
  ];

  const EventsAPI = {
    config: {
      maxVisible: 3,
      apiUrl: "/api/events",
      agendaExternaUrl: "https://www.instagram.com/cidadedacultura_/",
    },

    getLocalEvents() {
      if (window.CIDADE_DA_CULTURA_EVENTS) {
        return window.CIDADE_DA_CULTURA_EVENTS;
      }
      if (USE_DEMO_DATA) {
        return DEMO_EVENTS;
      }
      return [];
    },

    async fetchEvents() {
      try {
        const res = await fetch(this.config.apiUrl, {
          headers: { Accept: "application/json" },
        });
        if (!res.ok) return this.getLocalEvents();
        const data = await res.json();
        return Array.isArray(data) ? data : data.events || [];
      } catch {
        return this.getLocalEvents();
      }
    },

    filterPublished(events) {
      return events.filter((e) => e && e.published !== false);
    },

    render(events) {
      const container = document.getElementById("event-cards");
      const emptyEl = document.getElementById("agenda-empty");
      if (!container) return;

      const visible = this.filterPublished(events).slice(0, this.config.maxVisible);

      if (!visible.length) {
        container.innerHTML =
          '<p class="agenda-empty-msg" role="status">Nenhum evento publicado no momento. Em breve novidades!</p>';
        if (emptyEl) emptyEl.classList.remove("visually-hidden");
        return;
      }

      if (emptyEl) {
        emptyEl.classList.add("visually-hidden");
        emptyEl.setAttribute("aria-hidden", "true");
      }

      container.innerHTML = visible
        .map(
          (ev) => `
        <article class="event-card" data-event-id="${escapeHtml(ev.id || "")}">
          <div class="event-card-media">
            <img src="${escapeAttr(ev.image)}" alt="${escapeAttr(ev.imageAlt || ev.title)}" width="400" height="250" loading="lazy">
          </div>
          <div class="event-card-body">
            <div class="event-date" aria-label="${escapeAttr(ev.day)} de ${escapeAttr(ev.month)}">
              <span class="event-day">${escapeHtml(String(ev.day))}</span>
              <span class="event-month">${escapeHtml(ev.month)}</span>
            </div>
            <div class="event-info">
              <h3>${escapeHtml(ev.title)}</h3>
              <p class="event-category">${escapeHtml(ev.category || "")}</p>
              <p class="event-time">
                <svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/>
                  <path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
                ${escapeHtml(ev.time || "")}
              </p>
            </div>
          </div>
        </article>
      `
        )
        .join("");
    },

    wireAgendaLinks() {
      const url = this.config.agendaExternaUrl;
      document.querySelectorAll("[data-agenda-externa]").forEach((el) => {
        el.setAttribute("href", url);
        if (el.getAttribute("target") === null) {
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
        }
      });
    },

    async init() {
      this.wireAgendaLinks();
      const events = await this.fetchEvents();
      this.render(events);
    },
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  window.CidadeDaCulturaEvents = EventsAPI;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => EventsAPI.init());
  } else {
    EventsAPI.init();
  }
})();