/*
 * Auri's Lab — caricamento e rendering dei prodotti da Supabase (tabella "products").
 * Il sito resta statico (nessun server/build): il client supabase-js gira nel browser,
 * la sicurezza è garantita da una policy RLS che lascia leggere alla chiave pubblica
 * solo le righe con pubblicato = true (le bozze si vedono solo dal pannello admin,
 * autenticato). I campi testuali sono bilingue ({it, en}); la lingua attiva si legge
 * da <html lang>. Le immagini sono URL assoluti di Supabase Storage.
 */

const LANG = document.documentElement.lang === "en" ? "en" : "it";
// Riusa il client gia' creato da js/admin.js quando questo file viene incluso
// nel pannello admin (per l'anteprima) — evita due istanze GoTrueClient sulla stessa pagina.
const supabaseClient = window.supabaseClient || supabase.createClient(
  "https://ktoxehrtcmkbkpawdfvb.supabase.co",
  "sb_publishable_MATBwj-ILmgTy3gL_zcIGg_oqtyrssv"
);
window.supabaseClient = supabaseClient;

const UI = {
  it: {
    loadingCatalog: "Caricamento catalogo…",
    catalogUnavailable: "Catalogo non disponibile al momento. Scrivici su WhatsApp per l'elenco completo.",
    noResults: "Nessuna borsa disponibile in questo momento. Torna presto, oppure scrivici su WhatsApp per sapere quando arriva il prossimo pezzo.",
    productUnavailable: "Catalogo non disponibile",
    productUnavailableHint: "Riprova più tardi, oppure scrivici su WhatsApp.",
    notFoundTitle: "Borsa non trovata",
    notFoundHint: "Il prodotto che cerchi non è più disponibile o il link non è corretto.",
    backToCatalog: "Torna al catalogo",
    catalogLabel: "Catalogo",
    waCta: "Scrivi su WhatsApp",
    waCtaProduct: "Scrivi su WhatsApp per questa borsa",
    materials: "Materiali",
    dimensions: "Dimensioni",
    leadTime: "Tempo di realizzazione",
    available: "Disponibile",
    onOrder: "Su ordinazione",
    statusAvailable: "Disponibile ora, pronta per la spedizione.",
    statusOnOrder: (leadTime) => `Su ordinazione${leadTime ? ` — tempo di realizzazione stimato: ${leadTime}` : ""}.`,
    waAvailable: (nome) => `Ciao! Sono interessata alla borsa ${nome}, ho visto che è disponibile. È ancora in vendita?`,
    waOnOrder: (nome) => `Ciao! Sono interessata alla borsa ${nome} su ordinazione. Potreste darmi maggiori informazioni?`,
    favAdd: (nome) => `Aggiungi ${nome} ai preferiti`,
    favRemove: (nome) => `Togli ${nome} dai preferiti`,
    favEmpty: "Non hai ancora preferiti. Tocca il cuore su una borsa per salvarla qui.",
    favBarText: (n) => `${n === 1 ? "1 borsa salvata" : `${n} borse salvate`} nei preferiti.`,
    favBarCta: "Chiedi info su tutte",
    waFavs: (names) => `Ciao! Ho salvato queste borse tra i preferiti sul sito di Auri's Lab:\n${names.map((n) => `• ${n}`).join("\n")}\nPotreste darmi informazioni su disponibilità e prezzi?`,
    allCategories: "Tutte le categorie",
    sortLabel: "Ordina",
    sortFeatured: "In evidenza",
    sortAvailable: "Disponibili prima",
    sortPriceAsc: "Prezzo crescente",
    sortPriceDesc: "Prezzo decrescente",
    sortName: "Nome A–Z",
    resultCount: (n) => (n === 1 ? "1 borsa" : `${n} borse`),
    share: "Condividi",
    shareCopied: "Link copiato!",
    shareText: (nome) => `Guarda la borsa ${nome} di Auri's Lab`,
    customize: "Richiedila su misura",
    zoom: "Ingrandisci foto",
    related: "Potrebbe piacerti anche",
    relatedEyebrow: "Altre borse",
    photo: (i, n) => `Foto ${i} di ${n}`,
    close: "Chiudi",
    prev: "Foto precedente",
    next: "Foto successiva",
    bag: "Borsa",
  },
  en: {
    loadingCatalog: "Loading catalog…",
    catalogUnavailable: "The catalog isn't available right now. Message us on WhatsApp for the full list.",
    noResults: "No bags available right now. Check back soon, or message us on WhatsApp to know when the next piece arrives.",
    productUnavailable: "Catalog unavailable",
    productUnavailableHint: "Please try again later, or message us on WhatsApp.",
    notFoundTitle: "Bag not found",
    notFoundHint: "The product you're looking for is no longer available, or the link is incorrect.",
    backToCatalog: "Back to the catalog",
    catalogLabel: "Catalog",
    waCta: "Message on WhatsApp",
    waCtaProduct: "Message on WhatsApp about this bag",
    materials: "Materials",
    dimensions: "Dimensions",
    leadTime: "Production time",
    available: "Available",
    onOrder: "Made to order",
    statusAvailable: "Available now, ready to ship.",
    statusOnOrder: (leadTime) => `Made to order${leadTime ? ` — estimated production time: ${leadTime}` : ""}.`,
    waAvailable: (nome) => `Hi! I'm interested in the ${nome} bag, I saw it's available. Is it still for sale?`,
    waOnOrder: (nome) => `Hi! I'm interested in the ${nome} bag, made to order. Could you give me more information?`,
    favAdd: (nome) => `Add ${nome} to favourites`,
    favRemove: (nome) => `Remove ${nome} from favourites`,
    favEmpty: "No favourites yet. Tap the heart on a bag to save it here.",
    favBarText: (n) => `${n === 1 ? "1 bag" : `${n} bags`} saved in your favourites.`,
    favBarCta: "Ask about all of them",
    waFavs: (names) => `Hi! I saved these bags as favourites on the Auri's Lab website:\n${names.map((n) => `• ${n}`).join("\n")}\nCould you tell me about availability and prices?`,
    allCategories: "All categories",
    sortLabel: "Sort",
    sortFeatured: "Featured",
    sortAvailable: "Available first",
    sortPriceAsc: "Price: low to high",
    sortPriceDesc: "Price: high to low",
    sortName: "Name A–Z",
    resultCount: (n) => (n === 1 ? "1 bag" : `${n} bags`),
    share: "Share",
    shareCopied: "Link copied!",
    shareText: (nome) => `Take a look at the ${nome} bag by Auri's Lab`,
    customize: "Request it made to measure",
    zoom: "Enlarge photo",
    related: "You might also like",
    relatedEyebrow: "More bags",
    photo: (i, n) => `Photo ${i} of ${n}`,
    close: "Close",
    prev: "Previous photo",
    next: "Next photo",
    bag: "Bag",
  },
};

