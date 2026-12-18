/**
 * Galeria dinâmica — Instagram @cidadedacultura_
 *
 * Ordem de carregamento:
 * 1) /api/instagram (Vercel ou Netlify + token no servidor)
 * 2) data/instagram.json (gerado por scripts/sync-instagram.mjs ou GitHub Actions)
 * 3) lista local de emergência
 */
(function () {
  const INSTAGRAM_PROFILE = "https://www.instagram.com/cidadedacultura_/";

  const userConfig = window.CIDADE_DA_CULTURA_GALLERY || {};

  const config = {
    apiUrl: userConfig.apiUrl ?? "/api/instagram",
    jsonUrl: userConfig.jsonUrl ?? "data/instagram.json",
    maxPosts: userConfig.maxPosts ?? 12,
    profileUrl: userConfig.profileUrl ?? INSTAGRAM_PROFILE,
  };

  const LOCAL_FALLBACK_POSTS = [
    {
      image: "assets/images/evento-1.jpg",
      alt: "Apresentação musical",
      caption: "Música ao vivo",
    },
    {
      image: "assets/images/evento-2.jpg",
      alt: "Instrumentos e música de raiz",
      caption: "Cultura nordestina",
    },
    {
      image: "assets/images/evento-3.jpg",
      alt: "Manifestação cultural",
      caption: "Nossos encontros",
    },
  ];

  const grid = document.getElementById("galeria-grid");
  const statusEl = document.getElementById("galeria-status");
  if (!grid) return;

  const instagramIcon =
    '<svg class="galeria-item-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.8"/>' +
    '<circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/>' +
    '<circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function escapeAttr(text) {
    return escapeHtml(text).replace(/"/g, "&quot;");
  }

  function normalizePost(post) {
    if (!post?.image) return null;
    return {
      id: post.id || post.permalink || post.image,
      permalink: post.permalink || config.profileUrl,
      image: post.image,
      alt: post.alt || post.caption || "Publicação no Instagram da Cidade da Cultura",
      caption: post.caption || "",
      mediaType: post.mediaType || "IMAGE",
    };
  }

  let carouselFrame = null;
  let carouselPaused = false;

  function stopCarousel() {
    if (carouselFrame !== null) {
      cancelAnimationFrame(carouselFrame);
      carouselFrame = null;
    }
  }

  function renderSkeleton(count) {
    stopCarousel();
    grid.classList.add("is-loading");
    grid.innerHTML = Array.from({ length: count }, () => '<div class="galeria-skeleton" aria-hidden="true"></div>').join(
      ""
    );
    setStatus("Carregando publicações do Instagram…", "polite");
  }

  function whenImagesReady(container) {
    const images = [...container.querySelectorAll("img")];
    if (!images.length) return Promise.resolve();
    return Promise.all(
      images.map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete) resolve();
            else {
              img.addEventListener("load", resolve, { once: true });
              img.addEventListener("error", resolve, { once: true });
            }
          })
      )
    );
  }

  function setupCarousel() {
    stopCarousel();

    if (grid.querySelector(".galeria-empty")) return;

    const viewport = grid.closest(".galeria-carousel");
    if (!viewport || grid.children.length < 2) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    void whenImagesReady(grid).then(() => {
      let direction = 1;
      const speed = 0.55;

      const onPointerEnter = () => {
        carouselPaused = true;
      };
      const onPointerLeave = () => {
        carouselPaused = false;
      };

      viewport.addEventListener("mouseenter", onPointerEnter);
      viewport.addEventListener("mouseleave", onPointerLeave);

      const tick = () => {
        const maxScroll = viewport.scrollWidth - viewport.clientWidth;
        if (maxScroll > 0 && !carouselPaused) {
          viewport.scrollLeft += direction * speed;
          if (viewport.scrollLeft >= maxScroll - 1) {
            viewport.scrollLeft = maxScroll;
            direction = -1;
          } else if (viewport.scrollLeft <= 0) {
            viewport.scrollLeft = 0;
            direction = 1;
          }
        }
        carouselFrame = requestAnimationFrame(tick);
      };

      carouselFrame = requestAnimationFrame(tick);
    });
  }

  function renderPosts(posts, meta) {
    grid.classList.remove("is-loading");

    const visible = posts
      .map(normalizePost)
      .filter(Boolean)
      .slice(0, config.maxPosts);

    if (!visible.length) {
      grid.innerHTML =
        '<p class="galeria-empty" role="status">Não foi possível carregar a galeria agora. Veja as novidades no perfil.</p>';
      setStatus("", "off");
      return;
    }

    grid.innerHTML = visible
      .map((post) => {
        const caption = post.caption
          ? `<span class="galeria-item-caption">${escapeHtml(post.caption)}</span>`
          : "";
        const videoBadge =
          post.mediaType === "VIDEO"
            ? '<span class="galeria-item-badge" aria-hidden="true">Vídeo</span>'
            : "";
        return (
          `<a class="galeria-item" href="${escapeAttr(post.permalink)}" target="_blank" rel="noopener noreferrer">` +
          `<span class="galeria-item-media">` +
          `<img src="${escapeAttr(post.image)}" alt="${escapeAttr(post.alt)}" width="400" height="400" loading="lazy" decoding="async">` +
          `<span class="galeria-item-overlay">${instagramIcon}${caption}${videoBadge}</span>` +
          `</span>` +
          `</a>`
        );
      })
      .join("");

    if (meta?.source === "instagram_api" || meta?.source === "instagram_sync") {
      const when = meta.updatedAt ? formatUpdatedAt(meta.updatedAt) : "";
      setStatus(when ? `Feed atualizado ${when}.` : "Feed sincronizado com o Instagram.", "polite");
    } else if (meta?.source === "fallback") {
      setStatus(
        "Exibindo fotos de reserva. Configure a API do Instagram para atualização automática.",
        "polite"
      );
    } else {
      setStatus("", "off");
    }

    setupCarousel();
  }

  function setStatus(message, live) {
    if (!statusEl) return;
    statusEl.textContent = message;
    if (live === "off" || !message) {
      statusEl.classList.add("visually-hidden");
      statusEl.setAttribute("aria-hidden", "true");
    } else {
      statusEl.classList.remove("visually-hidden");
      statusEl.setAttribute("aria-live", live);
      statusEl.removeAttribute("aria-hidden");
    }
  }

  function formatUpdatedAt(iso) {
    try {
      return new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(iso));
    } catch {
      return "";
    }
  }

  async function fetchFeedFrom(url) {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "default",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const posts = Array.isArray(data) ? data : data.posts;
    if (!Array.isArray(posts) || !posts.length) return null;
    return {
      posts,
      meta: {
        source: data.source || (url.includes("/api/") ? "instagram_api" : "json"),
        updatedAt: data.updatedAt || null,
      },
    };
  }

  async function loadFeed() {
    const endpoints = [config.apiUrl, config.jsonUrl].filter(Boolean);
    for (const url of endpoints) {
      try {
        const result = await fetchFeedFrom(url);
        if (result) return result;
      } catch {
        /* tenta próxima fonte */
      }
    }

    return {
      posts: LOCAL_FALLBACK_POSTS.map((p) => ({
        ...p,
        permalink: config.profileUrl,
      })),
      meta: { source: "local" },
    };
  }

  async function init() {
    renderSkeleton(Math.min(config.maxPosts, 8));
    const { posts, meta } = await loadFeed();
    renderPosts(posts, meta);
  }

  init();
})();