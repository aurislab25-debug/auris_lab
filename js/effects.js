/*
 * Auri's Lab — linguaggio visivo ricorrente, condiviso da tutte le pagine pubbliche (IT + EN).
 * Caricato nell'<head> (file piccolo, sincrono) cosi' le classi su <html> sono gia' presenti
 * al primo disegno della pagina: niente "flash" di contenuto prima delle animazioni.
 *
 *   1. Comparsa morbida degli elementi allo scroll (a cascata nelle griglie)
 *   2. "Filo": una linea di lana che si disegna sotto i titoli di sezione
 *   3. Intro con il monogramma AP, una sola volta per visita
 *   4. Header che si stacca dal contenuto quando scorri
 *
 * Chi ha attivato "riduci movimento" nel sistema vede tutto subito, senza animazioni.
 */
(function () {
  const root = document.documentElement;
  const motionOK = window.matchMedia("(prefers-reduced-motion: no-preference)").matches
    && "IntersectionObserver" in window;

  if (motionOK) root.classList.add("motion");

  // Intro monogramma: solo alla prima pagina della visita (sessionStorage), mai con "riduci movimento".
  let showIntro = false;
  try {
    showIntro = motionOK && !sessionStorage.getItem("auris_intro_seen");
  } catch (e) {}
  if (showIntro) root.classList.add("intro-pending");

  const base = location.pathname.includes("/en/") ? "../" : "";

  /* ---- 3. Intro monogramma ---------------------------------------------- */
  function runIntro() {
    // Segnata come vista solo qui: se la pagina reindirizza (IT -> EN) l'intro passa alla pagina successiva.
    try { sessionStorage.setItem("auris_intro_seen", "1"); } catch (e) {}
    const overlay = document.createElement("div");
    overlay.className = "intro";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="intro-mark">
        <svg class="intro-ring" viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" pathLength="1"/></svg>
        <img src="${base}img/brand/logo-ap-monogram.png" alt="" width="120" height="120">
      </div>
      <span class="intro-word">Auri's Lab</span>`;
    document.body.appendChild(overlay);
    root.classList.remove("intro-pending");

    const finish = () => {
      if (!overlay.isConnected) return;
      overlay.classList.add("is-leaving");
      overlay.addEventListener("transitionend", () => overlay.remove(), { once: true });
      setTimeout(() => overlay.remove(), 900); // rete di sicurezza
    };
    overlay.addEventListener("click", finish);
    setTimeout(finish, 1700);
  }

  /* ---- 2. Filo sotto i titoli -------------------------------------------- */
  const THREAD_SVG = `<svg viewBox="0 0 160 16" preserveAspectRatio="none"><path pathLength="1" d="M2 9 C 20 3, 36 14, 56 8 S 72 3, 78 8 c 3 5 -6 8 -7 3 c -1 -5 8 -7 12 -2 S 92 13, 106 9 S 134 3, 158 8"/></svg>`;

  function addThreads() {
    const heads = document.querySelectorAll(
      ".section-head > h1, .section-head > h2, .hero-copy > h1, .about-copy > h1, " +
      ".section .container[style*='text-align:center'] > h2, .section[style*='text-align:center'] .container > h2, .related h2"
    );
    heads.forEach((h) => {
      if (h.nextElementSibling && h.nextElementSibling.classList.contains("thread")) return;
      const span = document.createElement("span");
      span.className = "thread";
      span.setAttribute("aria-hidden", "true");
      span.innerHTML = THREAD_SVG;
      const centered = getComputedStyle(h).textAlign === "center" || h.closest(".center");
      if (centered) span.classList.add("thread--center");
      h.insertAdjacentElement("afterend", span);
    });
  }

  /* ---- 1. Comparsa allo scroll --------------------------------------------- */
  const REVEAL_SELECTORS = [
    ".hero-copy > *", ".hero-media",
    ".section-head > *", ".thread",
    ".brief-item", ".product-card", ".value-item", ".contact-card",
    ".quote-block", ".about-copy > *", ".about-media",
    ".faq-item", ".custom-form", ".related-head",
    ".section .container[style*='text-align:center'] > *",
    ".section[style*='text-align:center'] .container > *",
    ".product-gallery", ".product-info"
  ].join(",");

  let observer = null;

  function tag(scope) {
    if (!observer) return;
    scope.querySelectorAll(REVEAL_SELECTORS).forEach((el) => {
      if (el.hasAttribute("data-reveal") || el.closest(".intro, dialog, .admin-body")) return;
      // Ritardo a cascata: posizione tra i fratelli che si rivelano insieme.
      const siblings = Array.from(el.parentElement.children).filter((c) => c.matches(REVEAL_SELECTORS));
      el.style.setProperty("--i", Math.min(siblings.indexOf(el), 6));
      el.setAttribute("data-reveal", "");
      observer.observe(el);
    });
  }

  function initReveal() {
    if (!motionOK) return;
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    tag(document);

    // Le card prodotto arrivano dopo (da Supabase): le rivela appena vengono inserite.
    new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => { if (n.nodeType === 1) tag(n.parentElement || n); });
      }
      addThreads();
    }).observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
  }

  /* ---- 4. Header al scroll ---------------------------------------------- */
  function initHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body.classList.contains("admin-body")) return;
    addThreads();
    initReveal();
    initHeader();
    if (showIntro) runIntro();
  });

})();