const t = UI[LANG];

function loc(field) {
  return field && typeof field === "object" ? field[LANG] : field;
}

/** Escape minimo per testo inserito dentro attributi HTML. */
function attr(str) {
  return String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

const HEART_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>`;

// Il catalogo viene letto una sola volta per pagina, anche se lo usano piu' sezioni.
let productsPromise = null;
async function loadProducts() {
  if (!productsPromise) {
    productsPromise = supabaseClient
      .from("products")
      .select("*")
      .eq("pubblicato", true)
      .order("ordine", { ascending: true })
      .then(({ data, error }) => {
        if (error) throw error;
        return data;
      });
    productsPromise.catch(() => { productsPromise = null; });
  }
  return productsPromise;
}

function waMessageFor(product) {
  return product.stato === "disponibile" ? t.waAvailable(product.nome) : t.waOnOrder(product.nome);
}

function statusBadge(product) {
  return product.stato === "disponibile"
    ? `<span class="badge badge--available">${t.available}</span>`
    : `<span class="badge badge--order">${t.onOrder}</span>`;
}

/** Prezzo numerico da "€120", "€ 95,50"... (null se e' "su richiesta" o simili). */
function priceValue(product) {
  const m = String(loc(product.prezzo_display) || "").replace(/\./g, "").replace(",", ".").match(/\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

/* ---- Preferiti (salvati solo sul dispositivo, in localStorage) ----------- */
const Favs = {
  key: "auris_favs",
  get() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch (e) { return []; }
  },
  has(id) { return this.get().includes(id); },
  toggle(id) {
    const list = this.get();
    const i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    try { localStorage.setItem(this.key, JSON.stringify(list)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("auris:favs"));
    return i === -1;
  },
};

function favButtonHTML(product, extraClass = "") {
  const on = Favs.has(product.id);
  return `<button type="button" class="fav-btn ${extraClass}" data-fav="${attr(product.id)}" data-fav-name="${attr(product.nome)}"
    aria-pressed="${on}" aria-label="${attr(on ? t.favRemove(product.nome) : t.favAdd(product.nome))}">${HEART_SVG}</button>`;
}

function syncFavButtons() {
  document.querySelectorAll("[data-fav]").forEach((btn) => {
    const on = Favs.has(btn.dataset.fav);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? t.favRemove(btn.dataset.favName) : t.favAdd(btn.dataset.favName));
  });
  const count = Favs.get().length;
  document.querySelectorAll(".nav-fav").forEach((link) => {
    link.classList.toggle("has-items", count > 0);
    const badge = link.querySelector(".nav-fav-count");
    if (badge) badge.textContent = String(count);
  });
}

function initFavs() {
  // Cuore in header (visibile solo quando ci sono preferiti), inserito prima del bottone WhatsApp.
  const cta = document.querySelector(".nav-cta");
  if (cta && !cta.querySelector(".nav-fav")) {
    const link = document.createElement("a");
    link.className = "nav-fav";
    link.href = "catalogo.html?vista=preferiti";
    link.setAttribute("aria-label", LANG === "en" ? "Your favourites" : "I tuoi preferiti");
    link.innerHTML = `${HEART_SVG}<span class="nav-fav-count"></span>`;
    cta.insertBefore(link, cta.querySelector(".btn"));
  }
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-fav]");
    if (!btn) return;
    e.preventDefault();
    const added = Favs.toggle(btn.dataset.fav);
    if (added) {
      btn.classList.remove("pop");
      void btn.offsetWidth;
      btn.classList.add("pop");
    }
  });
  document.addEventListener("auris:favs", syncFavButtons);
  window.addEventListener("storage", (e) => { if (e.key === Favs.key) syncFavButtons(); });
  syncFavButtons();
}

/* ---- Card prodotto ------------------------------------------------------- */
function productCardHTML(product) {
  const categoria = loc(product.categoria);
  const images = product.immagini || [];
  const href = `prodotto.html?id=${encodeURIComponent(product.id)}`;
  return `
    <article class="product-card">
      <div class="product-card-media">
        <a href="${href}" tabindex="-1" aria-hidden="true">
          ${statusBadge(product)}
          <img src="${images[0] || ""}" alt="${attr(`${t.bag} ${product.nome}, ${categoria}`)}" loading="lazy" width="400" height="500">
          ${images[1] ? `<img class="card-img-alt" src="${images[1]}" alt="" loading="lazy" width="400" height="500">` : ""}
        </a>
        ${favButtonHTML(product)}
      </div>
      <div class="product-card-body">
        <span class="category">${categoria}</span>
        <h3><a href="${href}">${product.nome}</a></h3>
        <p>${loc(product.descrizione_breve)}</p>
        <div class="product-card-footer">
          <span class="price">${loc(product.prezzo_display)}</span>
          <a class="btn btn-primary" data-wa-link data-wa-message="${attr(waMessageFor(product))}">
            ${t.waCta}
          </a>
        </div>
      </div>
    </article>
  `;
}

/* ---- Home: anteprima prodotti ------------------------------------------ */
async function initHomePreview() {
  const mount = document.getElementById("home-products");
  if (!mount) return;
  try {
    const products = await loadProducts();
    const preview = products.slice(0, 4);
    mount.innerHTML = preview.map(productCardHTML).join("");
    wireContactLinks(mount);
    syncFavButtons();
  } catch (err) {
    mount.innerHTML = `<p class="empty-state">${t.catalogUnavailable}</p>`;
  }
}

/* ---- Catalogo: griglia completa, filtri, categorie, ordinamento, preferiti ---- */
async function initCatalogPage() {
  const mount = document.getElementById("catalog-grid");
  if (!mount) return;

  let products = [];
  try {
    products = await loadProducts();
  } catch (err) {
    mount.innerHTML = `<p class="empty-state">${t.catalogUnavailable}</p>`;
    return;
  }

  const params = new URLSearchParams(location.search);
  const state = {
    filter: params.get("vista") === "preferiti" ? "favs" : "all",
    category: params.get("categoria") || "",
    sort: "featured",
  };

  const filterButtons = document.querySelectorAll(".filter-bar .filter-btn");
  const chipRow = document.getElementById("category-chips");
  const sortSelect = document.getElementById("catalog-sort");
  const countEl = document.getElementById("result-count");
  const favBar = document.getElementById("fav-bar");

  // Chip categoria generate dai dati: compaiono da sole quando si aggiunge una categoria nuova.
  const categories = [...new Set(products.map((p) => loc(p.categoria)).filter(Boolean))];
  if (chipRow && categories.length > 1) {
    chipRow.innerHTML = [`<button type="button" class="filter-btn" data-category="">${t.allCategories}</button>`]
      .concat(categories.map((c) => `<button type="button" class="filter-btn" data-category="${attr(c)}">${c}</button>`))
      .join("");
  }

  if (sortSelect) {
    sortSelect.innerHTML = [
      ["featured", t.sortFeatured], ["available", t.sortAvailable],
      ["price-asc", t.sortPriceAsc], ["price-desc", t.sortPriceDesc], ["name", t.sortName],
    ].map(([v, label]) => `<option value="${v}">${label}</option>`).join("");
    sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; render(); });
  }

  function sorted(list) {
    const out = list.slice();
    const byPrice = (dir) => (a, b) => {
      const pa = priceValue(a), pb = priceValue(b);
      if (pa === null) return 1;
      if (pb === null) return -1;
      return (pa - pb) * dir;
    };
    if (state.sort === "available") out.sort((a, b) => (a.stato === "disponibile" ? 0 : 1) - (b.stato === "disponibile" ? 0 : 1));
    if (state.sort === "price-asc") out.sort(byPrice(1));
    if (state.sort === "price-desc") out.sort(byPrice(-1));
    if (state.sort === "name") out.sort((a, b) => a.nome.localeCompare(b.nome, LANG));
    return out;
  }

  function render() {
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === state.filter)));
    if (chipRow) chipRow.querySelectorAll("[data-category]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.category === state.category)));

    const favIds = Favs.get();
    let list = products;
    if (state.filter === "available") list = list.filter((p) => p.stato === "disponibile");
    if (state.filter === "favs") list = list.filter((p) => favIds.includes(p.id));
    if (state.category) list = list.filter((p) => loc(p.categoria) === state.category);
    list = sorted(list);

    const favNav = document.querySelector('.filter-btn[data-filter="favs"] .fav-count');
    const favProducts = products.filter((p) => favIds.includes(p.id));
    if (favNav) favNav.textContent = favProducts.length ? ` (${favProducts.length})` : "";

    if (favBar) {
      favBar.hidden = !(state.filter === "favs" && favProducts.length);
      if (!favBar.hidden) {
        favBar.querySelector(".fav-bar-text").textContent = t.favBarText(favProducts.length);
        const wa = favBar.querySelector("[data-wa-link]");
        wa.setAttribute("data-wa-message", t.waFavs(favProducts.map((p) => p.nome)));
        wireContactLinks(favBar);
      }
    }

    if (countEl) countEl.textContent = t.resultCount(list.length);

    if (list.length === 0) {
      mount.innerHTML = `<p class="empty-state">${state.filter === "favs" ? t.favEmpty : t.noResults}</p>`;
      return;
    }
    mount.innerHTML = list.map(productCardHTML).join("");
    wireContactLinks(mount);
  }

  filterButtons.forEach((btn) => btn.addEventListener("click", () => { state.filter = btn.dataset.filter; render(); }));
  if (chipRow) chipRow.addEventListener("click", (e) => {
    const b = e.target.closest("[data-category]");
    if (!b) return;
    state.category = b.dataset.category;
    render();
  });
  // In vista preferiti, togliere un cuore aggiorna subito la griglia.
  document.addEventListener("auris:favs", () => render());

  render();
}

/* ---- Pagina prodotto singola --------------------------------------------- */
function specRow(label, value) {
  if (!value) return "";
  return `<tr><th>${label}</th><td>${value}</td></tr>`;
}

const ZOOM_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6"/></svg>`;
const SHARE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8 15.8 6.2M8.2 13.2l7.6 4.6"/></svg>`;

/**
 * Costruisce il markup della scheda prodotto completa (breadcrumb + galleria + info).
 * Estratta a parte perché il pannello admin la riusa per l'anteprima live, così
 * anteprima e pagina pubblica sono garantite identiche.
 */
function productDetailHTML(product) {
  const categoria = loc(product.categoria);
  const images = product.immagini && product.immagini.length ? product.immagini : [];
  const statusText = product.stato === "disponibile"
    ? t.statusAvailable
    : t.statusOnOrder(loc(product.tempo_realizzazione));

  return `
    <div class="breadcrumb">
      <a href="catalogo.html">${t.catalogLabel}</a> / <span>${product.nome}</span>
    </div>
    <div class="product-detail">
      <div class="product-gallery">
        <div class="gallery-main" role="button" tabindex="0" aria-label="${attr(t.zoom)}">
          <img id="gallery-main-img" src="${images[0] || ""}" alt="${attr(`${t.bag} ${product.nome}, ${categoria}`)}" width="400" height="500" data-index="0">
          <span class="gallery-zoom-hint" aria-hidden="true">${ZOOM_SVG}</span>
        </div>
        <div class="gallery-thumbs" role="tablist" aria-label="${LANG === "en" ? "More product photos" : "Altre foto del prodotto"}">
          ${images.map((src, i) => `
            <button type="button" role="tab" aria-current="${i === 0 ? "true" : "false"}" data-src="${src}" data-index="${i}" aria-label="${attr(`${t.photo(i + 1, images.length)} – ${product.nome}`)}">
              <img src="${src}" alt="" loading="lazy" width="72" height="90">
            </button>
          `).join("")}
        </div>
      </div>
      <div class="product-info">
        <span class="category">${categoria}</span>
        <div class="product-title-row">
          <h1>${product.nome}</h1>
          ${favButtonHTML(product, "fav-btn--inline")}
        </div>
        <p class="price">${loc(product.prezzo_display)}</p>
        <div class="status-line">${statusBadge(product)} <span>${statusText}</span></div>
        <p class="product-description">${loc(product.descrizione_estesa)}</p>
        <table class="spec-table">
          ${specRow(t.materials, loc(product.materiali))}
          ${specRow(t.dimensions, loc(product.dimensioni))}
          ${specRow(t.leadTime, loc(product.tempo_realizzazione))}
        </table>
        <a class="btn btn-primary btn-block" data-wa-link data-wa-message="${attr(waMessageFor(product))}">
          ${t.waCtaProduct}
        </a>
        <div class="product-actions">
          <a class="btn btn-outline" href="contatti.html?modello=${encodeURIComponent(product.id)}#su-misura">${t.customize}</a>
          <button type="button" class="btn btn-outline" data-share>${SHARE_SVG}${t.share}</button>
        </div>
        <p class="share-feedback" aria-live="polite"></p>
      </div>
    </div>
  `;
}

/** Galleria: cambio foto da miniature, swipe da telefono, apertura a schermo intero. */
function wireProductGallery(mount, product) {
  const thumbs = mount.querySelectorAll(".gallery-thumbs button");
  // Il pannello admin chiama questa funzione senza product: le foto si leggono dalle miniature.
  const images = (product && product.immagini) || Array.from(thumbs).map((b) => b.dataset.src);
  const name = (product && product.nome) || "";
  const main = mount.querySelector(".gallery-main");
  const mainImg = mount.querySelector("#gallery-main-img");
  if (!mainImg) return;

  function show(i) {
    if (!images.length) return;
    const idx = (i + images.length) % images.length;
    thumbs.forEach((b) => b.setAttribute("aria-current", String(Number(b.dataset.index) === idx)));
    if (Number(mainImg.dataset.index) === idx) return;
    mainImg.classList.add("is-swapping");
    setTimeout(() => {
      mainImg.src = images[idx];
      mainImg.dataset.index = String(idx);
      mainImg.classList.remove("is-swapping");
    }, document.documentElement.classList.contains("motion") ? 180 : 0);
  }

  thumbs.forEach((btn) => btn.addEventListener("click", () => show(Number(btn.dataset.index))));

  // Swipe orizzontale sulla foto principale.
  let startX = null, swiped = false;
  main.addEventListener("pointerdown", (e) => { startX = e.clientX; swiped = false; });
  main.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 45 && images.length > 1) {
      swiped = true;
      show(Number(mainImg.dataset.index) + (dx < 0 ? 1 : -1));
    }
  });

  const open = () => { if (!swiped) openLightbox(images, Number(mainImg.dataset.index), name); };
  main.addEventListener("click", open);
  main.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(images, Number(mainImg.dataset.index), name); }
  });
}

