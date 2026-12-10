const DEFAULT_AVATAR = "https://tr.rbxcdn.com/30DAY-AvatarHeadshot-Default-Png/150/150/AvatarHeadshot/Png/noFilter";
const DEFAULT_BANNER = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="480"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="55%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="1200" height="480" fill="url(#g)"/></svg>');
const DESC_MAX_CHARS = 60000;
const DESC_PREVIEW_CHARS = 260;
const SKELETON_MIN_MS = 650;
const MAX_THUMBNAILS = 10;

const SEED_POSTS = [
  {
    id: "sl-1",
    title: "Custom Shiftlock & Wallhop System",
    description: "Smooth shiftlock and responsive wallhop for mobile and desktop.",
    category: "Script",
    tags: ["#guikeren", "#obby", "#studiolite"],
    thumbnails: [
      "https://placehold.co/1280x720/1d2538/60a5fa?text=Slide+1:+Shiftlock+16:9",
      "https://placehold.co/1280x720/192b24/34d399?text=Slide+2:+Wallhop+Config",
      "https://placehold.co/1280x720/2b1e38/c084fc?text=Slide+3:+Mobile+UI"
    ],
    glossColor: "rgba(96, 165, 250, 0.45)",
    tutorialUrl: "https://www.youtube.com",
    websiteUrl: "",
    scripts: [
      {
        locationLabel: "ReplicatedStorage",
        code: `-- Config in ReplicatedStorage\nlocal Config = {\n  Speed = 24,\n  Enabled = true,\n  Label = "Wallhop"\n}\nreturn Config`
      },
      {
        locationLabel: "StarterPlayerScripts",
        code: `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nprint("Loaded:", player.Name)`
      }
    ],
    assets: [
      { label: "Click SFX", id: "9119713951" },
      { label: "Jump Boost", id: "6895079853" }
    ],
    author: "Guest_Builder",
    createdAt: "Nov 30, 2026",
    views: 142,
    likes: 28,
    dislikes: 1,
    favorites: 14,
    comments: [
      {
        id: "c-1",
        author: "Alvaro_RBLX",
        time: "15m ago",
        ts: Date.now() - 900000,
        text: "Clean and easy to drop into ReplicatedStorage.",
        image: "",
        likes: 3,
        dislikes: 0,
        replies: [
          {
            id: "r-1",
            author: "Guest_Builder",
            time: "5m ago",
            ts: Date.now() - 300000,
            text: "Thanks!",
            likes: 1,
            dislikes: 0
          }
        ]
      }
    ]
  }
];

function loadPosts() {
  const raw = localStorage.getItem("slshare_posts_v4");
  if (!raw) {
    localStorage.setItem("slshare_posts_v4", JSON.stringify(SEED_POSTS));
    return JSON.parse(JSON.stringify(SEED_POSTS));
  }
  return JSON.parse(raw);
}

function savePosts(posts) {
  localStorage.setItem("slshare_posts_v4", JSON.stringify(posts));
}

function getProfileData() {
  const saved = JSON.parse(localStorage.getItem("slshare_profile_v4") || "null");
  return saved || {
    name: "Guest_Builder",
    username: "guest_builder",
    bio: "Roblox & web builder.",
    link: "",
    avatar: DEFAULT_AVATAR,
    banner: DEFAULT_BANNER
  };
}

function saveProfileData(data) {
  localStorage.setItem("slshare_profile_v4", JSON.stringify(data));
}

function getGuestName() {
  return getProfileData().name || "Guest_Builder";
}

function getUserState() {
  const base = {
    liked: [],
    disliked: [],
    favorited: [],
    commentLikes: [],
    commentDislikes: [],
    replyLikes: [],
    replyDislikes: []
  };
  const saved = JSON.parse(localStorage.getItem("slshare_user_state_v4") || "{}");
  return Object.assign(base, saved);
}

function saveUserState(state) {
  localStorage.setItem("slshare_user_state_v4", JSON.stringify(state));
}

function esc(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

/* Dual-state SVG icons (Outline vs Solid) */
function renderDualIcon(type, isSolid, size = 15) {
  const icons = {
    like: isSolid
      ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M2 10.5a1.5 1.5 0 0 1 1.5-1.5H6v11H3.5A1.5 1.5 0 0 1 2 18.5v-8ZM8 9.2l3.7-6.3A1.8 1.8 0 0 1 15 3.8V8h4.6a2.2 2.2 0 0 1 2.1 2.7l-1.8 7.5A2.2 2.2 0 0 1 17.8 20H8V9.2Z"/></svg>`
      : `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>`,
    dislike: isSolid
      ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M22 13.5a1.5 1.5 0 0 1-1.5 1.5H18V4h2.5A1.5 1.5 0 0 1 22 5.5v8ZM16 14.8l-3.7 6.3A1.8 1.8 0 0 1 9 20.2V16H4.4a2.2 2.2 0 0 1-2.1-2.7l1.8-7.5A2.2 2.2 0 0 1 6.2 4H16v10.8Z"/></svg>`
      : `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>`,
    comment: isSolid
      ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c5.5 0 10 3.8 10 8.5S17.5 20 12 20c-1.5 0-2.9-.3-4.2-.8L3 21l1.4-4.2C3.5 15.3 2 13.5 2 11.5 2 6.8 6.5 3 12 3Z"/></svg>`
      : `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
    favorite: isSolid
      ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v17.2a.8.8 0 0 1-1.25.66L12 18.1l-5.75 3.76A.8.8 0 0 1 5 21.2V4Z"/></svg>`
      : `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
    share: isSolid
      ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><circle cx="18" cy="5" r="3.2"/><circle cx="6" cy="12" r="3.2"/><circle cx="18" cy="19" r="3.2"/><path d="M8.6 10.7 15.4 6.3M8.6 13.3l6.8 4.4" stroke="currentColor" stroke-width="2.2"/></svg>`
      : `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`
  };
  return `<span class="icon-dual">${icons[type] || ""}</span>`;
}

/* Reusable Dynamic Horizontal Edge Gradient Helper */
function bindHorizontalEdgeFade(wrapEl, scrollEl) {
  if (!wrapEl || !scrollEl) return;
  const update = () => {
    const maxScroll = scrollEl.scrollWidth - scrollEl.clientWidth;
    if (maxScroll <= 2) {
      wrapEl.classList.remove("show-left", "show-right");
      return;
    }
    const left = scrollEl.scrollLeft;
    wrapEl.classList.toggle("show-left", left > 4);
    wrapEl.classList.toggle("show-right", left < maxScroll - 4);
  };
  scrollEl.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  requestAnimationFrame(update);
  setTimeout(update, 120);
}

function highlightScript(code = "") {
  const keywords = /\b(local|function|return|if|then|else|elseif|end|for|while|do|in|or|and|not|true|false|nil)\b/g;
  const strings = /(".*?"|'.*?'|\[\[[\s\S]*?\]\])/g;
  const comments = /(--[^\n]*)/g;
  const numbers = /\b(\d+(?:\.\d+)?)\b/g;

  const placeholders = [];
  const protect = (match, cls) => {
    const token = `@@SYN_${placeholders.length}@@`;
    placeholders.push(`<span class="${cls}">${esc(match)}</span>`);
    return token;
  };

  let out = String(code);
  out = out.replace(comments, (m) => protect(m, "syn-com"));
  out = out.replace(strings, (m) => protect(m, "syn-str"));
  out = esc(out);
  out = out.replace(keywords, `<span class="syn-kw">$1</span>`);
  out = out.replace(numbers, `<span class="syn-num">$1</span>`);

  placeholders.forEach((html, i) => {
    out = out.replace(`@@SYN_${i}@@`, html);
  });
  return out;
}

function cropImageToAspect(file, targetW = 1280, targetH = 720) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const targetRatio = targetW / targetH;
      const srcRatio = img.width / img.height;

      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (srcRatio > targetRatio) {
        sw = img.height * targetRatio;
        sx = (img.width - sw) / 2;
      } else if (srcRatio < targetRatio) {
        sh = img.width / targetRatio;
        sy = (img.height - sh) / 2;
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    img.onerror = reject;
    img.src = url;
  });
}

function extractGlossColor(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = 16;
        c.height = 9;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, 16, 9);
        const d = ctx.getImageData(0, 8, 16, 1).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) {
          r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
        }
        resolve(`rgba(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)}, 0.48)`);
      } catch {
        resolve("rgba(59, 130, 246, 0.42)");
      }
    };
    img.onerror = () => resolve("rgba(59, 130, 246, 0.42)");
    img.src = dataUrl;
  });
}

/* Downward-only repeatable GSAP animations for content cards */
let lastScrollY = 0;
let scrollDirection = 1;

