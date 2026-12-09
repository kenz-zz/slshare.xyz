/* ==========================================================================
   slshare.xyz — Core Application Logic (v2.1)
   ========================================================================== */

const DEFAULT_AVATAR = "https://tr.rbxcdn.com/30DAY-AvatarHeadshot-Default-Png/150/150/AvatarHeadshot/Png/noFilter";
const MAX_THUMBS = 10;

const STORAGE_KEYS = {
  POSTS: "slshare_posts_v2",
  USER: "slshare_user_v2",
  THEME: "slshare_theme_v2",
  LIKES: "slshare_likes_v2",
  DISLIKES: "slshare_dislikes_v2",
  FAVS: "slshare_favs_v2",
  COMMENTS: "slshare_comments_v2"
};

/* Dual-State SVG Icon Helper (Outline vs Solid) */
function renderDualIcon(type, isSolid) {
  const s = isSolid;
  if (type === "like") {
    return s
      ? `<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M2 20h2c.55 0 1-.45 1-1v-9c0-.55-.45-1-1-1H2v11zm19.83-7.12c.11-.25.17-.52.17-.8V11c0-1.1-.9-2-2-2h-5.5l.92-4.65c.05-.22.02-.46-.08-.66-.23-.45-.52-.86-.88-1.22L14 2 7.59 8.41C7.21 8.79 7 9.3 7 9.83v7.84C7 18.95 8.05 20 9.34 20h8.11c.7 0 1.36-.37 1.72-.97l2.66-6.15z"/></svg>`
      : `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>`;
  }
  if (type === "dislike") {
    return s
      ? `<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M22 4h-2c-.55 0-1 .45-1 1v9c0 .55.45 1 1 1h2V4zM2.17 11.12c-.11.25-.17.52-.17.8V13c0 1.1.9 2 2 2h5.5l-.92 4.65c-.05.22-.02.46.08.66.23.45.52.86.88 1.22L10 22l6.41-6.41c.38-.38.59-.89.59-1.42V6.34C17 5.05 15.95 4 14.66 4h-8.1c-.71 0-1.36.37-1.72.97l-2.67 6.15z"/></svg>`
      : `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>`;
  }
  if (type === "fav") {
    return s
      ? `<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/></svg>`
      : `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`;
  }
  if (type === "comment") {
    return s
      ? `<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`
      : `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
  }
  if (type === "share") {
    return s
      ? `<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg>`
      : `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;
  }
  return "";
}

function makeSvgThumb(title, bg1, bg2, badge) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="960" height="540" fill="url(#g)"/>
    <circle cx="820" cy="110" r="170" fill="rgba(255,255,255,0.06)"/>
    <circle cx="140" cy="460" r="190" fill="rgba(59,130,246,0.12)"/>
    <rect x="56" y="56" width="160" height="40" rx="12" fill="rgba(255,255,255,0.14)"/>
    <text x="136" y="82" fill="#fff" font-family="sans-serif" font-weight="800" font-size="18" text-anchor="middle">${badge}</text>
    <text x="56" y="290" fill="#ffffff" font-family="sans-serif" font-weight="800" font-size="44">${title}</text>
    <text x="56" y="340" fill="rgba(255,255,255,0.72)" font-family="monospace" font-size="22">slshare.xyz · Roblox Creator Resource</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

const SAMPLE_POSTS = [
  {
    id: "post_shiftlock_v3",
    title: "Smooth Mobile + PC Shiftlock & Wallhop Flick",
    category: "Script",
    author: "Kenzzzz_RBLX",
    createdAt: "Dec 9, 2026",
    views: 428,
    likes: 64,
    dislikes: 2,
    tags: ["#shiftlock", "#obby", "#studiolite"],
    description: "Drop-in LocalScript with smooth camera offset tweening, mobile touch toggle, keyboard F flick, and gamepad ButtonY support.",
    thumbs: [
      makeSvgThumb("Smooth Shiftlock v3", "#1e3a8a", "#090d16", "SCRIPT"),
      makeSvgThumb("Wallhop Flick Engine", "#0f766e", "#081214", "PREVIEW 2"),
      makeSvgThumb("Mobile + PC Keybinds", "#4338ca", "#0b0a1a", "PREVIEW 3")
    ],
    scripts: [
      {
        name: "ShiftlockController.client.lua",
        code: `local Players = game:GetService("Players")\nlocal TweenService = game:GetService("TweenService")\nlocal UIS = game:GetService("UserInputService")\n\nlocal player = Players.LocalPlayer\nlocal enabled = false\n\nlocal function toggleShiftlock()\n\tenabled = not enabled\n\tprint("Shiftlock state:", enabled)\nend\n\nUIS.InputBegan:Connect(function(input, gp)\n\tif gp then return end\n\tif input.KeyCode == Enum.KeyCode.F then\n\t\ttoggleShiftlock()\n\tend\nend)`
      }
    ],
    assets: [
      { label: "Lock Crosshair Icon", value: "rbxassetid://13984720194" },
      { label: "Click SFX", value: "rbxassetid://9118823104" }
    ],
    tutorial: "https://youtube.com",
    website: ""
  },
  {
    id: "post_liquidglass_ui",
    title: "LiquidGlass Dark HUD & Hotbar UI Pack",
    category: "UI Kit",
    author: "Kenzzzz_RBLX",
    createdAt: "Dec 8, 2026",
    views: 319,
    likes: 51,
    dislikes: 1,
    tags: ["#guikeren", "#uikit", "#hud"],
    description: "Clean rounded frames (#121214 / #212227) with UIStroke gradients and animated TweenService hover springs.",
    thumbs: [
      makeSvgThumb("LiquidGlass HUD Kit", "#312e81", "#09090b", "UI KIT"),
      makeSvgThumb("Inventory Drag & Drop", "#1d4ed8", "#0a0f1c", "SLIDE 2")
    ],
    scripts: [
      {
        name: "SpringButton.lua",
        code: `local TweenService = game:GetService("TweenService")\nlocal function bindSpring(btn)\n\tbtn.MouseButton1Down:Connect(function()\n\t\tTweenService:Create(btn, TweenInfo.new(0.12), {Size = UDim2.fromScale(0.94, 0.94)}):Play()\n\tend)\nend`
      }
    ],
    assets: [
      { label: "Backpack Icon", value: "rbxassetid://14029384711" }
    ],
    tutorial: "",
    website: "https://slshare.xyz"
  },
  {
    id: "post_obby_sfx",
    title: "Essential Obby & Wallhop SFX AssetID Bundle",
    category: "AssetID",
    author: "AlvaroDev",
    createdAt: "Dec 7, 2026",
    views: 205,
    likes: 33,
    dislikes: 0,
    tags: ["#sfx", "#obby", "#assetid"],
    description: "Verified crisp sound effects for jump pads, checkpoints, double jumps, and stage clear fanfare.",
    thumbs: [
      makeSvgThumb("Obby SFX Collection", "#065f46", "#071310", "ASSETID")
    ],
    scripts: [],
    assets: [
      { label: "Double Jump Whoosh", value: "rbxassetid://6042053626" },
      { label: "Checkpoint Chime", value: "rbxassetid://4612375233" },
      { label: "Button Pop", value: "rbxassetid://6895079853" }
    ],
    tutorial: "",
    website: ""
  }
];

function getJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn("Storage quota warning:", e);
  }
}