/* ---- Lightbox: foto a schermo intero con zoom, frecce, tastiera e swipe ---- */
let lightbox = null;
function openLightbox(images, start, name) {
  if (!images.length) return;
  if (!lightbox) {
    lightbox = document.createElement("dialog");
    lightbox.className = "lightbox";
    lightbox.setAttribute("closedby", "any");
    lightbox.innerHTML = `
      <div class="lightbox-stage"><img alt=""></div>
      <button type="button" class="lightbox-prev" aria-label="${attr(t.prev)}">‹</button>
      <button type="button" class="lightbox-next" aria-label="${attr(t.next)}">›</button>
      <form method="dialog"><button class="lightbox-close" aria-label="${attr(t.close)}" autofocus>×</button></form>
      <p class="lightbox-count" aria-live="polite"></p>`;
    document.body.appendChild(lightbox);

    const img = lightbox.querySelector(".lightbox-stage img");
    const stage = lightbox.querySelector(".lightbox-stage");
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => lightbox.go(-1));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => lightbox.go(1));
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") lightbox.go(-1);
      if (e.key === "ArrowRight") lightbox.go(1);
    });

    // Zoom: clic/tap sulla foto ingrandisce nel punto toccato; trascinando si sposta.
    let sx = null, sy = null, moved = false;
    stage.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; moved = false; });
    stage.addEventListener("pointermove", (e) => {
      if (sx === null || !img.classList.contains("is-zoomed")) return;
      const r = img.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      moved = true;
    });
    stage.addEventListener("pointerup", (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if (!img.classList.contains("is-zoomed") && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        lightbox.go(dx < 0 ? 1 : -1);
        return;
      }
      if (e.target === img && !moved) {
        const r = img.getBoundingClientRect();
        img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
        img.classList.toggle("is-zoomed");
      } else if (e.target === stage && !moved) {
        lightbox.close();
      }
    });

    lightbox.render = () => {
      const { images: list, index, name: n } = lightbox.state;
      img.classList.remove("is-zoomed");
      img.src = list[index];
      img.alt = `${t.bag} ${n} – ${t.photo(index + 1, list.length)}`;
      lightbox.querySelector(".lightbox-count").textContent = list.length > 1 ? t.photo(index + 1, list.length) : "";
      lightbox.querySelectorAll(".lightbox-prev, .lightbox-next").forEach((b) => { b.hidden = list.length < 2; });
    };
    lightbox.go = (d) => {
      const s = lightbox.state;
      s.index = (s.index + d + s.images.length) % s.images.length;
      lightbox.render();
    };

    // Chiusura con clic fuori dove "closedby" non e' supportato (Safari).
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });
    }
  }
  lightbox.state = { images, index: start || 0, name };
  lightbox.setAttribute("aria-label", name);
  lightbox.render();
  lightbox.showModal();
}