function initDownwardGsap(selectorOrEls, containerScope = null) {
  if (!window.gsap) return;
  const els = typeof selectorOrEls === "string"
    ? Array.from((containerScope || document).querySelectorAll(selectorOrEls))
    : Array.from(selectorOrEls || []);

  els.forEach((el, idx) => {
    if (!el || el.dataset.gsapBound === "1") return;
    el.dataset.gsapBound = "1";

    if (window.ScrollTrigger) {
      window.ScrollTrigger.create({
        trigger: el,
        scroller: containerScope || undefined,
        start: "top 94%",
        onEnter: () => {
          if (scrollDirection >= 0) {
            gsap.fromTo(el,
              { y: 18, opacity: 0.35 },
              { y: 0, opacity: 1, duration: 0.42, delay: Math.min(idx * 0.04, 0.2), ease: "power2.out", clearProps: "transform,opacity" }
            );
          }
        },
        onEnterBack: () => {
          if (scrollDirection > 0) {
            gsap.fromTo(el,
              { y: 16, opacity: 0.45 },
              { y: 0, opacity: 1, duration: 0.38, ease: "power2.out", clearProps: "transform,opacity" }
            );
          }
        }
      });
    }
  });
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
}

function setupMotionAndScroll() {
  lastScrollY = window.scrollY || 0;
  window.addEventListener("scroll", () => {
    const curY = window.scrollY || 0;
    if (curY > lastScrollY + 1) scrollDirection = 1;
    else if (curY < lastScrollY - 1) scrollDirection = -1;
    lastScrollY = curY;
  }, { passive: true });

  if (window.Lenis) {
    const lenis = new window.Lenis({ smoothWheel: true, duration: 1.05 });
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
    if (window.gsap && window.ScrollTrigger) {
      lenis.on("scroll", window.ScrollTrigger.update);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const theme = localStorage.getItem("slshare_theme_v4") || "dark";
  document.documentElement.setAttribute("data-theme", theme);

  const badge = document.getElementById("themeLabelBadge");
  if (badge) badge.textContent = theme === "dark" ? "Dark" : "Light";

  const prof = getProfileData();
  document.querySelectorAll("#menuUsername").forEach((el) => (el.textContent = prof.name));
  document.querySelectorAll("#menuAvatar").forEach((el) => (el.src = prof.avatar || DEFAULT_AVATAR));

  const navbar = document.getElementById("mainNavbar");
  const openSearchBtn = document.getElementById("openSearchBtn");
  const closeSearchBtn = document.getElementById("closeSearchBtn");
  const searchInput = document.getElementById("searchInput");
  const notifOpenBtn = document.getElementById("notifOpenBtn");
  const closeNotifBtn = document.getElementById("closeNotifBtn");
  const notifModal = document.getElementById("notifModal");
  const burgerBtn = document.getElementById("burgerBtn");
  const burgerMenu = document.getElementById("burgerMenu");
  const themeToggleMenuBtn = document.getElementById("themeToggleMenuBtn");

  openSearchBtn?.addEventListener("click", () => {
    burgerMenu?.classList.remove("open");
    navbar?.classList.add("searching");
    setTimeout(() => searchInput?.focus(), 140);
  });

  closeSearchBtn?.addEventListener("click", () => {
    navbar?.classList.remove("searching");
    if (searchInput && searchInput.value.trim() !== "") {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input"));
    }
  });

  notifOpenBtn?.addEventListener("click", () => {
    burgerMenu?.classList.remove("open");
    notifModal?.classList.add("open");
    if (window.gsap) {
      gsap.fromTo(".notif-page-sheet", { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
    }
  });

  closeNotifBtn?.addEventListener("click", () => notifModal?.classList.remove("open"));
  notifModal?.addEventListener("click", (e) => {
    if (e.target === notifModal) notifModal.classList.remove("open");
  });

  burgerBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    burgerMenu?.classList.toggle("open");
    if (burgerMenu?.classList.contains("open") && window.gsap) {
      gsap.fromTo(burgerMenu, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22, ease: "power2.out" });
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#burgerMenu") && !e.target.closest("#burgerBtn")) {
      burgerMenu?.classList.remove("open");
    }
    if (!e.target.closest(".more-menu-wrap")) {
      document.querySelectorAll(".popover-dropdown.open").forEach((m) => m.classList.remove("open"));
    }
    if (!e.target.closest("#commentFilterWrap")) {
      document.getElementById("commentFilterMenu")?.classList.remove("open");
    }
  });

  themeToggleMenuBtn?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("slshare_theme_v4", next);
    if (badge) badge.textContent = next === "dark" ? "Dark" : "Light";
  });

  setupMotionAndScroll();

  if (document.getElementById("postGrid")) initHome();
  if (document.getElementById("uploadForm")) initUpload();
  if (document.getElementById("postDetailView")) initPostDetail();
  if (document.getElementById("profileContent")) initProfile();

  if (window.lucide) window.lucide.createIcons();
});

/* ================= HOME ================= */
function initHome() {
  const grid = document.getElementById("postGrid");
  const searchInput = document.getElementById("searchInput");
  const chips = document.querySelectorAll(".filter-chip");
  bindHorizontalEdgeFade(document.getElementById("filterFadeWrap"), document.getElementById("filterBar"));

  let activeCat = "ALL";
  let query = "";
  let renderSeq = 0;

  function renderSkeleton() {
    grid.innerHTML = Array.from({ length: 4 })
      .map(() => `
        <div class="post-card">
          <div class="home-thumb-box">
            <div class="skel" style="aspect-ratio:16/9; width:100%; border-radius:0;"></div>
          </div>
          <div class="card-body">
            <div class="meta-inline">
              <div class="skel" style="height:18px; width:56px; border-radius:7px;"></div>
              <div class="skel" style="height:18px; width:64px; border-radius:7px;"></div>
            </div>
            <div class="skel" style="height:20px; width:82%;"></div>
            <div class="card-footer-info">
              <div class="skel" style="height:13px; width:34%;"></div>
              <div class="skel" style="height:13px; width:26%;"></div>
            </div>
          </div>
        </div>
      `)
      .join("");
  }

  function runWithSkeleton() {
    const seq = ++renderSeq;
    renderSkeleton();
    const start = Date.now();
    const posts = loadPosts().filter((p) => {
      const matchCat = activeCat === "ALL" || p.category === activeCat;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQ;
    });

    const elapsed = Date.now() - start;
    const waitMs = Math.max(SKELETON_MIN_MS - elapsed, SKELETON_MIN_MS);

    setTimeout(() => {
      if (seq !== renderSeq) return;
      if (!posts.length) {
        grid.innerHTML = `<p style="color:var(--text-secondary); grid-column:1/-1; text-align:center; padding:32px;">No posts found.</p>`;
        return;
      }

      grid.innerHTML = posts
        .map((p) => {
          const thumb = (p.thumbnails && p.thumbnails[0]) || "https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz";
          const tags = (p.tags || []).slice(0, 3).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("");
          return `
            <a href="post/?id=${esc(p.id)}" class="post-card home-anim-item">
              <div class="home-thumb-box">
                <img src="${thumb}" alt="${esc(p.title)}" loading="lazy" />
                <div class="home-glossy-shadow" style="--gloss-color:${esc(p.glossColor || "rgba(59,130,246,0.45)")};"></div>
              </div>
              <div class="card-body">
                <div class="meta-inline">
                  <span class="cat-pill">${esc(p.category)}</span>
                  ${tags}
                </div>
                <h3 class="card-title">${esc(p.title)}</h3>
                <div class="card-footer-info">
                  <span>@${esc(p.author)}</span>
                  <span>${esc(p.createdAt)}</span>
                </div>
              </div>
            </a>
          `;
        })
        .join("");

      if (window.lucide) window.lucide.createIcons();
      initDownwardGsap(".home-anim-item");
    }, waitMs);
  }

  chips.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (activeCat === btn.dataset.cat) return;
      chips.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCat = btn.dataset.cat;
      runWithSkeleton();
    });
  });

  searchInput?.addEventListener("input", (e) => {
    const nextQ = e.target.value;
    if (nextQ === query) return;
    query = nextQ;
    runWithSkeleton();
  });

  runWithSkeleton();
}