function getUser() {
  return getJSON(STORAGE_KEYS.USER, {
    name: "Guest_Builder",
    username: "guest_builder",
    bio: "Building Roblox scripts & UI kits.",
    link: "",
    avatar: DEFAULT_AVATAR,
    banner: ""
  });
}

function getPosts() {
  let posts = getJSON(STORAGE_KEYS.POSTS, null);
  if (!posts || !Array.isArray(posts) || posts.length === 0) {
    posts = SAMPLE_POSTS;
    setJSON(STORAGE_KEYS.POSTS, posts);
  }
  return posts;
}

function savePosts(posts) {
  setJSON(STORAGE_KEYS.POSTS, posts);
}

function showToast(msg) {
  const el = document.getElementById("toastMsg");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTimeAgo(ts) {
  const diff = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

/* ==========================================================================
   Theme, Navbar, Burger Menu & Notifications
   ========================================================================== */
function initChrome() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "dark";
  if (savedTheme === "light") document.body.classList.add("light-theme");

  const updateThemeBadge = () => {
    const isLight = document.body.classList.contains("light-theme");
    const badge = document.getElementById("themeLabelBadge");
    if (badge) badge.textContent = isLight ? "Light" : "Dark";
  };
  updateThemeBadge();

  const user = getUser();
  const menuAvatar = document.getElementById("menuAvatar");
  const menuUsername = document.getElementById("menuUsername");
  if (menuAvatar) menuAvatar.src = user.avatar || DEFAULT_AVATAR;
  if (menuUsername) menuUsername.textContent = user.name || "Guest_Builder";

  const themeBtn = document.getElementById("themeToggleMenuBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      document.body.classList.toggle("light-theme");
      const isLight = document.body.classList.contains("light-theme");
      localStorage.setItem(STORAGE_KEYS.THEME, isLight ? "light" : "dark");
      updateThemeBadge();
    });
  }

  const burgerBtn = document.getElementById("burgerBtn");
  const burgerMenu = document.getElementById("burgerMenu");
  if (burgerBtn && burgerMenu) {
    burgerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      burgerMenu.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
      if (!burgerMenu.contains(e.target) && !burgerBtn.contains(e.target)) {
        burgerMenu.classList.remove("open");
      }
    });
  }

  const notifOpenBtn = document.getElementById("notifOpenBtn");
  const notifModal = document.getElementById("notifModal");
  const closeNotifBtn = document.getElementById("closeNotifBtn");
  if (notifOpenBtn && notifModal) {
    notifOpenBtn.addEventListener("click", () => {
      if (burgerMenu) burgerMenu.classList.remove("open");
      notifModal.classList.add("open");
    });
    if (closeNotifBtn) closeNotifBtn.addEventListener("click", () => notifModal.classList.remove("open"));
    notifModal.addEventListener("click", (e) => {
      if (e.target === notifModal) notifModal.classList.remove("open");
    });
  }

  const openSearchBtn = document.getElementById("openSearchBtn");
  const closeSearchBtn = document.getElementById("closeSearchBtn");
  const mainNavbar = document.getElementById("mainNavbar");
  const searchInput = document.getElementById("searchInput");
  if (openSearchBtn && mainNavbar) {
    openSearchBtn.addEventListener("click", () => {
      mainNavbar.classList.add("search-active");
      if (searchInput) setTimeout(() => searchInput.focus(), 60);
    });
  }
  if (closeSearchBtn && mainNavbar) {
    closeSearchBtn.addEventListener("click", () => {
      mainNavbar.classList.remove("search-active");
      if (searchInput) {
        searchInput.value = "";
        searchInput.dispatchEvent(new Event("input"));
      }
    });
  }
}

/* ==========================================================================
   Real Smooth Track-Based Carousel (No Dark/Light Flash, Rounded Corners)
   ========================================================================== */
function buildCarouselHTML(thumbs, postId, clickableToPost) {
  const list = (thumbs && thumbs.length ? thumbs : [makeSvgThumb("slshare.xyz", "#1e293b", "#09090b", "POST")]).slice(0, MAX_THUMBS);
  const slides = list
    .map(
      (src, i) => `
      <div class="thumb-slide" data-slide-idx="${i}">
        <img src="${src}" alt="Thumbnail ${i + 1}" loading="lazy" />
      </div>`
    )
    .join("");

  const controls =
    list.length > 1
      ? `
      <button type="button" class="thumb-nav-btn thumb-prev" aria-label="Previous"><i data-lucide="chevron-left" size="16"></i></button>
      <button type="button" class="thumb-nav-btn thumb-next" aria-label="Next"><i data-lucide="chevron-right" size="16"></i></button>
      <div class="thumb-dots">
        ${list.map((_, i) => `<span class="thumb-dot ${i === 0 ? "active" : ""}" data-dot="${i}"></span>`).join("")}
      </div>`
      : "";

  return `
    <div class="thumb-carousel" data-count="${list.length}" data-post-id="${postId}" data-link-post="${clickableToPost ? "1" : "0"}">
      <div class="thumb-track">${slides}</div>
      ${controls}
    </div>
  `;
}

function attachCarouselGestures(rootEl, onImageTap) {
  rootEl.querySelectorAll(".thumb-carousel").forEach((carousel) => {
    const track = carousel.querySelector(".thumb-track");
    const count = parseInt(carousel.dataset.count || "1", 10);
    const dots = carousel.querySelectorAll(".thumb-dot");
    const prevBtn = carousel.querySelector(".thumb-prev");
    const nextBtn = carousel.querySelector(".thumb-next");
    const linkPost = carousel.dataset.linkPost === "1";
    const postId = carousel.dataset.postId;

    let idx = 0;
    let startX = 0;
    let deltaX = 0;
    let isDragging = false;
    let moved = false;

    const goTo = (targetIdx, animate = true) => {
      idx = Math.max(0, Math.min(count - 1, targetIdx));
      track.style.transition = animate ? "transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
      track.style.transform = `translate3d(${-idx * 100}%, 0, 0)`;
      dots.forEach((d, i) => d.classList.toggle("active", i === idx));
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        goTo(idx - 1, true);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        goTo(idx + 1, true);
      });
    }

    carousel.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".thumb-nav-btn")) return;
      isDragging = true;
      moved = false;
      startX = e.clientX;
      deltaX = 0;
      track.style.transition = "none";
      carousel.setPointerCapture(e.pointerId);
    });

    carousel.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      deltaX = e.clientX - startX;
      if (Math.abs(deltaX) > 6) moved = true;
      if (count <= 1) return;
      const width = carousel.offsetWidth || 1;
      let pct = (deltaX / width) * 100;
      if ((idx === 0 && pct > 0) || (idx === count - 1 && pct < 0)) {
        pct *= 0.28; // natural edge resistance
      }
      track.style.transform = `translate3d(${-idx * 100 + pct}%, 0, 0)`;
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        carousel.releasePointerCapture(e.pointerId);
      } catch {}

      if (count > 1 && Math.abs(deltaX) > 38) {
        if (deltaX < 0 && idx < count - 1) goTo(idx + 1, true);
        else if (deltaX > 0 && idx > 0) goTo(idx - 1, true);
        else goTo(idx, true);
      } else {
        goTo(idx, true);
        if (!moved) {
          if (linkPost && postId) {
            window.location.href = `post.html?id=${encodeURIComponent(postId)}`;
          } else if (onImageTap) {
            const img = carousel.querySelectorAll(".thumb-slide img")[idx];
            if (img) onImageTap(img.src);
          }
        }
      }
    };

    carousel.addEventListener("pointerup", endDrag);
    carousel.addEventListener("pointercancel", endDrag);
  });
}