/** Condivisione: menu nativo del telefono, altrimenti copia il link. */
function wireShare(mount, product) {
  const btn = mount.querySelector("[data-share]");
  const feedback = mount.querySelector(".share-feedback");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    const data = { title: `${product.nome} — Auri's Lab`, text: t.shareText(product.nome), url: location.href };
    if (navigator.share) {
      try { await navigator.share(data); } catch (e) {}
      return;
    }
    try {
      await navigator.clipboard.writeText(location.href);
      feedback.textContent = t.shareCopied;
      setTimeout(() => { feedback.textContent = ""; }, 2500);
    } catch (e) {
      window.prompt("Link", location.href);
    }
  });
}

/** Dati strutturati schema.org/Product: Google capisce nome, foto, prezzo e disponibilita'. */
function injectProductSchema(product) {
  const price = priceValue(product);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.nome,
    image: product.immagini || [],
    description: loc(product.descrizione_estesa) || loc(product.descrizione_breve),
    category: loc(product.categoria),
    material: loc(product.materiali) || undefined,
    brand: { "@type": "Brand", name: "Auri's Lab" },
  };
  if (price !== null) {
    schema.offers = {
      "@type": "Offer",
      price: price.toFixed(2),
      priceCurrency: "EUR",
      url: location.href,
      availability: product.stato === "disponibile" ? "https://schema.org/InStock" : "https://schema.org/MadeToOrder",
      itemCondition: "https://schema.org/NewCondition",
    };
  }
  const el = document.createElement("script");
  el.type = "application/ld+json";
  el.textContent = JSON.stringify(schema);
  document.head.appendChild(el);
}