/* ================= UPLOAD ================= */
function initUpload() {
  const skel = document.getElementById("uploadSkeleton");
  const content = document.getElementById("uploadContent");

  setTimeout(() => {
    if (skel) skel.style.display = "none";
    if (content) content.style.display = "block";
    initDownwardGsap("#uploadContent .section-card");
  }, SKELETON_MIN_MS);

  const dropzone = document.getElementById("thumbDropzone");
  const fileInput = document.getElementById("thumbFilesInput");
  const previewStrip = document.getElementById("thumbPreviewStrip");
  const upCategory = document.getElementById("upCategory");
  const websiteGroup = document.getElementById("websiteLinkGroup");
  const scriptList = document.getElementById("scriptInputsList");
  const assetList = document.getElementById("assetInputsList");
  const upTags = document.getElementById("upTags");

  let thumbs16x9 = [];

  function renderPreviews() {
    previewStrip.innerHTML = thumbs16x9
      .map((src, i) => `
        <div class="preview-item">
          <img src="${src}" alt="Preview ${i + 1}" />
          <button type="button" class="remove-mini-btn" data-i="${i}" aria-label="Remove"><i data-lucide="x" size="12"></i></button>
        </div>
      `)
      .join("");
    previewStrip.querySelectorAll(".remove-mini-btn").forEach((b) => {
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        thumbs16x9.splice(Number(b.dataset.i), 1);
        renderPreviews();
      });
    });
    if (window.lucide) window.lucide.createIcons();
  }

  dropzone.addEventListener("click", () => {
    if (thumbs16x9.length >= MAX_THUMBNAILS) {
      alert(`Maximum ${MAX_THUMBNAILS} thumbnails allowed.`);
      return;
    }
    fileInput.click();
  });

  fileInput.addEventListener("change", async (e) => {
    const remaining = MAX_THUMBNAILS - thumbs16x9.length;
    if (remaining <= 0) {
      alert(`Maximum ${MAX_THUMBNAILS} thumbnails allowed.`);
      fileInput.value = "";
      return;
    }
    const picked = Array.from(e.target.files || []);
    if (picked.length > remaining) {
      alert(`Only ${remaining} more thumbnail(s) added (max ${MAX_THUMBNAILS}).`);
    }
    for (const f of picked.slice(0, remaining)) {
      thumbs16x9.push(await cropImageToAspect(f, 1280, 720));
    }
    renderPreviews();
    fileInput.value = "";
  });

  document.querySelectorAll(".tag-sug-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.tag;
      if (!upTags.value.includes(t)) upTags.value = `${upTags.value} ${t}`.trim();
    });
  });

  upCategory.addEventListener("change", () => {
    websiteGroup.style.display = upCategory.value === "Website" ? "block" : "none";
  });

  function addScriptField(loc = "ReplicatedStorage", code = "") {
    const el = document.createElement("div");
    el.className = "dynamic-item-box script-row";
    el.innerHTML = `
      <div style="display:flex; gap:8px; margin-bottom:8px;">
        <input type="text" class="input-box script-loc" placeholder="Location (e.g. ReplicatedStorage)" value="${esc(loc)}" />
        <button type="button" class="btn-ghost remove-btn" aria-label="Delete"><i data-lucide="trash-2" size="14"></i></button>
      </div>
      <textarea class="input-box mono-box script-code" placeholder="-- Script code...">${esc(code)}</textarea>
    `;
    el.querySelector(".remove-btn").addEventListener("click", () => el.remove());
    scriptList.appendChild(el);
    if (window.lucide) window.lucide.createIcons();
  }

  function addAssetField(label = "", idVal = "") {
    const el = document.createElement("div");
    el.className = "dynamic-item-box asset-row";
    el.innerHTML = `
      <div style="display:flex; gap:8px;">
        <input type="text" class="input-box asset-label" placeholder="Asset name" value="${esc(label)}" />
        <input type="text" class="input-box mono-box asset-id" placeholder="AssetID" value="${esc(idVal)}" />
        <button type="button" class="btn-ghost remove-btn" aria-label="Delete"><i data-lucide="trash-2" size="14"></i></button>
      </div>
    `;
    el.querySelector(".remove-btn").addEventListener("click", () => el.remove());
    assetList.appendChild(el);
    if (window.lucide) window.lucide.createIcons();
  }

  addScriptField("ReplicatedStorage", "");
  addAssetField("", "");

  document.getElementById("addScriptBtn").addEventListener("click", () => addScriptField("ServerScriptService", ""));
  document.getElementById("addAssetBtn").addEventListener("click", () => addAssetField("", ""));

  document.getElementById("uploadForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const tags = upTags.value.split(/[\s,]+/).filter(Boolean).map((t) => (t.startsWith("#") ? t : `#${t}`));
    const scripts = Array.from(document.querySelectorAll(".script-row"))
      .map((r) => ({
        locationLabel: r.querySelector(".script-loc").value.trim() || "Script",
        code: r.querySelector(".script-code").value.trim()
      }))
      .filter((s) => s.code);

    const assets = Array.from(document.querySelectorAll(".asset-row"))
      .map((r) => ({
        label: r.querySelector(".asset-label").value.trim() || "AssetID",
        id: r.querySelector(".asset-id").value.trim()
      }))
      .filter((a) => a.id);

    const thumbs = thumbs16x9.length
      ? thumbs16x9.slice(0, MAX_THUMBNAILS)
      : ["https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz"];
    const glossColor = await extractGlossColor(thumbs[0]);
    const prof = getProfileData();
    const rawDesc = document.getElementById("upDesc").value.slice(0, DESC_MAX_CHARS);

    const newPost = {
      id: "sl-" + Date.now(),
      title: document.getElementById("upTitle").value.trim(),
      description: rawDesc,
      category: upCategory.value,
      tags: tags.length ? tags : ["#roblox"],
      thumbnails: thumbs,
      glossColor,
      tutorialUrl: document.getElementById("upTutorial").value.trim(),
      websiteUrl: upCategory.value === "Website" ? document.getElementById("upWebsite").value.trim() : "",
      scripts,
      assets,
      author: prof.name || "Guest_Builder",
      createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      views: 1,
      likes: 0,
      dislikes: 0,
      favorites: 0,
      comments: []
    };

    const posts = loadPosts();
    posts.unshift(newPost);
    savePosts(posts);
    window.location.href = `../post/?id=${newPost.id}`;
  });
}