/* ==========================================================================
   Homepage (index.html) — YouTube-style Sliding Filter Bar + Grid
   ========================================================================== */
function initHomePage() {
  const postGrid = document.getElementById("postGrid");
  const filterBar = document.getElementById("filterBar");
  const searchInput = document.getElementById("searchInput");
  if (!postGrid || !filterBar) return;

  let activeCat = "ALL";
  let query = "";

  // Desktop mouse drag-to-scroll support for filter chips (touch works natively)
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let draggedChip = false;

  filterBar.addEventListener("mousedown", (e) => {
    isDown = true;
    draggedChip = false;
    filterBar.classList.add("dragging");
    startX = e.pageX - filterBar.offsetLeft;
    scrollLeft = filterBar.scrollLeft;
  });
  window.addEventListener("mouseup", () => {
    isDown = false;
    filterBar.classList.remove("dragging");
  });
  filterBar.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - filterBar.offsetLeft;
    const walk = (x - startX) * 1.4;
    if (Math.abs(walk) > 5) draggedChip = true;
    filterBar.scrollLeft = scrollLeft - walk;
  });

  filterBar.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (draggedChip) return;
      filterBar.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeCat = chip.dataset.cat || "ALL";
      chip.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      renderGrid();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      query = searchInput.value.trim().toLowerCase();
      renderGrid();
    });
  }

  function renderGrid() {
    const posts = getPosts();
    const filtered = posts.filter((p) => {
      const catOk = activeCat === "ALL" || p.category === activeCat;
      if (!catOk) return false;
      if (!query) return true;
      const hay = [
        p.title,
        p.category,
        p.author,
        p.description,
        ...(p.tags || []),
        ...(p.scripts || []).map((s) => s.name + " " + s.code),
        ...(p.assets || []).map((a) => a.label + " " + a.value)
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(query);
    });

    if (filtered.length === 0) {
      postGrid.innerHTML = `<div class="section-card" style="grid-column:1/-1; text-align:center; padding:32px 16px;">
        <div style="font-weight:800; font-size:0.95rem;">No posts found</div>
        <div style="font-size:0.78rem; color:var(--text-secondary); margin-top:4px;">Try another category or keyword.</div>
      </div>`;
      return;
    }

    postGrid.innerHTML = filtered
      .map(
        (p) => `
      <article class="post-card">
        ${buildCarouselHTML(p.thumbs, p.id, true)}
        <a href="post.html?id=${encodeURIComponent(p.id)}" class="card-body">
          <div class="badge-row">
            <span class="cat-badge">${escapeHTML(p.category)}</span>
            ${(p.tags || [])
              .slice(0, 3)
              .map((t) => `<span class="tag-pill">${escapeHTML(t)}</span>`)
              .join("")}
          </div>
          <h2 class="card-title">${escapeHTML(p.title)}</h2>
          <div class="card-meta">
            <span>@${escapeHTML(p.author)} · ${escapeHTML(p.createdAt)}</span>
            <span>${p.likes || 0} likes · ${p.views || 0} views</span>
          </div>
        </a>
      </article>`
      )
      .join("");

    if (window.lucide) lucide.createIcons();
    attachCarouselGestures(postGrid);
  }

  renderGrid();
}

/* ==========================================================================
   Post Detail Page (post.html) & Full Featured Comment Drawer
   ========================================================================== */