/** "Potrebbe piacerti anche": prima la stessa categoria, poi le altre, massimo 4. */
function renderRelated(mount, product, products) {
  const others = products.filter((p) => p.id !== product.id);
  if (!others.length) return;
  const cat = loc(product.categoria);
  const pick = others.filter((p) => loc(p.categoria) === cat)
    .concat(others.filter((p) => loc(p.categoria) !== cat))
    .slice(0, 4);
  const section = document.createElement("section");
  section.className = "related";
  section.innerHTML = `
    <div class="section-head related-head">
      <span class="eyebrow">${t.relatedEyebrow}</span>
      <h2>${t.related}</h2>
    </div>
    <div class="product-grid">${pick.map(productCardHTML).join("")}</div>`;
  mount.appendChild(section);
  wireContactLinks(section);
}

async function initProductPage() {
  const mount = document.getElementById("product-detail");
  if (!mount) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  let products = [];
  try {
    products = await loadProducts();
  } catch (err) {
    mount.innerHTML = `<div class="product-not-found"><h1>${t.productUnavailable}</h1><p class="lede">${t.productUnavailableHint}</p></div>`;
    return;
  }

  const product = products.find((p) => p.id === id);

  if (!product) {
    mount.innerHTML = `
      <div class="product-not-found">
        <h1>${t.notFoundTitle}</h1>
        <p class="lede">${t.notFoundHint}</p>
        <a href="catalogo.html" class="btn btn-primary" style="margin-top:20px;">${t.backToCatalog}</a>
      </div>`;
    return;
  }

  document.title = `${product.nome} — Auri's Lab`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", `${product.nome}: ${loc(product.descrizione_breve)}`);

  mount.innerHTML = productDetailHTML(product);
  wireContactLinks(mount);
  wireProductGallery(mount, product);
  wireShare(mount, product);
  injectProductSchema(product);
  renderRelated(mount, product, products);
  syncFavButtons();
}

