const DEFAULT_AVATAR = "https://tr.rbxcdn.com/30DAY-AvatarHeadshot-Default-Png/150/150/AvatarHeadshot/Png/noFilter";
const DEFAULT_BANNER = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="480"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="55%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="1200" height="480" fill="url(#g)"/></svg>');
const DESC_MAX_CHARS = 60000;
const DESC_PREVIEW_CHARS = 260;
const SKELETON_MIN_MS = 700;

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
    favorites: 14,
    comments: [
      {
        id: "c-1",
        author: "Alvaro_RBLX",
        time: "15m ago",
        text: "Clean and easy to drop into ReplicatedStorage.",
        likes: 3,
        replies: [{ author: "Guest_Builder", time: "5m ago", text: "Thanks!" }]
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
  return JSON.parse(localStorage.getItem("slshare_user_state_v4") || '{"liked":[],"favorited":[],"commentLikes":[],"replyLikes":[]}');
}

function saveUserState(state) {
  localStorage.setItem("slshare_user_state_v4", JSON.stringify(state));
}

function esc(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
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

/* Downward-only repeatable GSAP animations across all pages */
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
  if (window.gsap) {
    gsap.from(".navbar", { y: -14, opacity: 0, duration: 0.5, ease: "power3.out" });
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
    if (searchInput) {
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
      const q = query.toLowerCase();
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
            <a href="post.html?id=${esc(p.id)}" class="post-card home-anim-item">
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
      chips.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCat = btn.dataset.cat;
      runWithSkeleton();
    });
  });

  searchInput?.addEventListener("input", (e) => {
    query = e.target.value;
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

  dropzone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async (e) => {
    for (const f of Array.from(e.target.files || [])) {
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

    const thumbs = thumbs16x9.length ? thumbs16x9 : ["https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz"];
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
      favorites: 0,
      comments: []
    };

    const posts = loadPosts();
    posts.unshift(newPost);
    savePosts(posts);
    window.location.href = `post.html?id=${newPost.id}`;
  });
}

/* ================= POST DETAIL ================= */
function initPostDetail() {
  const container = document.getElementById("postDetailView");
  const lightbox = document.getElementById("thumbLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const closeLightboxBtn = document.getElementById("closeLightboxBtn");

  const drawer = document.getElementById("commentDrawer");
  const backdrop = document.getElementById("commentBackdrop");
  const openFab = document.getElementById("openCommentFab");
  const closeDrawerBtn = document.getElementById("closeCommentBtn");
  const dragZone = document.getElementById("commentDragZone");
  const commentListBody = document.getElementById("commentListBody");
  const commentDrawerTitle = document.getElementById("commentDrawerTitle");
  const commentForm = document.getElementById("commentForm");
  const commentInput = document.getElementById("commentInput");
  const replyBanner = document.getElementById("replyBanner");
  const replyBannerText = document.getElementById("replyBannerText");
  const cancelReplyBtn = document.getElementById("cancelReplyBtn");

  container.innerHTML = `
    <div class="skel" style="aspect-ratio:16/9; width:100%; border-radius:16px; margin-bottom:14px;"></div>
    <div class="skel" style="height:24px; width:70%; margin-bottom:10px;"></div>
    <div class="skel" style="height:90px; width:100%;"></div>
  `;

  setTimeout(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    const posts = loadPosts();
    const idx = posts.findIndex((p) => p.id === id);

    if (idx === -1) {
      container.innerHTML = `<p>Post not found. <a href="index.html" style="color:var(--accent);">Back</a></p>`;
      return;
    }

    const post = posts[idx];
    post.views = (post.views || 0) + 1;
    savePosts(posts);

    const thumbs = post.thumbnails && post.thumbnails.length ? post.thumbnails : ["https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz"];
    let slideIndex = 0;
    let slideDir = "next";
    let autoSlideTimer = null;
    let descExpanded = false;
    let perSlideGlow = [];
    let activeReplyCommentIdx = null;
    let drawerOpen = false;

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

    function openComments() {
      drawerOpen = true;
      drawer?.classList.remove("expanded");
      drawer?.classList.add("open");
      backdrop?.classList.add("open");
      document.body.classList.add("modal-locked");
      renderComments();
    }

    function closeComments() {
      drawerOpen = false;
      activeReplyCommentIdx = null;
      if (replyBanner) replyBanner.style.display = "none";
      drawer?.classList.remove("open", "expanded");
      if (drawer) drawer.style.height = "";
      backdrop?.classList.remove("open");
      document.body.classList.remove("modal-locked");
    }

    openFab?.addEventListener("click", openComments);
    closeDrawerBtn?.addEventListener("click", closeComments);
    backdrop?.addEventListener("click", closeComments);

    cancelReplyBtn?.addEventListener("click", () => {
      activeReplyCommentIdx = null;
      if (replyBanner) replyBanner.style.display = "none";
    });

    /* Mobile drag up/down on comment top header */
    let dragStartY = 0;
    let dragStartH = 0;
    dragZone?.addEventListener("pointerdown", (e) => {
      if (window.innerWidth >= 900) return;
      if (e.target.closest("button")) return;
      dragStartY = e.clientY;
      dragStartH = drawer.getBoundingClientRect().height;
      dragZone.setPointerCapture(e.pointerId);
      drawer.style.transition = "none";
    });

    dragZone?.addEventListener("pointermove", (e) => {
      if (window.innerWidth >= 900 || !dragStartY) return;
      const dy = dragStartY - e.clientY;
      const nextH = Math.max(110, Math.min(window.innerHeight * 0.92, dragStartH + dy));
      drawer.style.height = `${nextH}px`;
    });

    dragZone?.addEventListener("pointerup", (e) => {
      if (window.innerWidth >= 900 || !dragStartY) return;
      const dy = dragStartY - e.clientY;
      dragStartY = 0;
      drawer.style.transition = "";
      if (dy < -55) {
        closeComments();
      } else if (dy > 40) {
        drawer.style.height = "";
        drawer.classList.add("expanded");
      } else {
        drawer.style.height = "";
      }
    });

    function renderComments() {
      const st = getUserState();
      st.commentLikes = st.commentLikes || [];
      st.replyLikes = st.replyLikes || [];

      if (commentDrawerTitle) {
        commentDrawerTitle.textContent = `${totalCommentCount()} Comments`;
      }

      const list = post.comments || [];
      if (!list.length) {
        commentListBody.innerHTML = `<p style="font-size:0.82rem; color:var(--text-secondary); text-align:center; padding:18px;">No comments yet.</p>`;
        if (window.lucide) window.lucide.createIcons();
        return;
      }

      commentListBody.innerHTML = list.map((c, cIdx) => {
        const cLiked = st.commentLikes.includes(c.id);
        const repliesHtml = (c.replies || []).map((r, rIdx) => {
          const rKey = `${c.id}_r_${rIdx}`;
          const rLiked = st.replyLikes.includes(rKey);
          return `
            <div class="comment-anim" style="margin-top:8px; padding-left:10px; border-left:2px solid var(--border-glass);">
              <div style="font-size:0.78rem;"><strong>@${esc(r.author)}</strong> · <span style="color:var(--text-secondary);">${esc(r.time)}</span></div>
              <div style="font-size:0.82rem; margin-top:2px;">${esc(r.text)}</div>
              <button type="button" class="mini-btn r-like ${rLiked ? "liked-once" : ""}" data-rkey="${esc(rKey)}" data-cidx="${cIdx}" data-ridx="${rIdx}" style="margin-top:5px;">
                <i data-lucide="thumbs-up" size="11"></i> ${r.likes || 0}
              </button>
            </div>
          `;
        }).join("");

        return `
          <div class="comment-item comment-anim">
            <div class="comment-top">
              <strong style="color:var(--text-primary);">@${esc(c.author)}</strong>
              <span>${esc(c.time)}</span>
            </div>
            <div style="font-size:0.85rem;">${esc(c.text)}</div>
            <div class="comment-actions">
              <button type="button" class="mini-btn c-like ${cLiked ? "liked-once" : ""}" data-cidx="${cIdx}">
                <i data-lucide="thumbs-up" size="12"></i> ${c.likes || 0}
              </button>
              <button type="button" class="mini-btn c-reply" data-cidx="${cIdx}">
                <i data-lucide="reply" size="12"></i> Reply
              </button>
            </div>
            ${repliesHtml}
          </div>
        `;
      }).join("");

      commentListBody.querySelectorAll(".c-like").forEach((b) => {
        b.addEventListener("click", () => {
          const cIdx = Number(b.dataset.cidx);
          const c = post.comments[cIdx];
          const cur = getUserState();
          cur.commentLikes = cur.commentLikes || [];
          const pos = cur.commentLikes.indexOf(c.id);
          if (pos > -1) {
            cur.commentLikes.splice(pos, 1);
            c.likes = Math.max(0, (c.likes || 0) - 1);
          } else {
            cur.commentLikes.push(c.id);
            c.likes = (c.likes || 0) + 1;
          }
          saveUserState(cur);
          posts[idx] = post;
          savePosts(posts);
          renderComments();
        });
      });

      commentListBody.querySelectorAll(".r-like").forEach((b) => {
        b.addEventListener("click", () => {
          const cIdx = Number(b.dataset.cidx);
          const rIdx = Number(b.dataset.ridx);
          const rKey = b.dataset.rkey;
          const rObj = post.comments[cIdx].replies[rIdx];
          const cur = getUserState();
          cur.replyLikes = cur.replyLikes || [];
          const pos = cur.replyLikes.indexOf(rKey);
          if (pos > -1) {
            cur.replyLikes.splice(pos, 1);
            rObj.likes = Math.max(0, (rObj.likes || 0) - 1);
          } else {
            cur.replyLikes.push(rKey);
            rObj.likes = (rObj.likes || 0) + 1;
          }
          saveUserState(cur);
          posts[idx] = post;
          savePosts(posts);
          renderComments();
        });
      });

      commentListBody.querySelectorAll(".c-reply").forEach((b) => {
        b.addEventListener("click", () => {
          const cIdx = Number(b.dataset.cidx);
          activeReplyCommentIdx = cIdx;
          if (replyBanner && replyBannerText) {
            replyBannerText.textContent = `Replying to @${post.comments[cIdx].author}`;
            replyBanner.style.display = "flex";
          }
          commentInput?.focus();
        });
      });

      if (window.lucide) window.lucide.createIcons();
      initDownwardGsap(".comment-anim", commentListBody);
    }

    commentForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const txt = commentInput.value.trim();
      if (!txt) return;
      const author = getGuestName();
      if (activeReplyCommentIdx !== null && post.comments[activeReplyCommentIdx]) {
        post.comments[activeReplyCommentIdx].replies = post.comments[activeReplyCommentIdx].replies || [];
        post.comments[activeReplyCommentIdx].replies.push({
          author,
          time: "Just now",
          text: txt,
          likes: 0
        });
        activeReplyCommentIdx = null;
        if (replyBanner) replyBanner.style.display = "none";
      } else {
        post.comments.unshift({
          id: "c-" + Date.now(),
          author,
          time: "Just now",
          text: txt,
          likes: 0,
          replies: []
        });
      }
      commentInput.value = "";
      posts[idx] = post;
      savePosts(posts);
      renderComments();
    });

    function triggerCopiedAnim(btn, textToCopy) {
      navigator.clipboard?.writeText(textToCopy);
      btn.classList.add("expanded");
      btn.innerHTML = `<i data-lucide="check" size="13"></i><span class="copy-label-anim">copied</span>`;
      if (window.lucide) window.lucide.createIcons();
      requestAnimationFrame(() => btn.classList.add("expanded"));

      setTimeout(() => {
        btn.classList.remove("expanded");
        btn.innerHTML = `<i data-lucide="copy" size="13"></i><span class="copy-label-anim">copied</span>`;
        if (window.lucide) window.lucide.createIcons();
      }, 3000);
    }

    Promise.all(thumbs.map((src) => extractGlossColor(src))).then((colors) => {
      perSlideGlow = colors;
      const glowEl = document.getElementById("postAmbientGlow");
      if (glowEl && perSlideGlow[slideIndex]) {
        glowEl.style.setProperty("--post-glow-color", perSlideGlow[slideIndex]);
      }
    });

    function render() {
      clearInterval(autoSlideTimer);
      const st = getUserState();
      const liked = st.liked.includes(post.id);
      const fav = st.favorited.includes(post.id);

      const rawDesc = String(post.description || "").slice(0, DESC_MAX_CHARS);
      const isLong = rawDesc.length > DESC_PREVIEW_CHARS;
      const shownDesc = (!isLong || descExpanded) ? rawDesc : rawDesc.slice(0, DESC_PREVIEW_CHARS);
      const curGlow = perSlideGlow[slideIndex] || post.glossColor || "rgba(59,130,246,0.45)";

      container.innerHTML = `
        <div class="post-thumb-glow-wrap" style="--post-glow-color:${esc(curGlow)};">
          <div class="post-ambient-glow" id="postAmbientGlow" style="--post-glow-color:${esc(curGlow)};"></div>
          <div class="roblox-carousel" id="robloxCarousel">
            <div class="carousel-slide-layer" id="carouselSlideLayer">
              <img id="carouselActiveImg" src="${thumbs[slideIndex]}" alt="${esc(post.title)}" class="slide-anim-${slideDir}" />
            </div>
            ${thumbs.length > 1 ? `
              <button type="button" class="carousel-nav-btn prev" id="prevSlideBtn" aria-label="Previous"><i data-lucide="chevron-left" size="18"></i></button>
              <button type="button" class="carousel-nav-btn next" id="nextSlideBtn" aria-label="Next"><i data-lucide="chevron-right" size="18"></i></button>
              <div class="carousel-dots" id="carouselDots">
                ${thumbs.map((_, i) => `
                  <button type="button" class="carousel-dot ${i === slideIndex ? "active" : ""}" data-dot="${i}" aria-label="Slide ${i + 1}">
                    <span class="carousel-dot-fill"></span>
                  </button>
                `).join("")}
              </div>
            ` : ""}
          </div>
        </div>

        <div class="meta-inline post-anim" style="margin-top:14px;">
          <span class="cat-pill">${esc(post.category)}</span>
          ${(post.tags || []).slice(0, 3).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("")}
        </div>

        <h1 class="post-hero-title post-anim" style="font-size:1.34rem; line-height:1.3; margin-top:8px;">${esc(post.title)}</h1>

        <div class="post-author-meta post-anim">
          <span>@${esc(post.author)}</span>
          <span>•</span>
          <span>${esc(post.createdAt)}</span>
          <span>•</span>
          <span class="post-view-inline"><i data-lucide="eye" size="14"></i> ${post.views}</span>
        </div>

        ${(post.tags || []).length > 3 ? `
          <div class="meta-inline post-anim" style="margin-top:8px;">
            ${post.tags.slice(3).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("")}
          </div>
        ` : ""}

        <div class="actions-bar post-anim">
          <div class="actions-left">
            <button type="button" class="btn-ghost ${liked ? "active-state" : ""}" id="likeBtn">
              <i data-lucide="heart" size="15"></i> <span>${post.likes}</span>
            </button>
          </div>
          <div class="actions-right">
            <button type="button" class="btn-ghost ${fav ? "active-state" : ""}" id="favBtn">
              <i data-lucide="bookmark" size="15"></i> <span>${post.favorites}</span>
            </button>
            <button type="button" class="btn-ghost" id="shareIconBtn" title="Share" aria-label="Share">
              <i data-lucide="share-2" size="15"></i>
            </button>
          </div>
        </div>

        <div class="section-card post-anim" id="descCard">
          <div class="form-label">Description</div>
          <div class="desc-text" id="descTextEl">${esc(shownDesc)}${isLong ? (descExpanded ? `<button type="button" class="desc-toggle-btn" id="collapseDescBtn">Less</button>` : `<button type="button" class="desc-toggle-btn" id="expandDescBtn">...More</button>`) : ""}</div>
        </div>

        <div class="post-anim" style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px;">
          ${post.tutorialUrl ? `<a href="${esc(post.tutorialUrl)}" target="_blank" rel="noopener" class="btn-main"><i data-lucide="play-circle" size="17"></i> Tutorial</a>` : ""}
          ${post.websiteUrl ? `<a href="${esc(post.websiteUrl)}" target="_blank" rel="noopener" class="btn-ghost" style="justify-content:center; padding:11px;"><i data-lucide="external-link" size="16"></i> Visit Website</a>` : ""}
        </div>

        ${(post.scripts || []).length ? `
          <div class="section-card post-anim">
            <div class="form-label">Script</div>
            ${post.scripts.map((sc, sIdx) => `
              <div class="code-block-card">
                <div class="code-block-header">
                  <span>${esc(sc.locationLabel || "Script")}</span>
                  <button type="button" class="copy-icon-btn copy-sc" data-sidx="${sIdx}" aria-label="Copy"><i data-lucide="copy" size="13"></i><span class="copy-label-anim">copied</span></button>
                </div>
                <div class="code-scroll-area">
                  <pre class="code-block-pre">${highlightScript(sc.code)}</pre>
                </div>
              </div>
            `).join("")}
          </div>
        ` : ""}

        ${(post.assets || []).length ? `
          <div class="section-card post-anim" style="margin-bottom:0;">
            <div class="form-label">AssetID</div>
            ${post.assets.map((a) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 12px; background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:12px; margin-bottom:8px;">
                <div>
                  <div style="font-size:0.75rem; color:var(--text-secondary);">${esc(a.label)}</div>
                  <div class="mono-box" style="font-weight:600;">${esc(a.id)}</div>
                </div>
                <button type="button" class="copy-icon-btn copy-as" data-id="${esc(a.id)}" aria-label="Copy"><i data-lucide="copy" size="13"></i><span class="copy-label-anim">copied</span></button>
              </div>
            `).join("")}
          </div>
        ` : ""}
      `;

      const carousel = document.getElementById("robloxCarousel");
      const prevBtn = document.getElementById("prevSlideBtn");
      const nextBtn = document.getElementById("nextSlideBtn");

      function setSlide(nextIdx, dir = "next") {
        slideDir = dir;
        slideIndex = (nextIdx + thumbs.length) % thumbs.length;
        const slideLayer = document.getElementById("carouselSlideLayer");
        if (slideLayer) {
          slideLayer.innerHTML = `<img id="carouselActiveImg" src="${thumbs[slideIndex]}" alt="${esc(post.title)}" class="slide-anim-${slideDir}" />`;
        }
        const glowEl = document.getElementById("postAmbientGlow");
        const nextGlow = perSlideGlow[slideIndex] || post.glossColor || "rgba(59,130,246,0.45)";
        if (glowEl) {
          glowEl.style.setProperty("--post-glow-color", nextGlow);
        }
        container.querySelectorAll(".carousel-dot").forEach((dot, dIdx) => {
          dot.classList.toggle("active", dIdx === slideIndex);
          const fill = dot.querySelector(".carousel-dot-fill");
          if (fill) {
            fill.style.animation = "none";
            void fill.offsetWidth;
            fill.style.animation = "";
          }
        });
      }

      function startAuto5s() {
        clearInterval(autoSlideTimer);
        if (thumbs.length > 1) {
          autoSlideTimer = setInterval(() => setSlide(slideIndex + 1, "next"), 5000);
        }
      }

      startAuto5s();

      container.querySelectorAll(".carousel-dot").forEach((dot) => {
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          const target = Number(dot.dataset.dot);
          setSlide(target, target >= slideIndex ? "next" : "prev");
          startAuto5s();
        });
      });

      prevBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        setSlide(slideIndex - 1, "prev");
        startAuto5s();
      });

      nextBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        setSlide(slideIndex + 1, "next");
        startAuto5s();
      });

      carousel?.addEventListener("mousemove", (e) => {
        if (thumbs.length <= 1) return;
        const rect = carousel.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const nearLeft = x < rect.width * 0.28;
        const nearRight = x > rect.width * 0.72;
        prevBtn?.classList.toggle("visible", nearLeft);
        nextBtn?.classList.toggle("visible", nearRight);
      });

      carousel?.addEventListener("mouseleave", () => {
        prevBtn?.classList.remove("visible");
        nextBtn?.classList.remove("visible");
      });

      let touchStartX = 0;
      carousel?.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
      carousel?.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 36 && thumbs.length > 1) {
          setSlide(slideIndex + (dx < 0 ? 1 : -1), dx < 0 ? "next" : "prev");
          startAuto5s();
        }
      }, { passive: true });

      carousel?.addEventListener("click", () => openZoom(thumbs[slideIndex]));

      document.getElementById("expandDescBtn")?.addEventListener("click", () => {
        descExpanded = true;
        render();
        if (window.gsap) {
          gsap.fromTo("#descTextEl", { opacity: 0.4, y: 6 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
        }
      });

      document.getElementById("collapseDescBtn")?.addEventListener("click", () => {
        descExpanded = false;
        render();
        if (window.gsap) {
          gsap.fromTo("#descTextEl", { opacity: 0.5, y: -4 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" });
        }
      });

      document.getElementById("likeBtn")?.addEventListener("click", () => {
        const cur = getUserState();
        const i = cur.liked.indexOf(post.id);
        if (i > -1) { cur.liked.splice(i, 1); post.likes = Math.max(0, post.likes - 1); }
        else { cur.liked.push(post.id); post.likes += 1; }
        saveUserState(cur); posts[idx] = post; savePosts(posts); render();
      });

      document.getElementById("favBtn")?.addEventListener("click", () => {
        const cur = getUserState();
        const i = cur.favorited.indexOf(post.id);
        if (i > -1) { cur.favorited.splice(i, 1); post.favorites = Math.max(0, post.favorites - 1); }
        else { cur.favorited.push(post.id); post.favorites += 1; }
        saveUserState(cur); posts[idx] = post; savePosts(posts); render();
      });

      document.getElementById("shareIconBtn")?.addEventListener("click", () => {
        navigator.clipboard?.writeText(window.location.href);
      });

      container.querySelectorAll(".copy-sc").forEach((b) => {
        b.addEventListener("click", () => {
          triggerCopiedAnim(b, post.scripts[Number(b.dataset.sidx)].code);
        });
      });

      container.querySelectorAll(".copy-as").forEach((b) => {
        b.addEventListener("click", () => {
          triggerCopiedAnim(b, b.dataset.id);
        });
      });

      if (window.lucide) window.lucide.createIcons();
      initDownwardGsap(".post-anim");
    }

    render();
  }, SKELETON_MIN_MS);
}

/* ================= PROFILE ================= */
function initProfile() {
  const skel = document.getElementById("profileSkeleton");
  const content = document.getElementById("profileContent");
  const tabGrid = document.getElementById("profileTabGrid");
  const tabs = document.querySelectorAll(".profile-tab");

  const openEditBtn = document.getElementById("openEditProfileBtn");
  const closeEditBtn = document.getElementById("closeEditProfileBtn");
  const editDrawer = document.getElementById("editProfileDrawer");
  const editBackdrop = document.getElementById("editProfileBackdrop");
  const editDragZone = document.getElementById("editDragZone");
  const editForm = document.getElementById("editProfileForm");

  const editBannerCard = document.getElementById("editBannerPickCard");
  const editBannerFile = document.getElementById("editBannerFile");
  const editBannerPreview = document.getElementById("editBannerPreview");

  const editAvatarCard = document.getElementById("editAvatarPickCard");
  const editAvatarFile = document.getElementById("editAvatarFile");
  const editAvatarPreview = document.getElementById("editAvatarPreview");

  const editNameInput = document.getElementById("editNameInput");
  const editUsernameInput = document.getElementById("editUsernameInput");
  const editBioInput = document.getElementById("editBioInput");
  const editLinkInput = document.getElementById("editLinkInput");

  let activeTab = "posts";
  let draftBanner = "";
  let draftAvatar = "";
  let editOpen = false;

  function renderProfileCard() {
    const p = getProfileData();
    document.getElementById("profileBannerImg").src = p.banner || DEFAULT_BANNER;
    document.getElementById("profileAvatarImg").src = p.avatar || DEFAULT_AVATAR;
    document.getElementById("profileDisplayName").textContent = p.name || "Guest_Builder";
    const cleanHandle = (p.username || "guest_builder").replace(/^@+/, "");
    document.getElementById("profileHandle").textContent = `@${cleanHandle}`;
    document.getElementById("profileBioText").textContent = p.bio || "";
    const linkWrap = document.getElementById("profileLinkWrap");
    if (p.link) {
      linkWrap.innerHTML = `<a href="${esc(p.link)}" target="_blank" rel="noopener" class="profile-link-chip"><i data-lucide="link" size="13"></i> ${esc(p.link)}</a>`;
    } else {
      linkWrap.innerHTML = "";
    }
    document.querySelectorAll("#menuUsername").forEach((el) => (el.textContent = p.name || "Guest_Builder"));
    document.querySelectorAll("#menuAvatar").forEach((el) => (el.src = p.avatar || DEFAULT_AVATAR));
    if (window.lucide) window.lucide.createIcons();
  }

  function renderTabPosts() {
    const p = getProfileData();
    const all = loadPosts();
    const st = getUserState();

    let items = [];
    if (activeTab === "posts") {
      items = all.filter((post) => post.author === p.name);
    } else if (activeTab === "favorites") {
      items = all.filter((post) => (st.favorited || []).includes(post.id));
    } else if (activeTab === "likes") {
      items = all.filter((post) => (st.liked || []).includes(post.id));
    }

    if (!items.length) {
      tabGrid.innerHTML = `<p style="color:var(--text-secondary); text-align:center; padding:24px; font-size:0.84rem;">No items.</p>`;
      return;
    }

    tabGrid.innerHTML = items.map((post) => {
      const thumb = (post.thumbnails && post.thumbnails[0]) || "https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz";
      return `
        <a href="post.html?id=${esc(post.id)}" class="post-card profile-post-anim">
          <div class="home-thumb-box">
            <img src="${thumb}" alt="${esc(post.title)}" loading="lazy" />
            <div class="home-glossy-shadow" style="--gloss-color:${esc(post.glossColor || "rgba(59,130,246,0.45)")};"></div>
          </div>
          <div class="card-body">
            <div class="meta-inline"><span class="cat-pill">${esc(post.category)}</span></div>
            <h3 class="card-title">${esc(post.title)}</h3>
          </div>
        </a>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons();
    initDownwardGsap(".profile-post-anim");
  }

  function openEditSheet() {
    const p = getProfileData();
    draftBanner = p.banner || DEFAULT_BANNER;
    draftAvatar = p.avatar || DEFAULT_AVATAR;
    editBannerPreview.src = draftBanner;
    editAvatarPreview.src = draftAvatar;
    editNameInput.value = p.name || "";
    editUsernameInput.value = (p.username || "").replace(/^@+/, "");
    editBioInput.value = p.bio || "";
    editLinkInput.value = p.link || "";

    editOpen = true;
    editDrawer?.classList.remove("expanded");
    editDrawer?.classList.add("open");
    editBackdrop?.classList.add("open");
    document.body.classList.add("modal-locked");
  }

  function closeEditSheet() {
    editOpen = false;
    editDrawer?.classList.remove("open", "expanded");
    if (editDrawer) editDrawer.style.height = "";
    editBackdrop?.classList.remove("open");
    document.body.classList.remove("modal-locked");
  }

  openEditBtn?.addEventListener("click", openEditSheet);
  closeEditBtn?.addEventListener("click", closeEditSheet);
  editBackdrop?.addEventListener("click", closeEditSheet);

  editBannerCard?.addEventListener("click", () => editBannerFile?.click());
  editBannerFile?.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    draftBanner = await cropImageToAspect(file, 1200, 480);
    editBannerPreview.src = draftBanner;
    editBannerFile.value = "";
  });

  editAvatarCard?.addEventListener("click", () => editAvatarFile?.click());
  editAvatarFile?.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    draftAvatar = await cropImageToAspect(file, 400, 400);
    editAvatarPreview.src = draftAvatar;
    editAvatarFile.value = "";
  });

  /* Drag top header for edit drawer */
  let eStartY = 0;
  let eStartH = 0;
  editDragZone?.addEventListener("pointerdown", (e) => {
    if (window.innerWidth >= 900 || e.target.closest("button")) return;
    eStartY = e.clientY;
    eStartH = editDrawer.getBoundingClientRect().height;
    editDragZone.setPointerCapture(e.pointerId);
    editDrawer.style.transition = "none";
  });

  editDragZone?.addEventListener("pointermove", (e) => {
    if (window.innerWidth >= 900 || !eStartY) return;
    const dy = eStartY - e.clientY;
    const nextH = Math.max(120, Math.min(window.innerHeight * 0.92, eStartH + dy));
    editDrawer.style.height = `${nextH}px`;
  });

  editDragZone?.addEventListener("pointerup", (e) => {
    if (window.innerWidth >= 900 || !eStartY) return;
    const dy = eStartY - e.clientY;
    eStartY = 0;
    editDrawer.style.transition = "";
    if (dy < -55) {
      closeEditSheet();
    } else if (dy > 40) {
      editDrawer.style.height = "";
      editDrawer.classList.add("expanded");
    } else {
      editDrawer.style.height = "";
    }
  });

  editForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const prev = getProfileData();
    const nextName = editNameInput.value.trim() || "Guest_Builder";
    const updated = {
      name: nextName,
      username: (editUsernameInput.value.trim() || "guest_builder").replace(/^@+/, ""),
      bio: editBioInput.value.trim(),
      link: editLinkInput.value.trim(),
      avatar: draftAvatar || prev.avatar || DEFAULT_AVATAR,
      banner: draftBanner || prev.banner || DEFAULT_BANNER
    };
    saveProfileData(updated);
    renderProfileCard();
    renderTabPosts();
    closeEditSheet();
  });

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabs.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTab = btn.dataset.tab;
      renderTabPosts();
    });
  });

  setTimeout(() => {
    if (skel) skel.style.display = "none";
    if (content) content.style.display = "block";
    renderProfileCard();
    renderTabPosts();
  }, SKELETON_MIN_MS);
}