/* ================= POST DETAIL & COMMENTS ================= */
function initPostDetail() {
  const container = document.getElementById("postDetailView");
  const lightbox = document.getElementById("thumbLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const closeLightboxBtn = document.getElementById("closeLightboxBtn");

  const drawer = document.getElementById("commentDrawer");
  const backdrop = document.getElementById("commentBackdrop");
  const closeDrawerBtn = document.getElementById("closeCommentBtn");
  const dragZone = document.getElementById("commentDragZone");
  const sideDragZone = document.getElementById("commentSideDragZone");
  const commentListBody = document.getElementById("commentListBody");
  const commentDrawerTitle = document.getElementById("commentDrawerTitle");
  const commentFilterBtn = document.getElementById("commentFilterBtn");
  const commentFilterLabel = document.getElementById("commentFilterLabel");
  const commentFilterMenu = document.getElementById("commentFilterMenu");
  const commentForm = document.getElementById("commentForm");
  const commentInput = document.getElementById("commentInput");
  const replyBanner = document.getElementById("replyBanner");
  const replyBannerText = document.getElementById("replyBannerText");
  const cancelReplyBtn = document.getElementById("cancelReplyBtn");
  const pickCommentImgBtn = document.getElementById("pickCommentImgBtn");
  const commentImageInput = document.getElementById("commentImageInput");
  const commentImgPreview = document.getElementById("commentImgPreview");
  const commentImgPreviewEl = document.getElementById("commentImgPreviewEl");
  const removeCommentImgBtn = document.getElementById("removeCommentImgBtn");
  const composerUserAvatar = document.getElementById("composerUserAvatar");

  const prof = getProfileData();
  if (composerUserAvatar) composerUserAvatar.src = prof.avatar || DEFAULT_AVATAR;

  container.innerHTML = `
    <div class="skel" style="aspect-ratio:16/9; width:100%; border-radius:16px; margin-bottom:14px;"></div>
    <div class="skel" style="height:24px; width:70%; margin-bottom:10px;"></div>
    <div class="skel" style="height:90px; width:100%;"></div>
  `;

  setTimeout(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const sharedCommentId = params.get("comment") || null;

    const posts = loadPosts();
    const idx = posts.findIndex((p) => p.id === id);

    if (idx === -1) {
      container.innerHTML = `<p>Post not found. <a href="../" style="color:var(--accent);">Back</a></p>`;
      return;
    }

    const post = posts[idx];
    post.views = (post.views || 0) + 1;
    post.dislikes = post.dislikes || 0;
    savePosts(posts);

    const thumbs = (post.thumbnails && post.thumbnails.length
      ? post.thumbnails.slice(0, MAX_THUMBNAILS)
      : ["https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz"]);

    let slideIndex = 0;
    let autoSlideTimer = null;
    let descExpanded = false;
    let perSlideGlow = [];
    let activeReplyTarget = null; // { commentId, replyToName }
    let pendingCommentImage = "";
    let commentSort = "top"; // top | newest | image | creator
    let expandedRepliesSet = new Set();
    let drawerOpen = false;

    function isLandscapeDrawer() {
      return window.innerWidth >= 900 || (window.innerWidth > window.innerHeight && window.innerWidth >= 640);
    }

    function totalCommentCount() {
      return (post.comments || []).reduce((acc, c) => acc + 1 + ((c.replies && c.replies.length) || 0), 0);
    }

    function openZoom(src) {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = src;
      lightbox.classList.add("open");
      document.body.classList.add("modal-locked");
    }

    function closeZoom() {
      if (!lightbox) return;
      lightbox.classList.remove("open");
      if (!drawerOpen) document.body.classList.remove("modal-locked");
    }

    closeLightboxBtn?.addEventListener("click", closeZoom);
    lightbox?.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target === document.getElementById("lightboxStage")) closeZoom();
    });

    function resetBackdropBlur() {
      if (!backdrop) return;
      backdrop.style.backdropFilter = "";
      backdrop.style.webkitBackdropFilter = "";
      backdrop.style.backgroundColor = "";
    }

    function openComments() {
      drawerOpen = true;
      drawer?.classList.remove("expanded");
      if (drawer) {
        drawer.style.height = "";
        drawer.style.transform = "";
      }
      resetBackdropBlur();
      drawer?.classList.add("open");
      backdrop?.classList.add("open");
      document.body.classList.add("modal-locked");
      renderComments();
    }

    function closeComments() {
      drawerOpen = false;
      activeReplyTarget = null;
      if (replyBanner) replyBanner.style.display = "none";
      if (drawer) {
        drawer.style.transition = "";
        drawer.style.transform = "";
        drawer.style.height = "";
      }
      resetBackdropBlur();
      drawer?.classList.remove("open", "expanded");
      backdrop?.classList.remove("open");
      document.body.classList.remove("modal-locked");
    }

    closeDrawerBtn?.addEventListener("click", closeComments);
    backdrop?.addEventListener("click", closeComments);

    cancelReplyBtn?.addEventListener("click", () => {
      activeReplyTarget = null;
      if (replyBanner) replyBanner.style.display = "none";
    });

    /* Mobile vertical drag with proportional backdrop blur fade */
    let dragStartY = 0;
    let dragStartH = 0;
    let dragDeltaY = 0;

    dragZone?.addEventListener("pointerdown", (e) => {
      if (isLandscapeDrawer()) return;
      if (e.target.closest("button") || e.target.closest(".comment-filter-wrap")) return;
      dragStartY = e.clientY;
      dragStartH = drawer.getBoundingClientRect().height;
      dragDeltaY = 0;
      dragZone.setPointerCapture(e.pointerId);
      drawer.style.transition = "none";
    });

    dragZone?.addEventListener("pointermove", (e) => {
      if (isLandscapeDrawer() || !dragStartY) return;
      const dy = dragStartY - e.clientY; // positive = drag up, negative = drag down
      dragDeltaY = dy;
      if (dy >= 0) {
        const nextH = Math.min(window.innerHeight * 0.92, dragStartH + dy);
        drawer.style.height = `${nextH}px`;
        drawer.style.transform = "translateY(0)";
        resetBackdropBlur();
      } else {
        const downPx = Math.abs(dy);
        drawer.style.transform = `translateY(${downPx}px)`;
        const progress = Math.max(0, 1 - downPx / Math.max(dragStartH, 220));
        if (backdrop) {
          backdrop.style.backdropFilter = `blur(${(4 * progress).toFixed(2)}px)`;
          backdrop.style.webkitBackdropFilter = `blur(${(4 * progress).toFixed(2)}px)`;
          backdrop.style.backgroundColor = `rgba(0, 0, 0, ${(0.38 * progress).toFixed(3)})`;
        }
      }
    });

    dragZone?.addEventListener("pointerup", () => {
      if (isLandscapeDrawer() || !dragStartY) return;
      const dy = dragDeltaY;
      dragStartY = 0;
      drawer.style.transition = "";
      if (dy < -75) {
        closeComments();
      } else if (dy > 45) {
        drawer.style.transform = "";
        drawer.style.height = "";
        resetBackdropBlur();
        drawer.classList.add("expanded");
      } else {
        drawer.style.transform = "";
        drawer.style.height = "";
        resetBackdropBlur();
      }
    });

    /* Desktop/Landscape left-edge swipe right to close */
    let sideStartX = 0;
    let sideDeltaX = 0;

    sideDragZone?.addEventListener("pointerdown", (e) => {
      if (!isLandscapeDrawer()) return;
      sideStartX = e.clientX;
      sideDeltaX = 0;
      sideDragZone.setPointerCapture(e.pointerId);
      drawer.style.transition = "none";
    });

    sideDragZone?.addEventListener("pointermove", (e) => {
      if (!isLandscapeDrawer() || !sideStartX) return;
      const dx = Math.max(0, e.clientX - sideStartX);
      sideDeltaX = dx;
      drawer.style.transform = `translateX(${dx}px)`;
      const width = drawer.getBoundingClientRect().width || 380;
      const progress = Math.max(0, 1 - dx / width);
      if (backdrop) {
        backdrop.style.backdropFilter = `blur(${(4 * progress).toFixed(2)}px)`;
        backdrop.style.webkitBackdropFilter = `blur(${(4 * progress).toFixed(2)}px)`;
        backdrop.style.backgroundColor = `rgba(0, 0, 0, ${(0.38 * progress).toFixed(3)})`;
      }
    });

    sideDragZone?.addEventListener("pointerup", () => {
      if (!isLandscapeDrawer() || !sideStartX) return;
      const dx = sideDeltaX;
      sideStartX = 0;
      drawer.style.transition = "";
      if (dx > 85) {
        closeComments();
      } else {
        drawer.style.transform = "";
        resetBackdropBlur();
      }
    });

    /* Comment Filter Dropdown */
    commentFilterBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      renderFilterOptions();
      commentFilterMenu?.classList.toggle("open");
    });

    function renderFilterOptions() {
      if (!commentFilterMenu) return;
      const list = post.comments || [];
      const hasImages = list.some((c) => Boolean(c.image));
      const hasCreator = list.some(
        (c) => c.author === post.author || (c.replies || []).some((r) => r.author === post.author)
      );

      if (commentSort === "image" && !hasImages) commentSort = "top";
      if (commentSort === "creator" && !hasCreator) commentSort = "top";

      const opts = [
        { key: "top", label: "Top" },
        { key: "newest", label: "Newest" }
      ];
      if (hasImages) opts.push({ key: "image", label: "With Image" });
      if (hasCreator) opts.push({ key: "creator", label: "With Creator" });

      const currentObj = opts.find((o) => o.key === commentSort) || opts[0];
      if (commentFilterLabel) commentFilterLabel.textContent = currentObj.label;

      commentFilterMenu.innerHTML = opts
        .map(
          (o) => `
          <button type="button" class="comment-filter-opt ${commentSort === o.key ? "active" : ""}" data-sort="${o.key}">
            <span>${o.label}</span>
            ${commentSort === o.key ? "✓" : ""}
          </button>
        `
        )
        .join("");

      commentFilterMenu.querySelectorAll(".comment-filter-opt").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          commentSort = btn.dataset.sort;
          commentFilterMenu.classList.remove("open");
          renderComments();
        });
      });
    }

    function renderComments() {
      if (!commentListBody) return;
      renderFilterOptions();
      const total = totalCommentCount();
      if (commentDrawerTitle) commentDrawerTitle.textContent = `${total} Comment${total === 1 ? "" : "s"}`;

      const commentActionCount = document.getElementById("postCommentCountLabel");
      if (commentActionCount) commentActionCount.textContent = String(total);

      let list = [...(post.comments || [])];
      if (commentSort === "image") {
        list = list.filter((c) => Boolean(c.image));
      } else if (commentSort === "creator") {
        list = list.filter(
          (c) => c.author === post.author || (c.replies || []).some((r) => r.author === post.author)
        );
      }

      if (commentSort === "newest") {
        list.sort((a, b) => (b.ts || 0) - (a.ts || 0));
      } else {
        list.sort((a, b) => ((b.likes || 0) - (b.dislikes || 0)) - ((a.likes || 0) - (a.dislikes || 0)));
      }

      // Pin shared comment to the very top if present
      if (sharedCommentId) {
        const sIdx = list.findIndex((c) => c.id === sharedCommentId);
        if (sIdx > -1) {
          const [pinned] = list.splice(sIdx, 1);
          list.unshift(pinned);
        }
      }

      if (!list.length) {
        commentListBody.innerHTML = `<p style="font-size:0.84rem; color:var(--text-secondary); text-align:center; padding:24px 0;">No comments yet.</p>`;
        return;
      }

      const uState = getUserState();
      const currentUser = getGuestName();

      commentListBody.innerHTML = list
        .map((c) => {
          const cLiked = uState.commentLikes.includes(c.id);
          const cDisliked = uState.commentDislikes.includes(c.id);
          const isCreator = c.author === post.author;
          const canDelete = currentUser === post.author || currentUser === c.author;
          const replies = c.replies || [];
          const isRepliesOpen = expandedRepliesSet.has(c.id);

          const repliesHtml = isRepliesOpen
            ? `<div class="replies-list">
                ${replies
                  .map((r, rIdx) => {
                    const rKey = `${c.id}_r_${r.id || rIdx}`;
                    const rLiked = uState.replyLikes.includes(rKey);
                    const rDisliked = uState.replyDislikes.includes(rKey);
                    const rCreator = r.author === post.author;
                    return `
                      <div class="reply-item" data-reply-cid="${esc(c.id)}" data-reply-author="${esc(r.author)}">
                        <div class="comment-top">
                          <span class="comment-author-badge">
                            <strong>@${esc(r.author)}</strong>
                            ${rCreator ? `<span class="creator-tag">Creator</span>` : ""}
                          </span>
                          <span>${esc(r.time)}</span>
                        </div>
                        <div class="comment-text-body">${esc(r.text)}</div>
                        <div class="comment-actions" style="margin-top:6px;">
                          <div class="comment-actions-left">
                            <button type="button" class="mini-btn r-like-btn ${rLiked ? "active-state" : ""}" data-cid="${esc(c.id)}" data-ridx="${rIdx}">
                              ${renderDualIcon("like", rLiked, 12)} <span>${r.likes || 0}</span>
                            </button>
                            <button type="button" class="mini-btn r-dislike-btn ${rDisliked ? "active-state" : ""}" data-cid="${esc(c.id)}" data-ridx="${rIdx}">
                              ${renderDualIcon("dislike", rDisliked, 12)} <span>${r.dislikes || 0}</span>
                            </button>
                            <button type="button" class="mini-btn r-reply-btn" data-cid="${esc(c.id)}" data-author="${esc(r.author)}">
                              Reply
                            </button>
                          </div>
                        </div>
                      </div>
                    `;
                  })
                  .join("")}
              </div>`
            : "";

          return `
            <div class="comment-item ${sharedCommentId === c.id ? "highlighted-share" : ""}" data-cid="${esc(c.id)}" data-author="${esc(c.author)}">
              <div class="comment-top">
                <span class="comment-author-badge">
                  <strong>@${esc(c.author)}</strong>
                  ${isCreator ? `<span class="creator-tag">Creator</span>` : ""}
                </span>
                <span>${esc(c.time)}</span>
              </div>
              <div class="comment-text-body">${esc(c.text)}</div>
              ${c.image ? `<img src="${c.image}" alt="Comment attachment" class="comment-attached-img" />` : ""}
              <div class="comment-actions">
                <div class="comment-actions-left">
                  <button type="button" class="mini-btn c-like-btn ${cLiked ? "active-state" : ""}" data-cid="${esc(c.id)}">
                    ${renderDualIcon("like", cLiked, 13)} <span>${c.likes || 0}</span>
                  </button>
                  <button type="button" class="mini-btn c-dislike-btn ${cDisliked ? "active-state" : ""}" data-cid="${esc(c.id)}">
                    ${renderDualIcon("dislike", cDisliked, 13)} <span>${c.dislikes || 0}</span>
                  </button>
                  <button type="button" class="mini-btn c-reply-btn" data-cid="${esc(c.id)}" data-author="${esc(c.author)}">
                    Reply
                  </button>
                </div>
                <div class="comment-actions-right">
                  <button type="button" class="mini-btn c-share-btn" data-cid="${esc(c.id)}" title="Share comment">
                    ${renderDualIcon("share", false, 12)}
                  </button>
                  <div class="more-menu-wrap">
                    <button type="button" class="mini-btn c-more-btn" aria-label="More">
                      <i data-lucide="more-vertical" size="13"></i>
                    </button>
                    <div class="popover-dropdown">
                      <button type="button" class="popover-item c-report-btn" data-cid="${esc(c.id)}">
                        <i data-lucide="flag" size="13"></i> Report comment
                      </button>
                      ${
                        canDelete
                          ? `<button type="button" class="popover-item danger c-delete-btn" data-cid="${esc(c.id)}">
                              <i data-lucide="trash-2" size="13"></i> Delete comment
                            </button>`
                          : ""
                      }
                    </div>
                  </div>
                </div>
              </div>
              ${
                replies.length
                  ? `<button type="button" class="view-replies-btn" data-cid="${esc(c.id)}">
                      <i data-lucide="${isRepliesOpen ? "chevron-up" : "chevron-down"}" size="13"></i>
                      ${isRepliesOpen ? "Hide replies" : `View ${replies.length} ${replies.length === 1 ? "reply" : "replies"}`}
                    </button>`
                  : ""
              }
              ${repliesHtml}
            </div>
          `;
        })
        .join("");

      if (window.lucide) window.lucide.createIcons();

      // Zoom attached image
      commentListBody.querySelectorAll(".comment-attached-img").forEach((img) => {
        img.addEventListener("click", (e) => {
          e.stopPropagation();
          openZoom(img.src);
        });
      });

      // Toggle replies
      commentListBody.querySelectorAll(".view-replies-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cid = btn.dataset.cid;
          if (expandedRepliesSet.has(cid)) expandedRepliesSet.delete(cid);
          else expandedRepliesSet.add(cid);
          renderComments();
        });
      });

      // Comment Like / Dislike
      commentListBody.querySelectorAll(".c-like-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cid = btn.dataset.cid;
          const target = post.comments.find((x) => x.id === cid);
          if (!target) return;
          const st = getUserState();
          if (st.commentLikes.includes(cid)) {
            st.commentLikes = st.commentLikes.filter((x) => x !== cid);
            target.likes = Math.max(0, (target.likes || 0) - 1);
          } else {
            st.commentLikes.push(cid);
            target.likes = (target.likes || 0) + 1;
            if (st.commentDislikes.includes(cid)) {
              st.commentDislikes = st.commentDislikes.filter((x) => x !== cid);
              target.dislikes = Math.max(0, (target.dislikes || 0) - 1);
            }
          }
          saveUserState(st);
          savePosts(posts);
          renderComments();
        });
      });

      commentListBody.querySelectorAll(".c-dislike-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cid = btn.dataset.cid;
          const target = post.comments.find((x) => x.id === cid);
          if (!target) return;
          const st = getUserState();
          if (st.commentDislikes.includes(cid)) {
            st.commentDislikes = st.commentDislikes.filter((x) => x !== cid);
            target.dislikes = Math.max(0, (target.dislikes || 0) - 1);
          } else {
            st.commentDislikes.push(cid);
            target.dislikes = (target.dislikes || 0) + 1;
            if (st.commentLikes.includes(cid)) {
              st.commentLikes = st.commentLikes.filter((x) => x !== cid);
              target.likes = Math.max(0, (target.likes || 0) - 1);
            }
          }
          saveUserState(st);
          savePosts(posts);
          renderComments();
        });
      });

      // Reply Like / Dislike
      commentListBody.querySelectorAll(".r-like-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cid = btn.dataset.cid;
          const rIdx = Number(btn.dataset.ridx);
          const target = post.comments.find((x) => x.id === cid);
          const rep = target?.replies?.[rIdx];
          if (!rep) return;
          const rKey = `${cid}_r_${rep.id || rIdx}`;
          const st = getUserState();
          if (st.replyLikes.includes(rKey)) {
            st.replyLikes = st.replyLikes.filter((x) => x !== rKey);
            rep.likes = Math.max(0, (rep.likes || 0) - 1);
          } else {
            st.replyLikes.push(rKey);
            rep.likes = (rep.likes || 0) + 1;
            if (st.replyDislikes.includes(rKey)) {
              st.replyDislikes = st.replyDislikes.filter((x) => x !== rKey);
              rep.dislikes = Math.max(0, (rep.dislikes || 0) - 1);
            }
          }
          saveUserState(st);
          savePosts(posts);
          renderComments();
        });
      });

      commentListBody.querySelectorAll(".r-dislike-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cid = btn.dataset.cid;
          const rIdx = Number(btn.dataset.ridx);
          const target = post.comments.find((x) => x.id === cid);
          const rep = target?.replies?.[rIdx];
          if (!rep) return;
          const rKey = `${cid}_r_${rep.id || rIdx}`;
          const st = getUserState();
          if (st.replyDislikes.includes(rKey)) {
            st.replyDislikes = st.replyDislikes.filter((x) => x !== rKey);
            rep.dislikes = Math.max(0, (rep.dislikes || 0) - 1);
          } else {
            st.replyDislikes.push(rKey);
            rep.dislikes = (rep.dislikes || 0) + 1;
            if (st.replyLikes.includes(rKey)) {
              st.replyLikes = st.replyLikes.filter((x) => x !== rKey);
              rep.likes = Math.max(0, (rep.likes || 0) - 1);
            }
          }
          saveUserState(st);
          savePosts(posts);
          renderComments();
        });
      });

      // Trigger reply mode
      function startReply(cid, authorName) {
        activeReplyTarget = { commentId: cid, replyToName: authorName };
        if (replyBanner && replyBannerText) {
          replyBannerText.textContent = `Replying to @${authorName}`;
          replyBanner.style.display = "flex";
        }
        commentInput?.focus();
      }

      commentListBody.querySelectorAll(".c-reply-btn, .r-reply-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          startReply(btn.dataset.cid, btn.dataset.author);
        });
      });

      // Clicking a comment or reply body also opens reply
      commentListBody.querySelectorAll(".comment-item").forEach((card) => {
        card.addEventListener("click", (e) => {
          if (e.target.closest("button") || e.target.closest(".more-menu-wrap") || e.target.closest(".comment-attached-img")) return;
          const repCard = e.target.closest(".reply-item");
          if (repCard) {
            startReply(repCard.dataset.replyCid, repCard.dataset.replyAuthor);
          } else {
            startReply(card.dataset.cid, card.dataset.author);
          }
        });
      });

      // Share individual comment with direct deep link
      commentListBody.querySelectorAll(".c-share-btn").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const u = new URL(window.location.href);
          u.searchParams.set("id", post.id);
          u.searchParams.set("comment", btn.dataset.cid);
          const shareUrl = u.toString();
          if (navigator.share) {
            try {
              await navigator.share({ title: `${post.title} — Comment`, url: shareUrl });
            } catch {}
          } else {
            await navigator.clipboard.writeText(shareUrl);
            alert("Comment link copied!");
          }
        });
      });

      // 3-dot dropdown on comment
      commentListBody.querySelectorAll(".c-more-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const menu = btn.parentElement.querySelector(".popover-dropdown");
          document.querySelectorAll(".popover-dropdown.open").forEach((m) => {
            if (m !== menu) m.classList.remove("open");
          });
          menu?.classList.toggle("open");
        });
      });

      commentListBody.querySelectorAll(".c-report-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          document.querySelectorAll(".popover-dropdown.open").forEach((m) => m.classList.remove("open"));
          alert("Comment reported. Thank you for helping keep the community safe.");
        });
      });

      commentListBody.querySelectorAll(".c-delete-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cid = btn.dataset.cid;
          post.comments = (post.comments || []).filter((x) => x.id !== cid);
          savePosts(posts);
          renderComments();
        });
      });
    }

    /* Composer image attachment (max 1) */
    pickCommentImgBtn?.addEventListener("click", () => commentImageInput?.click());
    commentImageInput?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        pendingCommentImage = String(reader.result || "");
        if (commentImgPreviewEl) commentImgPreviewEl.src = pendingCommentImage;
        if (commentImgPreview) commentImgPreview.style.display = "block";
      };
      reader.readAsDataURL(file);
      commentImageInput.value = "";
    });

    removeCommentImgBtn?.addEventListener("click", () => {
      pendingCommentImage = "";
      if (commentImgPreview) commentImgPreview.style.display = "none";
      if (commentImgPreviewEl) commentImgPreviewEl.src = "";
    });

    /* Emoji quick bar */
    document.querySelectorAll(".emoji-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!commentInput) return;
        commentInput.value += btn.textContent;
        commentInput.focus();
      });
    });

    /* Submit comment / reply */
    commentForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const rawText = (commentInput?.value || "").trim();
      if (!rawText && !pendingCommentImage) return;

      const author = getGuestName();
      const nowLabel = "Just now";
      const nowTs = Date.now();

      if (activeReplyTarget) {
        const parent = (post.comments || []).find((c) => c.id === activeReplyTarget.commentId);
        if (parent) {
          parent.replies = parent.replies || [];
          const mentionPrefix =
            activeReplyTarget.replyToName && activeReplyTarget.replyToName !== parent.author
              ? `@${activeReplyTarget.replyToName} `
              : "";
          parent.replies.push({
            id: "r-" + nowTs,
            author,
            time: nowLabel,
            ts: nowTs,
            text: `${mentionPrefix}${rawText}`.trim(),
            likes: 0,
            dislikes: 0
          });
          expandedRepliesSet.add(parent.id);
        }
        activeReplyTarget = null;
        if (replyBanner) replyBanner.style.display = "none";
      } else {
        post.comments = post.comments || [];
        post.comments.unshift({
          id: "c-" + nowTs,
          author,
          time: nowLabel,
          ts: nowTs,
          text: rawText,
          image: pendingCommentImage || "",
          likes: 0,
          dislikes: 0,
          replies: []
        });
      }

      pendingCommentImage = "";
      if (commentImgPreview) commentImgPreview.style.display = "none";
      if (commentInput) commentInput.value = "";
      savePosts(posts);
      renderComments();
    });

    /* Render Main Post Content */
    function renderPostContent() {
      const uState = getUserState();
      const isLiked = uState.liked.includes(post.id);
      const isDisliked = uState.disliked.includes(post.id);
      const isFav = uState.favorited.includes(post.id);
      const isPostOwner = getGuestName() === post.author;

      const tagsHtml = (post.tags || []).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("");

      const fullDesc = post.description || "";
      const needsTruncate = fullDesc.length > DESC_PREVIEW_CHARS;
      const shownDesc = needsTruncate && !descExpanded ? fullDesc.slice(0, DESC_PREVIEW_CHARS) + "..." : fullDesc;

      const scriptsHtml = (post.scripts || []).length
        ? `<div class="section-card">
            <div class="form-label" style="margin-bottom:10px;">Scripts</div>
            ${post.scripts
              .map(
                (s) => `
              <div class="code-block-card">
                <div class="code-block-header">
                  <span>${esc(s.locationLabel || "Script")}</span>
                  <button type="button" class="copy-icon-btn" data-copy="${esc(s.code)}" aria-label="Copy">
                    <i data-lucide="copy" size="13"></i>
                    <span class="copy-label-anim">Copied</span>
                  </button>
                </div>
                <div class="code-scroll-area">
                  <pre class="code-block-pre">${highlightScript(s.code)}</pre>
                </div>
              </div>
            `
              )
              .join("")}
          </div>`
        : "";

      const assetsHtml = (post.assets || []).length
        ? `<div class="section-card">
            <div class="form-label" style="margin-bottom:10px;">AssetIDs</div>
            ${post.assets
              .map(
                (a) => `
              <div class="dynamic-item-box" style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <div>
                  <div style="font-weight:700; font-size:0.84rem;">${esc(a.label)}</div>
                  <div class="mono-box" style="color:var(--text-secondary); margin-top:2px;">${esc(a.id)}</div>
                </div>
                <button type="button" class="copy-icon-btn" data-copy="${esc(a.id)}" aria-label="Copy">
                  <i data-lucide="copy" size="13"></i>
                  <span class="copy-label-anim">Copied</span>
                </button>
              </div>
            `
              )
              .join("")}
          </div>`
        : "";

      const linksHtml =
        post.tutorialUrl || post.websiteUrl
          ? `<div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
              ${
                post.tutorialUrl
                  ? `<a href="${esc(post.tutorialUrl)}" target="_blank" rel="noopener" class="btn-ghost"><i data-lucide="play-circle" size="15"></i> Tutorial</a>`
                  : ""
              }
              ${
                post.websiteUrl
                  ? `<a href="${esc(post.websiteUrl)}" target="_blank" rel="noopener" class="btn-main"><i data-lucide="external-link" size="15"></i> Open Website</a>`
                  : ""
              }
            </div>`
          : "";

      container.innerHTML = `
        <div class="post-thumb-glow-wrap">
          <div class="post-ambient-glow" id="postAmbientGlow" style="--post-glow-color:${esc(post.glossColor || "rgba(59,130,246,0.45)")};"></div>
          <div class="roblox-carousel" id="postCarousel">
            <div class="carousel-track" id="carouselTrack">
              ${thumbs
                .map(
                  (src, i) => `
                <div class="carousel-slide-item">
                  <img src="${src}" alt="${esc(post.title)} slide ${i + 1}" />
                </div>
              `
                )
                .join("")}
            </div>
            ${
              thumbs.length > 1
                ? `<button type="button" class="carousel-nav-btn prev" id="carouselPrevBtn" aria-label="Previous"><i data-lucide="chevron-left" size="18"></i></button>
                   <button type="button" class="carousel-nav-btn next" id="carouselNextBtn" aria-label="Next"><i data-lucide="chevron-right" size="18"></i></button>
                   <div class="carousel-dots" id="carouselDots">
                     ${thumbs
                       .map(
                         (_, i) => `
                       <button type="button" class="carousel-dot ${i === 0 ? "active" : ""}" data-slide="${i}" aria-label="Slide ${i + 1}">
                         <span class="carousel-dot-fill"></span>
                       </button>
                     `
                       )
                       .join("")}
                   </div>`
                : ""
            }
          </div>
        </div>

        <div class="post-meta-tags-row">
          <span class="cat-pill">${esc(post.category)}</span>
          <div class="h-scroll-fade-wrap post-tags-fade-wrap" id="postTagsFadeWrap">
            <div class="edge-fade-left"></div>
            <div class="post-tags-scroll" id="postTagsScroll">${tagsHtml}</div>
            <div class="edge-fade-right"></div>
          </div>
        </div>

        <h1 class="post-hero-title" style="font-size:1.34rem;">${esc(post.title)}</h1>

        <div class="post-author-meta">
          <span>@${esc(post.author)}</span>
          <span>•</span>
          <span>${esc(post.createdAt)}</span>
          <span>•</span>
          <span class="post-view-inline"><i data-lucide="eye" size="14"></i> ${post.views || 1}</span>
        </div>

        <div class="actions-bar">
          <div class="actions-left">
            <div class="yt-pill-group">
              <button type="button" class="yt-pill-btn ${isLiked ? "active-state" : ""}" id="postLikeBtn" aria-label="Like">
                ${renderDualIcon("like", isLiked, 15)}
                <span>${post.likes || 0}</span>
              </button>
              <div class="yt-pill-divider"></div>
              <button type="button" class="yt-pill-btn ${isDisliked ? "active-state" : ""}" id="postDislikeBtn" aria-label="Dislike">
                ${renderDualIcon("dislike", isDisliked, 15)}
              </button>
            </div>

            <button type="button" class="yt-single-pill" id="postCommentBtn" aria-label="Comments">
              ${renderDualIcon("comment", false, 15)}
              <span id="postCommentCountLabel">${totalCommentCount()}</span>
            </button>

            <button type="button" class="yt-single-pill ${isFav ? "active-state" : ""}" id="postFavBtn" aria-label="Favorite">
              ${renderDualIcon("favorite", isFav, 15)}
              <span>${post.favorites || 0}</span>
            </button>
          </div>

          <div class="actions-right">
            <div class="yt-pill-group">
              <button type="button" class="yt-pill-btn" id="postShareBtn" aria-label="Share">
                ${renderDualIcon("share", false, 15)}
              </button>
              <div class="yt-pill-divider"></div>
              <div class="more-menu-wrap">
                <button type="button" class="yt-pill-btn" id="postMoreBtn" aria-label="More options">
                  <i data-lucide="more-vertical" size="15"></i>
                </button>
                <div class="popover-dropdown" id="postMoreDropdown">
                  <button type="button" class="popover-item" id="reportPostBtn">
                    <i data-lucide="flag" size="14"></i> Report post
                  </button>
                  ${
                    isPostOwner
                      ? `<button type="button" class="popover-item danger" id="deletePostBtn">
                          <i data-lucide="trash-2" size="14"></i> Delete post
                        </button>`
                      : ""
                  }
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="section-card">
          <div class="form-label" style="margin-bottom:6px;">Description</div>
          <div class="desc-text" id="postDescText">${esc(shownDesc)}${
            needsTruncate
              ? ` <button type="button" class="desc-toggle-btn" id="descToggleBtn">${descExpanded ? "less" : "more"}</button>`
              : ""
          }</div>
        </div>

        ${linksHtml}
        ${scriptsHtml}
        ${assetsHtml}
      `;

      if (window.lucide) window.lucide.createIcons();

      // Bind horizontal edge fade for post hashtags
      bindHorizontalEdgeFade(document.getElementById("postTagsFadeWrap"), document.getElementById("postTagsScroll"));

      // Description expand/collapse
      document.getElementById("descToggleBtn")?.addEventListener("click", () => {
        descExpanded = !descExpanded;
        renderPostContent();
      });

      // Like / Dislike / Comment / Favorite / Share / More
      document.getElementById("postLikeBtn")?.addEventListener("click", () => {
        const st = getUserState();
        if (st.liked.includes(post.id)) {
          st.liked = st.liked.filter((x) => x !== post.id);
          post.likes = Math.max(0, (post.likes || 0) - 1);
        } else {
          st.liked.push(post.id);
          post.likes = (post.likes || 0) + 1;
          if (st.disliked.includes(post.id)) {
            st.disliked = st.disliked.filter((x) => x !== post.id);
            post.dislikes = Math.max(0, (post.dislikes || 0) - 1);
          }
        }
        saveUserState(st);
        savePosts(posts);
        renderPostContent();
      });

      document.getElementById("postDislikeBtn")?.addEventListener("click", () => {
        const st = getUserState();
        if (st.disliked.includes(post.id)) {
          st.disliked = st.disliked.filter((x) => x !== post.id);
          post.dislikes = Math.max(0, (post.dislikes || 0) - 1);
        } else {
          st.disliked.push(post.id);
          post.dislikes = (post.dislikes || 0) + 1;
          if (st.liked.includes(post.id)) {
            st.liked = st.liked.filter((x) => x !== post.id);
            post.likes = Math.max(0, (post.likes || 0) - 1);
          }
        }
        saveUserState(st);
        savePosts(posts);
        renderPostContent();
      });

      document.getElementById("postCommentBtn")?.addEventListener("click", openComments);

      document.getElementById("postFavBtn")?.addEventListener("click", () => {
        const st = getUserState();
        if (st.favorited.includes(post.id)) {
          st.favorited = st.favorited.filter((x) => x !== post.id);
          post.favorites = Math.max(0, (post.favorites || 0) - 1);
        } else {
          st.favorited.push(post.id);
          post.favorites = (post.favorites || 0) + 1;
        }
        saveUserState(st);
        savePosts(posts);
        renderPostContent();
      });

      document.getElementById("postShareBtn")?.addEventListener("click", async () => {
        const shareUrl = window.location.href;
        if (navigator.share) {
          try {
            await navigator.share({ title: post.title, text: post.description, url: shareUrl });
          } catch {}
        } else {
          await navigator.clipboard.writeText(shareUrl);
          alert("Post link copied!");
        }
      });

      document.getElementById("postMoreBtn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById("postMoreDropdown")?.classList.toggle("open");
      });

      document.getElementById("reportPostBtn")?.addEventListener("click", () => {
        document.getElementById("postMoreDropdown")?.classList.remove("open");
        alert("Post reported. Thank you!");
      });

      document.getElementById("deletePostBtn")?.addEventListener("click", () => {
        if (!confirm("Delete this post permanently?")) return;
        const nextPosts = loadPosts().filter((x) => x.id !== post.id);
        savePosts(nextPosts);
        window.location.href = "../";
      });

      // Boxed Copy buttons with smooth width expand
      container.querySelectorAll(".copy-icon-btn").forEach((btn) => {
        let timer = null;
        btn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(btn.dataset.copy || "");
            btn.classList.add("expanded");
            clearTimeout(timer);
            timer = setTimeout(() => btn.classList.remove("expanded"), 1500);
          } catch {}
        });
      });

      // Carousel Real Track Sliding (No brightness/opacity flicker)
      const carousel = document.getElementById("postCarousel");
      const track = document.getElementById("carouselTrack");
      const glowEl = document.getElementById("postAmbientGlow");
      const prevBtn = document.getElementById("carouselPrevBtn");
      const nextBtn = document.getElementById("carouselNextBtn");
      const dotsWrap = document.getElementById("carouselDots");

      Promise.all(thumbs.map((src) => extractGlossColor(src))).then((colors) => {
        perSlideGlow = colors;
        if (glowEl && perSlideGlow[slideIndex]) {
          glowEl.style.setProperty("--post-glow-color", perSlideGlow[slideIndex]);
        }
      });

      function updateDots() {
        if (!dotsWrap) return;
        dotsWrap.querySelectorAll(".carousel-dot").forEach((d, idxDot) => {
          const active = idxDot === slideIndex;
          d.classList.toggle("active", active);
          if (active) {
            const fill = d.querySelector(".carousel-dot-fill");
            if (fill) {
              fill.style.animation = "none";
              void fill.offsetWidth;
              fill.style.animation = "";
            }
          }
        });
      }

      function goToSlide(nextIdx) {
        if (thumbs.length <= 1) return;
        slideIndex = (nextIdx + thumbs.length) % thumbs.length;
        if (track) {
          track.style.transition = "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)";
          track.style.transform = `translateX(-${slideIndex * 100}%)`;
        }
        if (glowEl && perSlideGlow[slideIndex]) {
          glowEl.style.setProperty("--post-glow-color", perSlideGlow[slideIndex]);
        }
        updateDots();
        restartAutoSlide();
      }

      function restartAutoSlide() {
        clearInterval(autoSlideTimer);
        if (thumbs.length <= 1) return;
        autoSlideTimer = setInterval(() => goToSlide(slideIndex + 1), 5000);
      }

      prevBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        goToSlide(slideIndex - 1);
      });
      nextBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        goToSlide(slideIndex + 1);
      });

      dotsWrap?.querySelectorAll(".carousel-dot").forEach((dot) => {
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          goToSlide(Number(dot.dataset.slide));
        });
      });

      let hideArrowsTimer = null;
      carousel?.addEventListener("mousemove", () => {
        prevBtn?.classList.add("visible");
        nextBtn?.classList.add("visible");
        clearTimeout(hideArrowsTimer);
        hideArrowsTimer = setTimeout(() => {
          prevBtn?.classList.remove("visible");
          nextBtn?.classList.remove("visible");
        }, 1600);
      });
      carousel?.addEventListener("mouseleave", () => {
        prevBtn?.classList.remove("visible");
        nextBtn?.classList.remove("visible");
      });

      // Live finger/pointer drag on carousel track
      let touchStartX = 0;
      let touchDeltaX = 0;
      let isDraggingSlide = false;

      carousel?.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        touchStartX = e.clientX;
        touchDeltaX = 0;
        isDraggingSlide = true;
        clearInterval(autoSlideTimer);
        if (track && thumbs.length > 1) track.style.transition = "none";
      });

      carousel?.addEventListener("pointermove", (e) => {
        if (!isDraggingSlide || thumbs.length <= 1) return;
        touchDeltaX = e.clientX - touchStartX;
        const width = carousel.clientWidth || 1;
        const offsetPct = (-slideIndex * 100) + (touchDeltaX / width) * 100;
        if (track) track.style.transform = `translateX(${offsetPct}%)`;
      });

      carousel?.addEventListener("pointerup", () => {
        if (!isDraggingSlide) return;
        isDraggingSlide = false;
        if (Math.abs(touchDeltaX) > 42 && thumbs.length > 1) {
          goToSlide(touchDeltaX < 0 ? slideIndex + 1 : slideIndex - 1);
        } else {
          if (track) {
            track.style.transition = "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)";
            track.style.transform = `translateX(-${slideIndex * 100}%)`;
          }
          if (Math.abs(touchDeltaX) < 8) {
            openZoom(thumbs[slideIndex]);
          }
          restartAutoSlide();
        }
      });

      carousel?.addEventListener("pointercancel", () => {
        if (!isDraggingSlide) return;
        isDraggingSlide = false;
        if (track) {
          track.style.transition = "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)";
          track.style.transform = `translateX(-${slideIndex * 100}%)`;
        }
        restartAutoSlide();
      });

      restartAutoSlide();
    }

    renderPostContent();

    // Auto-open comment drawer when opened via shared comment link
    if (sharedCommentId) {
      setTimeout(() => openComments(), 180);
    }
  }, SKELETON_MIN_MS);
}