/* ---- Richiesta su misura guidata (contatti) ------------------------------- */
async function initCustomRequest() {
  const form = document.getElementById("custom-form");
  if (!form) return;
  const modelSelect = form.querySelector("#cr-model");
  const typeSelect = form.querySelector("#cr-type");
  const preview = form.querySelector(".msg-preview");
  const L = LANG === "en"
    ? { intro: "Hi! I'd like a made-to-measure bag from Auri's Lab.", model: "Reference model", type: "Type", colors: "Colours", size: "Size", when: "Needed by", notes: "Notes", name: "Name", subject: "Made-to-measure request" }
    : { intro: "Ciao! Vorrei una borsa su misura di Auri's Lab.", model: "Modello di riferimento", type: "Tipo", colors: "Colori", size: "Misura", when: "Per quando", notes: "Note", name: "Nome", subject: "Richiesta su misura" };

  // Modelli e tipi presi dal catalogo reale, cosi' non ci sono opzioni inventate.
  try {
    const products = await loadProducts();
    products.forEach((p) => {
      const o = document.createElement("option");
      o.value = p.id;
      o.textContent = `${p.nome} — ${loc(p.categoria)}`;
      o.dataset.name = p.nome;
      o.dataset.category = loc(p.categoria);
      modelSelect.appendChild(o);
    });
    [...new Set(products.map((p) => loc(p.categoria)).filter(Boolean))].forEach((c) => {
      const o = document.createElement("option");
      o.value = c;
      o.textContent = c;
      typeSelect.insertBefore(o, typeSelect.lastElementChild);
    });
  } catch (e) { /* senza catalogo restano le opzioni libere */ }

  const preset = new URLSearchParams(location.search).get("modello");
  if (preset && modelSelect.querySelector(`option[value="${CSS.escape(preset)}"]`)) {
    modelSelect.value = preset;
    const opt = modelSelect.selectedOptions[0];
    if (opt && opt.dataset.category) typeSelect.value = opt.dataset.category;
  }

  modelSelect.addEventListener("change", () => {
    const opt = modelSelect.selectedOptions[0];
    if (opt && opt.dataset.category) typeSelect.value = opt.dataset.category;
    update();
  });

  function message() {
    const v = (id) => form.querySelector(id).value.trim();
    const opt = modelSelect.selectedOptions[0];
    const lines = [L.intro];
    if (opt && opt.dataset.name) lines.push(`${L.model}: ${opt.dataset.name}`);
    if (typeSelect.value) lines.push(`${L.type}: ${typeSelect.selectedOptions[0].textContent}`);
    if (v("#cr-colors")) lines.push(`${L.colors}: ${v("#cr-colors")}`);
    if (v("#cr-size")) lines.push(`${L.size}: ${v("#cr-size")}`);
    if (v("#cr-when")) lines.push(`${L.when}: ${v("#cr-when")}`);
    if (v("#cr-notes")) lines.push(`${L.notes}: ${v("#cr-notes")}`);
    if (v("#cr-name")) lines.push(`${L.name}: ${v("#cr-name")}`);
    return lines.join("\n");
  }

  function update() { preview.textContent = message(); }
  form.addEventListener("input", update);
  update();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const via = e.submitter && e.submitter.value;
    if (via === "email") {
      location.href = `mailto:${AURIS_CONFIG.email}?subject=${encodeURIComponent(L.subject)}&body=${encodeURIComponent(message())}`;
    } else {
      window.open(buildWhatsAppLink(message()), "_blank", "noopener");
    }
  });

  if (preset && location.hash === "#su-misura") {
    form.querySelector("#cr-colors").focus({ preventScroll: true });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Il pannello admin include questo file solo per l'anteprima: niente funzioni pubbliche li'.
  if (document.body.classList.contains("admin-body")) return;
  initFavs();
  initHomePreview();
  initCatalogPage();
  initProductPage();
  initCustomRequest();
});
