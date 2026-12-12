const CATEGORY_ICONS = {
  "All": "🌐",
  "Movies & Shows": "🎬",
  "Anime": "⚡",
  "Manga": "📖",
  "Live TV & Sports": "📺",
  "Paid": "💎",
  "Apps": "📱",
  "Games": "🎮"
};

let activeCategory = "All";
let searchQuery = "";

const categoryListEl = document.getElementById("categoryList");
const directoryContainerEl = document.getElementById("directoryContainer");
const searchInputEl = document.getElementById("searchInput");
const clearSearchEl = document.getElementById("clearSearch");
const currentCategoryTitleEl = document.getElementById("currentCategoryTitle");
const filteredCountEl = document.getElementById("filteredCount");
const totalSitesStatEl = document.getElementById("totalSitesStat");

function init() {
  totalSitesStatEl.textContent = SITES_DATA.length + "+";
  renderSidebar();
  renderDirectory();
  setupEvents();
}

function renderSidebar() {
  const categories = ["All", ...new Set(SITES_DATA.map(s => s.category))];
  document.getElementById("categoryCountBadge").textContent = categories.length - 1;

  categoryListEl.innerHTML = categories.map(cat => {
    const count = cat === "All"
      ? SITES_DATA.length
      : SITES_DATA.filter(s => s.category === cat).length;

    return `
      <li class="category-item ${activeCategory === cat ? "active" : ""}" onclick="selectCategory('${cat}')">
        <span>${CATEGORY_ICONS[cat] || "📁"} ${cat}</span>
        <span class="cat-badge">${count}</span>
      </li>
    `;
  }).join("");
}

function selectCategory(cat) {
  activeCategory = cat;
  renderSidebar();
  renderDirectory();
}

function scrollToDirectory(cat) {
  selectCategory(cat);
  document.getElementById("directory").scrollIntoView({ behavior: "smooth" });
}

function renderDirectory() {
  const query = searchQuery.toLowerCase().trim();

  const filtered = SITES_DATA.filter(site => {
    const matchesCat = activeCategory === "All" || site.category === activeCategory;
    const matchesQuery =
      site.name.toLowerCase().includes(query) ||
      site.domain.toLowerCase().includes(query) ||
      site.category.toLowerCase().includes(query) ||
      site.badges.some(b => b.toLowerCase().includes(query));
    return matchesCat && matchesQuery;
  });

  currentCategoryTitleEl.textContent = activeCategory === "All" ? "All Categories" : activeCategory;
  filteredCountEl.textContent = filtered.length;

  if (filtered.length === 0) {
    directoryContainerEl.innerHTML = `<p style="color:#9896b0; padding:30px 0;">No websites found matching "${searchQuery}".</p>`;
    return;
  }

  const grouped = {};
  filtered.forEach(site => {
    if (!grouped[site.category]) grouped[site.category] = [];
    grouped[site.category].push(site);
  });

  directoryContainerEl.innerHTML = Object.keys(grouped).map(cat => `
    <div class="category-section">
      <div class="section-heading">
        <span>${CATEGORY_ICONS[cat] || "📁"} ${cat}</span>
        <span class="cat-badge">${grouped[cat].length}</span>
      </div>
      <div class="cards-grid">
        ${grouped[cat].map(site => createCardHTML(site)).join("")}
      </div>
    </div>
  `).join("");
}

function createCardHTML(site) {
  const badgesHTML = site.badges.map(b => {
    const cls = b.toLowerCase();
    return `<span class="badge badge-${cls}">${b}</span>`;
  }).join("");

  const faviconUrl = `https://www.google.com/s2/favicons?domain=${site.domain}&sz=64`;

  return `
    <a href="${site.url}" target="_blank" rel="noopener noreferrer nofollow" class="site-card">
      <div class="card-badges">${badgesHTML}</div>
      <div class="card-title" style="color: ${site.color || '#ffffff'}">
        <img src="${faviconUrl}" alt="" class="card-favicon" loading="lazy" onerror="this.style.display='none'"/>
        <span>${site.name}</span>
      </div>
      <div class="card-domain">🌐 ${site.domain}</div>
    </a>
  `;
}

function setupEvents() {
  searchInputEl.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    clearSearchEl.style.display = searchQuery ? "block" : "none";
    renderDirectory();
  });

  clearSearchEl.addEventListener("click", () => {
    searchInputEl.value = "";
    searchQuery = "";
    clearSearchEl.style.display = "none";
    renderDirectory();
  });

  // Theme Switcher
  const themeToggle = document.getElementById("themeToggle");
  const themeName = document.getElementById("themeName");
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("theme-midnight");
    themeName.textContent = document.body.classList.contains("theme-midnight") ? "Midnight" : "Cosmic";
  });

  // Modal Controls
  const modal = document.getElementById("requestModal");
  const openBtns = ["openRequestBtn", "heroRequestBtn", "footerRequestBtn"];
  openBtns.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", (e) => {
      e.preventDefault();
      modal.style.display = "grid";
    });
  });

  document.getElementById("closeModalBtn").addEventListener("click", () => {
    modal.style.display = "none";
  });

  document.getElementById("requestForm").addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("reqSuccess").style.display = "block";
    setTimeout(() => {
      modal.style.display = "none";
      document.getElementById("reqSuccess").style.display = "none";
      e.target.reset();
    }, 1800);
  });

  // Back to top
  const backBtn = document.getElementById("backToTop");
  window.addEventListener("scroll", () => {
    backBtn.style.display = window.scrollY > 300 ? "block" : "none";
  });
  backBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

init();