/* ================= PROFILE PAGE ================= */
function initProfile() {
  const skel = document.getElementById("profileSkeleton");
  const content = document.getElementById("profileContent");
  const tabGrid = document.getElementById("profileTabGrid");
  const tabs = document.querySelectorAll(".profile-tab");

  const editBackdrop = document.getElementById("editProfileBackdrop");
  const editDrawer = document.getElementById("editProfileDrawer");
  const openEditBtn = document.getElementById("openEditProfileBtn");
  const closeEditBtn = document.getElementById("closeEditProfileBtn");
  const editForm = document.getElementById("editProfileForm");

  const bannerPickCard = document.getElementById("editBannerPickCard");
  const bannerFileInput = document.getElementById("editBannerFile");
  const bannerPreview = document.getElementById("editBannerPreview");

  const avatarPickCard = document.getElementById("editAvatarPickCard");
  const avatarFileInput = document.getElementById("editAvatarFile");
  const avatarPreview = document.getElementById("editAvatarPreview");

  let activeTab = "posts";
  let draftBanner = "";
  let draftAvatar = "";

  function renderProfileHeader() {
    const p = getProfileData();
    document.getElementById("profileBannerImg").src = p.banner || DEFAULT_BANNER;
    document.getElementById("profileAvatarImg").src = p.avatar || DEFAULT_AVATAR;
    document.getElementById("profileDisplayName").textContent = p.name;
    document.getElementById("profileHandle").textContent = `@${p.username}`;
    document.getElementById("profileBioText").textContent = p.bio || "";
    const linkWrap = document.getElementById("profileLinkWrap");
    if (p.link) {
      linkWrap.innerHTML = `<a href="${esc(p.link)}" target="_blank" rel="noopener" class="profile-link-chip"><i data-lucide="link" size="13"></i> ${esc(p.link)}</a>`;
    } else {
      linkWrap.innerHTML = "";
    }
    document.querySelectorAll("#menuUsername").forEach((el) => (el.textContent = p.name));
    document.querySelectorAll("#menuAvatar").forEach((el) => (el.src = p.avatar || DEFAULT_AVATAR));
    if (window.lucide) window.lucide.createIcons();
  }

  function renderProfileTabPosts() {
    const posts = loadPosts();
    const prof = getProfileData();
    const uState = getUserState();

    let filtered = [];
    if (activeTab === "posts") {
      filtered = posts.filter((x) => x.author === prof.name);
    } else if (activeTab === "favorites") {
      filtered = posts.filter((x) => uState.favorited.includes(x.id));
    } else if (activeTab === "likes") {
      filtered = posts.filter((x) => uState.liked.includes(x.id));
    }

    if (!filtered.length) {
      tabGrid.innerHTML = `<p style="color:var(--text-secondary); grid-column:1/-1; text-align:center; padding:28px;">Nothing here yet.</p>`;
      return;
    }

    tabGrid.innerHTML = filtered
      .map((p) => {
        const thumb = (p.thumbnails && p.thumbnails[0]) || "https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz";
        const tags = (p.tags || []).slice(0, 3).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("");
        return `
          <a href="../post/?id=${esc(p.id)}" class="post-card">
            <div class="home-thumb-box">
              <img src="${thumb}" alt="${esc(p.title)}" loading="lazy" />
              <div class="home-glossy-shadow" style="--gloss-color:${esc(p.glossColor || "rgba(59,130,246,0.45)")};"></div>
            </div>
            <div class="card-body">
              <div class="meta-inline">
                <span class="cat-pill">${esc(p.category)}</span>
                ${tags}
              </div>
              <h3 class="card-title">${esc(p.title)}</h3>
              <div class="card-footer-info">
                <span>@${esc(p.author)}</span>
                <span>${esc(p.createdAt)}</span>
              </div>
            </div>
          </a>
        `;
      })
      .join("");
  }

  setTimeout(() => {
    if (skel) skel.style.display = "none";
    if (content) content.style.display = "block";
    renderProfileHeader();
    renderProfileTabPosts();
  }, SKELETON_MIN_MS);

  tabs.forEach((t) => {
    t.addEventListener("click", () => {
      tabs.forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      activeTab = t.dataset.tab;
      renderProfileTabPosts();
    });
  });

  function openEditSheet() {
    const p = getProfileData();
    draftBanner = p.banner || DEFAULT_BANNER;
    draftAvatar = p.avatar || DEFAULT_AVATAR;
    bannerPreview.src = draftBanner;
    avatarPreview.src = draftAvatar;
    document.getElementById("editNameInput").value = p.name || "";
    document.getElementById("editUsernameInput").value = p.username || "";
    document.getElementById("editBioInput").value = p.bio || "";
    document.getElementById("editLinkInput").value = p.link || "";
    editDrawer?.classList.add("open");
    editBackdrop?.classList.add("open");
    document.body.classList.add("modal-locked");
  }

  function closeEditSheet() {
    editDrawer?.classList.remove("open");
    editBackdrop?.classList.remove("open");
    document.body.classList.remove("modal-locked");
  }

  openEditBtn?.addEventListener("click", openEditSheet);
  closeEditBtn?.addEventListener("click", closeEditSheet);
  editBackdrop?.addEventListener("click", closeEditSheet);

  bannerPickCard?.addEventListener("click", () => bannerFileInput?.click());
  bannerFileInput?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    draftBanner = await cropImageToAspect(f, 1280, 440);
    bannerPreview.src = draftBanner;
  });

  avatarPickCard?.addEventListener("click", () => avatarFileInput?.click());
  avatarFileInput?.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    draftAvatar = await cropImageToAspect(f, 400, 400);
    avatarPreview.src = draftAvatar;
  });

  editForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const prev = getProfileData();
    const nextName = document.getElementById("editNameInput").value.trim() || prev.name;
    const updated = {
      name: nextName,
      username: document.getElementById("editUsernameInput").value.trim().replace(/^@/, "") || prev.username,
      bio: document.getElementById("editBioInput").value.trim(),
      link: document.getElementById("editLinkInput").value.trim(),
      banner: draftBanner || prev.banner,
      avatar: draftAvatar || prev.avatar
    };
    saveProfileData(updated);
    renderProfileHeader();
    renderProfileTabPosts();
    closeEditSheet();
  });
}