function initPostPage() {
  const detailView = document.getElementById("postDetailView");
  if (!detailView) return;

  const params = new URLSearchParams(window.location.search);
  const posts = getPosts();
  const postId = params.get("id") || (posts[0] && posts[0].id);
  const postIndex = posts.findIndex((p) => p.id === postId);

  if (postIndex === -1) {
    detailView.innerHTML = `<div style="text-align:center; padding:30px;">Post not found. <a href="index.html" style="color:var(--accent);">Go Home</a></div>`;
    return;
  }

  const post = posts[postIndex];
  post.views = (post.views || 0) + 1;
  savePosts(posts);

  const currentUser = getUser();
  const isPostCreator = (currentUser.name || "").toLowerCase() === (post.author || "").toLowerCase();

  let likedMap = getJSON(STORAGE_KEYS.LIKES, {});
  let dislikedMap = getJSON(STORAGE_KEYS.DISLIKES, {});
  let favMap = getJSON(STORAGE_KEYS.FAVS, {});

  function getCommentsStore() {
    const all = getJSON(STORAGE_KEYS.COMMENTS, {});
    if (!all[post.id]) {
      all[post.id] = [
        {
          id: "c_seed_1",
          author: post.author,
          avatar: DEFAULT_AVATAR,
          isCreator: true,
          text: "Drop any bug reports or mobile device feedback below!",
          image: "",
          createdAt: Date.now() - 3600 * 1000 * 5,
          likes: 14,
          dislikes: 0,
          likedByMe: false,
          dislikedByMe: false,
          replies: [
            {
              id: "r_seed_1",
              author: "Kenzz_Mobile",
              avatar: DEFAULT_AVATAR,
              isCreator: false,
              replyTo: post.author,
              text: "Tested on Redmi Android, super smooth 60fps!",
              image: "",
              createdAt: Date.now() - 3600 * 1000 * 2,
              likes: 5,
              dislikes: 0,
              likedByMe: false,
              dislikedByMe: false
            }
          ]
        }
      ];
      setJSON(STORAGE_KEYS.COMMENTS, all);
    }
    return all;
  }

  function saveCommentsForPost(list) {
    const all = getJSON(STORAGE_KEYS.COMMENTS, {});
    all[post.id] = list;
    setJSON(STORAGE_KEYS.COMMENTS, all);
  }

  function countTotalComments(list) {
    return list.reduce((sum, c) => sum + 1 + (c.replies ? c.replies.length : 0), 0);
  }

  function renderDetail() {
    const isLiked = !!likedMap[post.id];
    const isDisliked = !!dislikedMap[post.id];
    const isFav = !!favMap[post.id];
    const commentCount = countTotalComments(getCommentsStore()[post.id] || []);

    const scriptsHTML = (post.scripts || []).length
      ? `<div class="section-card">
          <div class="section-heading">Script</div>
          ${post.scripts
            .map(
              (sc, i) => `
            <div class="code-block-wrap">
              <div class="code-header">
                <span>${escapeHTML(sc.name || `Script_${i + 1}.lua`)}</span>
                <button type="button" class="copy-mini-btn" data-copy-text="${escapeHTML(sc.code)}" title="Copy script" aria-label="Copy script">
                  <i data-lucide="copy" size="14"></i>
                  <span class="copy-label">Copied</span>
                </button>
              </div>
              <pre class="code-pre"><code>${escapeHTML(sc.code)}</code></pre>
            </div>`
            )
            .join("")}
        </div>`
      : "";

    const assetsHTML = (post.assets || []).length
      ? `<div class="section-card">
          <div class="section-heading">AssetID</div>
          ${post.assets
            .map(
              (as) => `
            <div class="asset-row">
              <div style="min-width:0;">
                <div style="font-size:0.78rem; font-weight:700;">${escapeHTML(as.label)}</div>
                <div class="mono" style="font-size:0.77rem; color:var(--text-secondary); overflow:hidden; text-overflow:ellipsis;">${escapeHTML(as.value)}</div>
              </div>
              <button type="button" class="copy-mini-btn" data-copy-text="${escapeHTML(as.value)}" title="Copy ID" aria-label="Copy ID">
                <i data-lucide="copy" size="14"></i>
                <span class="copy-label">Copied</span>
              </button>
            </div>`
            )
            .join("")}
        </div>`
      : "";

    const linksHTML =
      post.website || post.tutorial
        ? `<div class="section-card">
            <div class="section-heading">Links</div>
            ${post.website ? `<a href="${escapeHTML(post.website)}" target="_blank" rel="noopener" class="ext-link-btn"><i data-lucide="globe" size="15"></i> Website</a>` : ""}
            ${post.tutorial ? `<a href="${escapeHTML(post.tutorial)}" target="_blank" rel="noopener" class="ext-link-btn"><i data-lucide="play-circle" size="15"></i> Tutorial</a>` : ""}
          </div>`
        : "";

    detailView.innerHTML = `
      <div class="detail-carousel-box">
        ${buildCarouselHTML(post.thumbs, post.id, false)}
      </div>

      <div class="badge-row">
        <span class="cat-badge">${escapeHTML(post.category)}</span>
        ${(post.tags || []).map((t) => `<span class="tag-pill">${escapeHTML(t)}</span>`).join("")}
      </div>

      <h1 class="detail-title">${escapeHTML(post.title)}</h1>
      <div class="detail-submeta">
        <span>@${escapeHTML(post.author)}</span>
        <span>·</span>
        <span>${escapeHTML(post.createdAt)}</span>
        <span>·</span>
        <span><i data-lucide="eye" size="13" style="vertical-align:-2px;"></i> ${post.views}</span>
      </div>

      <!-- Split Action Row: Left (Unified Like/Dislike, Comments, Favorite) | Right (Share, 3-Dots) -->
      <div class="action-bar-split">
        <div class="action-group-left">
          <div class="like-dislike-pill">
            <button type="button" class="ld-seg-btn ${isLiked ? "active" : ""}" id="postLikeBtn" aria-label="Like">
              ${renderDualIcon("like", isLiked)}
              <span>${post.likes || 0}</span>
            </button>
            <div class="ld-divider"></div>
            <button type="button" class="ld-seg-btn ${isDisliked ? "active" : ""}" id="postDislikeBtn" aria-label="Dislike">
              ${renderDualIcon("dislike", isDisliked)}
            </button>
          </div>

          <button type="button" class="pill-action-btn" id="openCommentDrawerBtn" aria-label="Comments">
            ${renderDualIcon("comment", false)}
            <span>${commentCount}</span>
          </button>

          <button type="button" class="pill-action-btn icon-only ${isFav ? "active" : ""}" id="postFavBtn" aria-label="Favorite">
            ${renderDualIcon("fav", isFav)}
          </button>
        </div>

        <div class="action-group-right">
          <button type="button" class="pill-action-btn icon-only" id="postShareBtn" aria-label="Share">
            ${renderDualIcon("share", false)}
          </button>

          <button type="button" class="pill-action-btn icon-only" id="postMoreBtn" aria-label="More options">
            <i data-lucide="more-vertical" size="16"></i>
          </button>

          <div class="dropdown-popover" id="postMoreDropdown">
            <button type="button" class="dropdown-opt" id="reportPostOpt">
              <i data-lucide="flag" size="15"></i> Report post
            </button>
            ${
              isPostCreator
                ? `<button type="button" class="dropdown-opt danger" id="deletePostOpt">
                    <i data-lucide="trash-2" size="15"></i> Delete post
                  </button>`
                : ""
            }
          </div>
        </div>
      </div>

      ${
        post.description
          ? `<div class="section-card">
              <div class="section-heading">Description</div>
              <p style="font-size:0.88rem; line-height:1.58; white-space:pre-wrap;">${escapeHTML(post.description)}</p>
            </div>`
          : ""
      }

      ${scriptsHTML}
      ${assetsHTML}
      ${linksHTML}
    `;

    if (window.lucide) lucide.createIcons();

    // Lightbox on thumbnail tap
    const lightbox = document.getElementById("thumbLightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const closeLightboxBtn = document.getElementById("closeLightboxBtn");
    attachCarouselGestures(detailView, (src) => {
      if (lightbox && lightboxImg) {
        lightboxImg.src = src;
        lightbox.classList.add("open");
      }
    });
    if (closeLightboxBtn && lightbox) {
      closeLightboxBtn.onclick = () => lightbox.classList.remove("open");
      lightbox.onclick = (e) => {
        if (e.target === lightbox) lightbox.classList.remove("open");
      };
    }

    // Animated square-to-pill copy buttons
    detailView.querySelectorAll(".copy-mini-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.getAttribute("data-copy-text") || "";
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        btn.classList.add("copied");
        clearTimeout(btn.__copyTimer);
        btn.__copyTimer = setTimeout(() => btn.classList.remove("copied"), 1500);
      });
    });

    // Like & Dislike toggle
    document.getElementById("postLikeBtn").onclick = () => {
      if (likedMap[post.id]) {
        delete likedMap[post.id];
        post.likes = Math.max(0, (post.likes || 1) - 1);
      } else {
        likedMap[post.id] = true;
        post.likes = (post.likes || 0) + 1;
        if (dislikedMap[post.id]) {
          delete dislikedMap[post.id];
          post.dislikes = Math.max(0, (post.dislikes || 1) - 1);
        }
      }
      setJSON(STORAGE_KEYS.LIKES, likedMap);
      setJSON(STORAGE_KEYS.DISLIKES, dislikedMap);
      savePosts(posts);
      renderDetail();
    };

    document.getElementById("postDislikeBtn").onclick = () => {
      if (dislikedMap[post.id]) {
        delete dislikedMap[post.id];
        post.dislikes = Math.max(0, (post.dislikes || 1) - 1);
      } else {
        dislikedMap[post.id] = true;
        post.dislikes = (post.dislikes || 0) + 1;
        if (likedMap[post.id]) {
          delete likedMap[post.id];
          post.likes = Math.max(0, (post.likes || 1) - 1);
        }
      }
      setJSON(STORAGE_KEYS.LIKES, likedMap);
      setJSON(STORAGE_KEYS.DISLIKES, dislikedMap);
      savePosts(posts);
      renderDetail();
    };

    // Favorite toggle
    document.getElementById("postFavBtn").onclick = () => {
      if (favMap[post.id]) delete favMap[post.id];
      else favMap[post.id] = true;
      setJSON(STORAGE_KEYS.FAVS, favMap);
      renderDetail();
    };

    // Web Share API (navigator.share)
    document.getElementById("postShareBtn").onclick = async () => {
      const shareData = {
        title: post.title,
        text: `${post.title} — slshare.xyz`,
        url: window.location.href
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
        } catch {}
      } else {
        try {
          await navigator.clipboard.writeText(window.location.href);
          showToast("Link copied to clipboard");
        } catch {}
      }
    };

    // 3-Dots Dropdown
    const postMoreBtn = document.getElementById("postMoreBtn");
    const postMoreDropdown = document.getElementById("postMoreDropdown");
    postMoreBtn.onclick = (e) => {
      e.stopPropagation();
      postMoreDropdown.classList.toggle("open");
    };
    document.addEventListener(
      "click",
      () => {
        if (postMoreDropdown) postMoreDropdown.classList.remove("open");
      },
      { once: true }
    );

    document.getElementById("reportPostOpt").onclick = () => {
      postMoreDropdown.classList.remove("open");
      showToast("Post reported. Thank you!");
    };

    const delOpt = document.getElementById("deletePostOpt");
    if (delOpt) {
      delOpt.onclick = () => {
        const updated = getPosts().filter((p) => p.id !== post.id);
        savePosts(updated);
        window.location.href = "index.html";
      };
    }

    // Open Comment Drawer
    document.getElementById("openCommentDrawerBtn").onclick = () => openCommentDrawer();
  }

  /* ========================================================================
     Comment Drawer System (Responsive Orientation, Smooth Drag & Dynamic Blur,
     Dynamic Filter Dropdown, Threaded Replies, Single Image & Quick Emojis)
     ======================================================================== */
  const drawer = document.getElementById("commentDrawer");
  const backdrop = document.getElementById("commentBackdrop");
  const dragZone = document.getElementById("commentDragZone");
  const closeCommentBtn = document.getElementById("closeCommentBtn");
  const commentListBody = document.getElementById("commentListBody");
  const commentDrawerTitle = document.getElementById("commentDrawerTitle");
  const commentFilterBtn = document.getElementById("commentFilterBtn");
  const commentFilterLabel = document.getElementById("commentFilterLabel");
  const commentFilterDropdown = document.getElementById("commentFilterDropdown");

  const commentForm = document.getElementById("commentForm");
  const commentInput = document.getElementById("commentInput");
  const composerUserAvatar = document.getElementById("composerUserAvatar");
  const commentAttachBtn = document.getElementById("commentAttachBtn");
  const commentImageFile = document.getElementById("commentImageFile");
  const commentImgPreviewWrap = document.getElementById("commentImgPreviewWrap");
  const commentImgPreview = document.getElementById("commentImgPreview");
  const removeCommentImgBtn = document.getElementById("removeCommentImgBtn");
  const replyBanner = document.getElementById("replyBanner");
  const replyBannerText = document.getElementById("replyBannerText");
  const cancelReplyBtn = document.getElementById("cancelReplyBtn");

  if (composerUserAvatar) composerUserAvatar.src = currentUser.avatar || DEFAULT_AVATAR;

  let currentSort = "top"; // top | newest | with_image | with_creator
  let expandedReplies = {};
  let replyTarget = null; // { parentId, replyToAuthor }
  let pendingImageBase64 = "";

  // Screen orientation check: if Screen Y < Screen X (landscape/desktop), place on right side
  function syncDrawerOrientation() {
    if (!drawer) return;
    const isSide = window.innerHeight < window.innerWidth;
    drawer.classList.toggle("side-mode", isSide);
  }
  syncDrawerOrientation();
  window.addEventListener("resize", syncDrawerOrientation);

  function openCommentDrawer() {
    syncDrawerOrientation();
    drawer.style.transform = "";
    backdrop.style.opacity = "";
    backdrop.style.backdropFilter = "";
    backdrop.style.webkitBackdropFilter = "";
    backdrop.classList.add("open");
    drawer.classList.add("open");
    renderComments();
  }

  function closeCommentDrawer() {
    drawer.classList.remove("dragging");
    drawer.style.transform = "";
    backdrop.style.opacity = "";
    backdrop.style.backdropFilter = "";
    backdrop.style.webkitBackdropFilter = "";
    drawer.classList.remove("open");
    backdrop.classList.remove("open");
    if (commentFilterDropdown) commentFilterDropdown.classList.remove("open");
  }

  closeCommentBtn.addEventListener("click", closeCommentDrawer);
  backdrop.addEventListener("click", closeCommentDrawer);

  // Smooth GPU-accelerated drag gesture for Comment Drawer + progressive backdrop blur fade
  let cDragging = false;
  let cStartPos = 0;
  let cDelta = 0;

  dragZone.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || e.target.closest(".comment-filter-wrap")) return;
    cDragging = true;
    const isSide = drawer.classList.contains("side-mode");
    cStartPos = isSide ? e.clientX : e.clientY;
    cDelta = 0;
    drawer.classList.add("dragging");
    dragZone.setPointerCapture(e.pointerId);
  });

  dragZone.addEventListener("pointermove", (e) => {
    if (!cDragging) return;
    const isSide = drawer.classList.contains("side-mode");
    const rawDelta = (isSide ? e.clientX : e.clientY) - cStartPos;
    cDelta = Math.max(0, rawDelta);
    const maxDim = isSide ? drawer.offsetWidth || 400 : drawer.offsetHeight || 500;
    const progress = Math.min(1, cDelta / maxDim);

    if (isSide) {
      drawer.style.transform = `translate3d(${cDelta}px, 0, 0)`;
    } else {
      drawer.style.transform = `translate3d(0, ${cDelta}px, 0)`;
    }

    const blurPx = (1 - progress) * 8;
    backdrop.style.opacity = String(1 - progress * 0.85);
    backdrop.style.backdropFilter = `blur(${blurPx.toFixed(1)}px)`;
    backdrop.style.webkitBackdropFilter = `blur(${blurPx.toFixed(1)}px)`;
  });

  const endCommentDrag = (e) => {
    if (!cDragging) return;
    cDragging = false;
    drawer.classList.remove("dragging");
    try {
      dragZone.releasePointerCapture(e.pointerId);
    } catch {}

    const isSide = drawer.classList.contains("side-mode");
    const threshold = (isSide ? drawer.offsetWidth : drawer.offsetHeight) * 0.28;
    if (cDelta > threshold) {
      closeCommentDrawer();
    } else {
      drawer.style.transform = "";
      backdrop.style.opacity = "";
      backdrop.style.backdropFilter = "";
      backdrop.style.webkitBackdropFilter = "";
    }
  };

  dragZone.addEventListener("pointerup", endCommentDrag);
  dragZone.addEventListener("pointercancel", endCommentDrag);

  // Filter Dropdown (English labels + dynamic visibility based on comment contents)
  function buildFilterOptions(list) {
    const hasImages = list.some(
      (c) => !!c.image || (c.replies && c.replies.some((r) => !!r.image))
    );
    const hasCreator = list.some(
      (c) => !!c.isCreator || (c.replies && c.replies.some((r) => !!r.isCreator))
    );

    const opts = [
      { key: "top", label: "Top" },
      { key: "newest", label: "Newest" }
    ];
    if (hasImages) opts.push({ key: "with_image", label: "With images" });
    if (hasCreator) opts.push({ key: "with_creator", label: "Creator replied" });

    if (!opts.some((o) => o.key === currentSort)) {
      currentSort = "top";
    }
    const activeObj = opts.find((o) => o.key === currentSort) || opts[0];
    commentFilterLabel.textContent = activeObj.label;

    commentFilterDropdown.innerHTML = opts
      .map(
        (o) => `
      <button type="button" class="filter-drop-item ${o.key === currentSort ? "active" : ""}" data-sort="${o.key}">
        <span>${o.label}</span>
        ${o.key === currentSort ? `<i data-lucide="check" size="13"></i>` : ""}
      </button>`
      )
      .join("");

    commentFilterDropdown.querySelectorAll(".filter-drop-item").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        currentSort = btn.dataset.sort;
        commentFilterDropdown.classList.remove("open");
        renderComments();
      });
    });
  }

  commentFilterBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    commentFilterDropdown.classList.toggle("open");
  });

  // Single Image Attachment in Comment Box
  commentAttachBtn.addEventListener("click", () => commentImageFile.click());
  commentImageFile.addEventListener("change", () => {
    const file = commentImageFile.files && commentImageFile.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      pendingImageBase64 = reader.result;
      commentImgPreview.src = pendingImageBase64;
      commentImgPreviewWrap.style.display = "inline-block";
    };
    reader.readAsDataURL(file);
  });

  removeCommentImgBtn.addEventListener("click", () => {
    pendingImageBase64 = "";
    commentImageFile.value = "";
    commentImgPreviewWrap.style.display = "none";
  });

  // Quick Emoji Bar below input
  document.querySelectorAll("#emojiQuickBar .emoji-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      commentInput.value += btn.textContent;
      commentInput.focus();
    });
  });

  // Reply Banner state
  function setReplyTarget(parentId, replyToAuthor) {
    replyTarget = { parentId, replyToAuthor };
    replyBannerText.textContent = `Replying to @${replyToAuthor}`;
    replyBanner.style.display = "flex";
    commentInput.focus();
  }

  cancelReplyBtn.addEventListener("click", () => {
    replyTarget = null;
    replyBanner.style.display = "none";
  });

  // Submit Comment or Reply
  commentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = commentInput.value.trim();
    if (!text && !pendingImageBase64) return;

    const all = getCommentsStore();
    const list = all[post.id] || [];
    const me = getUser();
    const creatorFlag = (me.name || "").toLowerCase() === (post.author || "").toLowerCase();

    if (replyTarget) {
      const parent = list.find((c) => c.id === replyTarget.parentId);
      if (parent) {
        parent.replies = parent.replies || [];
        parent.replies.push({
          id: "rep_" + Date.now(),
          author: me.name || "Guest_Builder",
          avatar: me.avatar || DEFAULT_AVATAR,
          isCreator: creatorFlag,
          replyTo: replyTarget.replyToAuthor,
          text,
          image: pendingImageBase64,
          createdAt: Date.now(),
          likes: 0,
          dislikes: 0,
          likedByMe: false,
          dislikedByMe: false
        });
        expandedReplies[parent.id] = true;
      }
      replyTarget = null;
      replyBanner.style.display = "none";
    } else {
      list.unshift({
        id: "cmt_" + Date.now(),
        author: me.name || "Guest_Builder",
        avatar: me.avatar || DEFAULT_AVATAR,
        isCreator: creatorFlag,
        text,
        image: pendingImageBase64,
        createdAt: Date.now(),
        likes: 0,
        dislikes: 0,
        likedByMe: false,
        dislikedByMe: false,
        replies: []
      });
    }

    saveCommentsForPost(list);
    commentInput.value = "";
    pendingImageBase64 = "";
    commentImageFile.value = "";
    commentImgPreviewWrap.style.display = "none";
    renderComments();
    renderDetail();
  });

  function renderSingleCommentNode(item, parentId, isReply) {
    const canDelete = isPostCreator; // Post creator (or admin when implemented)
    const mentionHTML =
      isReply && item.replyTo ? `<span class="reply-mention">@${escapeHTML(item.replyTo)}</span>` : "";

    return `
      <div class="comment-item" data-cid="${item.id}" data-pid="${parentId}" data-is-reply="${isReply ? "1" : "0"}">
        <img src="${item.avatar || DEFAULT_AVATAR}" alt="${escapeHTML(item.author)}" class="comment-avatar ${isReply ? "sm" : ""}" />
        <div class="comment-main">
          <div class="comment-top-line">
            <div class="comment-author-wrap">
              <span>@${escapeHTML(item.author)}</span>
              ${item.isCreator ? `<span class="creator-pill">Creator</span>` : ""}
              <span class="comment-time">${formatTimeAgo(item.createdAt)}</span>
            </div>
            <div class="cmt-menu-wrap">
              <button type="button" class="cmt-act-btn cmt-more-trigger" aria-label="Comment options">
                <i data-lucide="more-vertical" size="14"></i>
              </button>
              <div class="dropdown-popover cmt-dropdown">
                <button type="button" class="dropdown-opt cmt-report-btn">
                  <i data-lucide="flag" size="14"></i> Report comment
                </button>
                ${
                  canDelete
                    ? `<button type="button" class="dropdown-opt danger cmt-delete-btn">
                        <i data-lucide="trash-2" size="14"></i> Delete comment
                      </button>`
                    : ""
                }
              </div>
            </div>
          </div>

          <div class="comment-text-tap" data-reply-parent="${parentId}" data-reply-author="${escapeHTML(item.author)}">
            ${item.text ? `<div class="comment-text">${mentionHTML}${escapeHTML(item.text)}</div>` : ""}
            ${item.image ? `<img src="${item.image}" alt="Comment attachment" class="comment-attached-img" />` : ""}
          </div>

          <div class="comment-actions-row">
            <button type="button" class="cmt-act-btn cmt-like-btn ${item.likedByMe ? "active" : ""}">
              ${renderDualIcon("like", !!item.likedByMe)}
              <span>${item.likes || 0}</span>
            </button>
            <button type="button" class="cmt-act-btn cmt-dislike-btn ${item.dislikedByMe ? "active" : ""}">
              ${renderDualIcon("dislike", !!item.dislikedByMe)}
            </button>
            <button type="button" class="cmt-act-btn cmt-reply-trigger" data-reply-parent="${parentId}" data-reply-author="${escapeHTML(item.author)}">
              Reply
            </button>
            <button type="button" class="cmt-act-btn cmt-share-btn" data-share-text="${escapeHTML(item.text || "Comment on slshare.xyz")}">
              ${renderDualIcon("share", false)}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderComments() {
    const list = getCommentsStore()[post.id] || [];
    const total = countTotalComments(list);
    commentDrawerTitle.textContent = `${total} ${total === 1 ? "Comment" : "Comments"}`;

    buildFilterOptions(list);

    let processed = [...list];
    if (currentSort === "with_image") {
      processed = processed.filter(
        (c) => !!c.image || (c.replies && c.replies.some((r) => !!r.image))
      );
    } else if (currentSort === "with_creator") {
      processed = processed.filter(
        (c) => !!c.isCreator || (c.replies && c.replies.some((r) => !!r.isCreator))
      );
    }

    if (currentSort === "newest") {
      processed.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } else {
      processed.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    }

    if (processed.length === 0) {
      commentListBody.innerHTML = `<div style="text-align:center; padding:32px 12px; color:var(--text-secondary); font-size:0.84rem;">No comments yet. Start the conversation!</div>`;
      if (window.lucide) lucide.createIcons();
      return;
    }

    commentListBody.innerHTML = processed
      .map((c) => {
        const repCount = (c.replies || []).length;
        const isExpanded = !!expandedReplies[c.id];
        return `
        <div class="comment-thread">
          ${renderSingleCommentNode(c, c.id, false)}
          ${
            repCount > 0
              ? `<div style="padding-left:44px;">
                  <button type="button" class="toggle-replies-btn" data-toggle-rep="${c.id}">
                    <i data-lucide="${isExpanded ? "chevron-up" : "chevron-down"}" size="14"></i>
                    <span>${isExpanded ? "Hide replies" : `View ${repCount} ${repCount === 1 ? "reply" : "replies"}`}</span>
                  </button>
                  ${
                    isExpanded
                      ? `<div class="replies-list">
                          ${c.replies.map((r) => renderSingleCommentNode(r, c.id, true)).join("")}
                        </div>`
                      : ""
                  }
                </div>`
              : ""
          }
        </div>`;
      })
      .join("");

    if (window.lucide) lucide.createIcons();

    // Bind comment interactions
    commentListBody.querySelectorAll(".toggle-replies-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleRep;
        expandedReplies[id] = !expandedReplies[id];
        renderComments();
      });
    });

    // Tap comment body or Reply button -> reply to that comment/reply
    commentListBody.querySelectorAll(".comment-text-tap, .cmt-reply-trigger").forEach((el) => {
      el.addEventListener("click", () => {
        setReplyTarget(el.dataset.replyParent, el.dataset.replyAuthor);
      });
    });

    // Like, Dislike, Share, 3-Dots on each comment/reply
    commentListBody.querySelectorAll(".comment-item").forEach((row) => {
      const cid = row.dataset.cid;
      const pid = row.dataset.pid;
      const isReply = row.dataset.isReply === "1";

      const mutateTarget = (fn) => {
        const currentList = getCommentsStore()[post.id] || [];
        const parent = currentList.find((x) => x.id === pid);
        if (!parent) return;
        if (isReply) {
          const idx = (parent.replies || []).findIndex((r) => r.id === cid);
          if (idx !== -1) fn(parent.replies[idx], parent.replies, idx);
        } else {
          const idx = currentList.findIndex((x) => x.id === cid);
          if (idx !== -1) fn(currentList[idx], currentList, idx);
        }
        saveCommentsForPost(currentList);
        renderComments();
        renderDetail();
      };

      row.querySelector(".cmt-like-btn").addEventListener("click", () => {
        mutateTarget((item) => {
          if (item.likedByMe) {
            item.likedByMe = false;
            item.likes = Math.max(0, (item.likes || 1) - 1);
          } else {
            item.likedByMe = true;
            item.likes = (item.likes || 0) + 1;
            if (item.dislikedByMe) {
              item.dislikedByMe = false;
              item.dislikes = Math.max(0, (item.dislikes || 1) - 1);
            }
          }
        });
      });

      row.querySelector(".cmt-dislike-btn").addEventListener("click", () => {
        mutateTarget((item) => {
          if (item.dislikedByMe) {
            item.dislikedByMe = false;
            item.dislikes = Math.max(0, (item.dislikes || 1) - 1);
          } else {
            item.dislikedByMe = true;
            item.dislikes = (item.dislikes || 0) + 1;
            if (item.likedByMe) {
              item.likedByMe = false;
              item.likes = Math.max(0, (item.likes || 1) - 1);
            }
          }
        });
      });

      row.querySelector(".cmt-share-btn").addEventListener("click", async (e) => {
        const txt = e.currentTarget.dataset.shareText;
        if (navigator.share) {
          try {
            await navigator.share({ title: post.title, text: txt, url: window.location.href });
          } catch {}
        } else {
          try {
            await navigator.clipboard.writeText(txt);
            showToast("Comment copied");
          } catch {}
        }
      });

      const moreTrigger = row.querySelector(".cmt-more-trigger");
      const dropdown = row.querySelector(".cmt-dropdown");
      moreTrigger.addEventListener("click", (e) => {
        e.stopPropagation();
        commentListBody.querySelectorAll(".cmt-dropdown.open").forEach((d) => {
          if (d !== dropdown) d.classList.remove("open");
        });
        dropdown.classList.toggle("open");
      });

      row.querySelector(".cmt-report-btn").addEventListener("click", () => {
        dropdown.classList.remove("open");
        showToast("Comment reported");
      });

      const delBtn = row.querySelector(".cmt-delete-btn");
      if (delBtn) {
        delBtn.addEventListener("click", () => {
          mutateTarget((_, arr, index) => {
            arr.splice(index, 1);
          });
          showToast("Comment deleted");
        });
      }
    });
  }

  renderDetail();
}

/* ==========================================================================
   Upload Page (upload.html) — Strictly Max 10 Thumbnails
   ========================================================================== */
function initUploadPage() {
  const uploadForm = document.getElementById("uploadForm");
  if (!uploadForm) return;

  const skel = document.getElementById("uploadSkeleton");
  const content = document.getElementById("uploadContent");
  setTimeout(() => {
    if (skel) skel.style.display = "none";
    if (content) content.style.display = "block";
  }, 160);

  const dropzone = document.getElementById("thumbDropzone");
  const fileInput = document.getElementById("thumbFilesInput");
  const previewStrip = document.getElementById("thumbPreviewStrip");
  const thumbCounterText = document.getElementById("thumbCounterText");
  const catSelect = document.getElementById("upCategory");
  const websiteGroup = document.getElementById("websiteLinkGroup");
  const tagsInput = document.getElementById("upTags");

  let selectedThumbs = [];

  function refreshThumbPreviews() {
    if (thumbCounterText) {
      thumbCounterText.textContent = `Select 1–10 Images (${selectedThumbs.length}/${MAX_THUMBS})`;
    }
    previewStrip.innerHTML = selectedThumbs
      .map(
        (src, i) => `
      <div class="preview-item">
        <img src="${src}" alt="Thumb ${i + 1}" />
        <button type="button" data-rm-thumb="${i}" aria-label="Remove">×</button>
      </div>`
      )
      .join("");

    previewStrip.querySelectorAll("[data-rm-thumb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedThumbs.splice(parseInt(btn.dataset.rmThumb, 10), 1);
        refreshThumbPreviews();
      });
    });
  }

  dropzone.addEventListener("click", () => {
    if (selectedThumbs.length >= MAX_THUMBS) {
      showToast("Maximum 10 thumbnails allowed");
      return;
    }
    fileInput.click();
  });

  fileInput.addEventListener("change", () => {
    const files = Array.from(fileInput.files || []);
    const remaining = MAX_THUMBS - selectedThumbs.length;
    if (remaining <= 0) {
      showToast("Maximum 10 thumbnails allowed");
      return;
    }
    if (files.length > remaining) {
      showToast(`Only ${remaining} more image(s) added (max 10)`);
    }
    files.slice(0, remaining).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (selectedThumbs.length < MAX_THUMBS) {
          selectedThumbs.push(reader.result);
          refreshThumbPreviews();
        }
      };
      reader.readAsDataURL(file);
    });
    fileInput.value = "";
  });

  catSelect.addEventListener("change", () => {
    websiteGroup.style.display = catSelect.value === "Website" ? "block" : "none";
  });

  document.querySelectorAll(".tag-sug-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tag = btn.dataset.tag;
      if (!tagsInput.value.includes(tag)) {
        tagsInput.value = (tagsInput.value + " " + tag).trim();
      }
    });
  });

  const scriptList = document.getElementById("scriptInputsList");
  const assetList = document.getElementById("assetInputsList");

  document.getElementById("addScriptBtn").addEventListener("click", () => {
    const row = document.createElement("div");
    row.className = "dynamic-row";
    row.innerHTML = `
      <input type="text" class="input-box sc-name" placeholder="File name (e.g. Main.lua)" style="margin-bottom:6px;" />
      <textarea class="input-box mono sc-code" placeholder="-- Paste Luau code..." style="min-height:80px;"></textarea>
    `;
    scriptList.appendChild(row);
  });

  document.getElementById("addAssetBtn").addEventListener("click", () => {
    const row = document.createElement("div");
    row.className = "dynamic-row";
    row.innerHTML = `
      <input type="text" class="input-box as-label" placeholder="Label (e.g. Jump SFX)" style="margin-bottom:6px;" />
      <input type="text" class="input-box mono as-val" placeholder="rbxassetid://..." />
    `;
    assetList.appendChild(row);
  });

  uploadForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = getUser();
    const title = document.getElementById("upTitle").value.trim();
    const desc = document.getElementById("upDesc").value.trim();
    const category = catSelect.value;
    const website = document.getElementById("upWebsite").value.trim();
    const tutorial = document.getElementById("upTutorial").value.trim();
    const tags = tagsInput.value
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => (t.startsWith("#") ? t : "#" + t));

    const scripts = Array.from(scriptList.querySelectorAll(".dynamic-row"))
      .map((r) => ({
        name: r.querySelector(".sc-name").value.trim() || "Script.lua",
        code: r.querySelector(".sc-code").value
      }))
      .filter((s) => s.code.trim());

    const assets = Array.from(assetList.querySelectorAll(".dynamic-row"))
      .map((r) => ({
        label: r.querySelector(".as-label").value.trim() || "Asset",
        value: r.querySelector(".as-val").value.trim()
      }))
      .filter((a) => a.value);

    const newPost = {
      id: "post_" + Date.now(),
      title,
      category,
      author: user.name || "Guest_Builder",
      createdAt: "Dec 9, 2026",
      views: 1,
      likes: 0,
      dislikes: 0,
      tags,
      description: desc,
      thumbs: selectedThumbs.length
        ? selectedThumbs.slice(0, MAX_THUMBS)
        : [makeSvgThumb(title, "#1d4ed8", "#09090b", category.toUpperCase())],
      scripts,
      assets,
      tutorial,
      website
    };

    const posts = getPosts();
    posts.unshift(newPost);
    savePosts(posts);
    window.location.href = `post.html?id=${encodeURIComponent(newPost.id)}`;
  });
}

/* ==========================================================================
   Profile Page (profile.html)
   ========================================================================== */
function initProfilePage() {
  const profileContent = document.getElementById("profileContent");
  if (!profileContent) return;

  const skel = document.getElementById("profileSkeleton");
  setTimeout(() => {
    if (skel) skel.style.display = "none";
    profileContent.style.display = "block";
  }, 160);

  let activeTab = "posts";

  function renderProfile() {
    const user = getUser();
    document.getElementById("profileDisplayName").textContent = user.name || "Guest_Builder";
    document.getElementById("profileHandle").textContent = "@" + (user.username || "guest_builder");
    document.getElementById("profileBioText").textContent = user.bio || "";
    document.getElementById("profileAvatarImg").src = user.avatar || DEFAULT_AVATAR;

    const bannerImg = document.getElementById("profileBannerImg");
    if (user.banner) {
      bannerImg.src = user.banner;
      bannerImg.style.display = "block";
    } else {
      bannerImg.style.display = "none";
    }

    const linkWrap = document.getElementById("profileLinkWrap");
    linkWrap.innerHTML = user.link
      ? `<a href="${escapeHTML(user.link)}" target="_blank" rel="noopener" style="color:var(--accent); font-size:0.82rem; font-weight:700;">${escapeHTML(user.link)}</a>`
      : "";

    const posts = getPosts();
    const likes = getJSON(STORAGE_KEYS.LIKES, {});
    const favs = getJSON(STORAGE_KEYS.FAVS, {});

    let list = posts;
    if (activeTab === "posts") {
      list = posts.filter((p) => (p.author || "").toLowerCase() === (user.name || "").toLowerCase());
    } else if (activeTab === "favorites") {
      list = posts.filter((p) => !!favs[p.id]);
    } else if (activeTab === "likes") {
      list = posts.filter((p) => !!likes[p.id]);
    }

    const grid = document.getElementById("profileTabGrid");
    if (!list.length) {
      grid.innerHTML = `<div class="section-card" style="grid-column:1/-1; text-align:center; padding:26px;">No items in ${activeTab}.</div>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (p) => `
      <article class="post-card">
        ${buildCarouselHTML(p.thumbs, p.id, true)}
        <a href="post.html?id=${encodeURIComponent(p.id)}" class="card-body">
          <div class="badge-row"><span class="cat-badge">${escapeHTML(p.category)}</span></div>
          <h2 class="card-title">${escapeHTML(p.title)}</h2>
          <div class="card-meta"><span>@${escapeHTML(p.author)}</span><span>${p.likes || 0} likes</span></div>
        </a>
      </article>`
      )
      .join("");

    if (window.lucide) lucide.createIcons();
    attachCarouselGestures(grid);
  }

  document.querySelectorAll("#profileTabs .profile-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#profileTabs .profile-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeTab = tab.dataset.tab;
      renderProfile();
    });
  });

  // Edit Drawer
  const editDrawer = document.getElementById("editProfileDrawer");
  const editBackdrop = document.getElementById("editProfileBackdrop");
  const openEditBtn = document.getElementById("openEditProfileBtn");
  const closeEditBtn = document.getElementById("closeEditProfileBtn");
  const editForm = document.getElementById("editProfileForm");

  let tempAvatar = "";
  let tempBanner = "";

  openEditBtn.addEventListener("click", () => {
    const u = getUser();
    tempAvatar = u.avatar || DEFAULT_AVATAR;
    tempBanner = u.banner || "";
    document.getElementById("editNameInput").value = u.name || "";
    document.getElementById("editUsernameInput").value = u.username || "";
    document.getElementById("editBioInput").value = u.bio || "";
    document.getElementById("editLinkInput").value = u.link || "";
    document.getElementById("editAvatarPreview").src = tempAvatar;
    document.getElementById("editBannerPreview").src =
      tempBanner || makeSvgThumb("Banner Preview", "#1d4ed8", "#0f172a", "BANNER");
    editDrawer.classList.add("open");
    editBackdrop.classList.add("open");
  });

  const closeEdit = () => {
    editDrawer.classList.remove("open");
    editBackdrop.classList.remove("open");
  };
  closeEditBtn.addEventListener("click", closeEdit);
  editBackdrop.addEventListener("click", closeEdit);

  document.getElementById("editBannerPickCard").addEventListener("click", () => {
    document.getElementById("editBannerFile").click();
  });
  document.getElementById("editBannerFile").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      tempBanner = r.result;
      document.getElementById("editBannerPreview").src = tempBanner;
    };
    r.readAsDataURL(f);
  });

  document.getElementById("editAvatarPickCard").addEventListener("click", () => {
    document.getElementById("editAvatarFile").click();
  });
  document.getElementById("editAvatarFile").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      tempAvatar = r.result;
      document.getElementById("editAvatarPreview").src = tempAvatar;
    };
    r.readAsDataURL(f);
  });

  editForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const updated = {
      name: document.getElementById("editNameInput").value.trim() || "Guest_Builder",
      username: document.getElementById("editUsernameInput").value.trim() || "guest_builder",
      bio: document.getElementById("editBioInput").value.trim(),
      link: document.getElementById("editLinkInput").value.trim(),
      avatar: tempAvatar || DEFAULT_AVATAR,
      banner: tempBanner
    };
    setJSON(STORAGE_KEYS.USER, updated);
    closeEdit();
    renderProfile();
  });

  renderProfile();
}

document.addEventListener("DOMContentLoaded", () => {
  initChrome();
  initHomePage();
  initPostPage();
  initUploadPage();
  initProfilePage();
  if (window.lucide) lucide.createIcons();
});
