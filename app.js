const DEFAULT_AVATAR = "https://tr.rbxcdn.com/30DAY-AvatarHeadshot-Default-Png/150/150/AvatarHeadshot/Png/noFilter";

const SEED_POSTS = [
  {
    id: "sl-1",
    title: "Custom Shiftlock & Wallhop System",
    description: "Kontrol shiftlock mulus untuk mobile & desktop dengan dukungan wallhop responsif.",
    category: "Script",
    tags: ["#guikeren", "#obby", "#studiolite"],
    thumbnails: [
      "https://placehold.co/1280x720/1d2538/60a5fa?text=Slide+1:+Shiftlock+16:9",
      "https://placehold.co/1280x720/192b24/34d399?text=Slide+2:+Wallhop+Config",
      "https://placehold.co/1280x720/2b1e38/c084fc?text=Slide+3:+Mobile+UI"
    ],
    glossColor: "rgba(96, 165, 250, 0.36)",
    tutorialUrl: "https://www.youtube.com",
    websiteUrl: "",
    scripts: [
      {
        locationLabel: "ReplicatedStorage",
        code: `-- Konfigurasi di ReplicatedStorage\nlocal Config = {\n  Speed = 24,\n  Enabled = true,\n  Label = "Wallhop"\n}\nreturn Config`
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
    createdAt: "30 Nov 2026",
    views: 142,
    likes: 28,
    favorites: 14,
    comments: [
      {
        id: "c-1",
        author: "Alvaro_RBLX",
        time: "15m lalu",
        text: "Mantap, gampang ditaruh di ReplicatedStorage.",
        likes: 3,
        replies: [{ author: "Guest_Builder", time: "5m lalu", text: "Makasih bang!" }]
      }
    ]
  }
];

function loadPosts() {
  const raw = localStorage.getItem("slshare_posts_v3");
  if (!raw) {
    localStorage.setItem("slshare_posts_v3", JSON.stringify(SEED_POSTS));
    return SEED_POSTS;
  }
  return JSON.parse(raw);
}

function savePosts(posts) {
  localStorage.setItem("slshare_posts_v3", JSON.stringify(posts));
}

function getGuestName() {
  return localStorage.getItem("slshare_guest_v3") || "Guest_Builder";
}

function setGuestName(name) {
  localStorage.setItem("slshare_guest_v3", (name || "").trim() || "Guest_Builder");
}

function getUserState() {
  return JSON.parse(localStorage.getItem("slshare_user_state_v3") || '{"liked":[],"favorited":[]}');
}

function saveUserState(state) {
  localStorage.setItem("slshare_user_state_v3", JSON.stringify(state));
}

function esc(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

/* Syntax Highlighter untuk Script agar tidak polos putih */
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

/* Crop gambar ke 16:9 landscape */
function cropTo16x9(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const targetW = 1280;
      const targetH = 720;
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
        const d = ctx.getImageData(0, 0, 16, 9).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) {
          r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
        }
        resolve(`rgba(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)}, 0.42)`);
      } catch {
        resolve("rgba(59, 130, 246, 0.36)");
      }
    };
    img.onerror = () => resolve("rgba(59, 130, 246, 0.36)");
    img.src = dataUrl;
  });
}

/* Smooth scroll Lenis + GSAP */
function setupMotionAndScroll() {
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
    gsap.from(".navbar", { y: -14, opacity: 0, duration: 0.55, ease: "power3.out" });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const theme = localStorage.getItem("slshare_theme_v3") || "dark";
  document.documentElement.setAttribute("data-theme", theme);

  const badge = document.getElementById("themeLabelBadge");
  if (badge) badge.textContent = theme === "dark" ? "Dark" : "Light";

  const guestName = getGuestName();
  document.querySelectorAll("#menuUsername").forEach((el) => (el.textContent = guestName));
  document.querySelectorAll("#menuAvatar").forEach((el) => (el.src = DEFAULT_AVATAR));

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
    localStorage.setItem("slshare_theme_v3", next);
    if (badge) badge.textContent = next === "dark" ? "Dark" : "Light";
  });

  setupMotionAndScroll();

  if (document.getElementById("postGrid")) initHome();
  if (document.getElementById("uploadForm")) initUpload();
  if (document.getElementById("postDetailView")) initPostDetail();
  if (document.getElementById("profileHeading")) initProfile();

  if (window.lucide) window.lucide.createIcons();
});

/* ================= HOME ================= */
function initHome() {
  const grid = document.getElementById("postGrid");
  const searchInput = document.getElementById("searchInput");
  const chips = document.querySelectorAll(".filter-chip");
  let activeCat = "ALL";
  let query = "";

  grid.innerHTML = Array.from({ length: 4 })
    .map(() => `
      <div class="post-card" style="padding:12px; gap:10px;">
        <div class="skel" style="aspect-ratio:16/9; width:100%; border-radius:12px;"></div>
        <div class="skel" style="height:15px; width:65%;"></div>
        <div class="skel" style="height:20px; width:88%;"></div>
      </div>
    `)
    .join("");

  setTimeout(() => {
    function render() {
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

      if (!posts.length) {
        grid.innerHTML = `<p style="color:var(--text-secondary); grid-column:1/-1; text-align:center; padding:32px;">Tidak ada postingan.</p>`;
        return;
      }

      grid.innerHTML = posts
        .map((p) => {
          const thumb = (p.thumbnails && p.thumbnails[0]) || "https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz";
          const tags = (p.tags || []).slice(0, 3).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("");
          return `
            <a href="post.html?id=${esc(p.id)}" class="post-card">
              <div class="home-thumb-box">
                <img src="${thumb}" alt="${esc(p.title)}" loading="lazy" />
                <div class="home-glossy-shadow" style="--gloss-color:${esc(p.glossColor || "rgba(59,130,246,0.36)")};"></div>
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

      if (window.gsap && window.ScrollTrigger) {
        gsap.from(".post-card", {
          y: 18,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform"
        });
      }
      if (window.lucide) window.lucide.createIcons();
    }

    chips.forEach((btn) => {
      btn.addEventListener("click", () => {
        chips.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.dataset.cat;
        render();
      });
    });

    searchInput?.addEventListener("input", (e) => {
      query = e.target.value;
      render();
    });

    render();
  }, 300);
}

/* ================= UPLOAD ================= */
function initUpload() {
  const skel = document.getElementById("uploadSkeleton");
  const content = document.getElementById("uploadContent");

  setTimeout(() => {
    if (skel) skel.style.display = "none";
    if (content) content.style.display = "block";
    if (window.gsap) gsap.from("#uploadContent", { y: 14, opacity: 0, duration: 0.4, ease: "power2.out" });
  }, 240);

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
          <button type="button" class="remove-mini-btn" data-i="${i}"><i data-lucide="x" size="12"></i></button>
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
      thumbs16x9.push(await cropTo16x9(f));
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
        <input type="text" class="input-box script-loc" placeholder="Label lokasi (cth: ReplicatedStorage)" value="${esc(loc)}" />
        <button type="button" class="btn-ghost remove-btn"><i data-lucide="trash-2" size="14"></i></button>
      </div>
      <textarea class="input-box mono-box script-code" placeholder="-- Kode script...">${esc(code)}</textarea>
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
        <input type="text" class="input-box asset-label" placeholder="Nama asset" value="${esc(label)}" />
        <input type="text" class="input-box mono-box asset-id" placeholder="AssetID" value="${esc(idVal)}" />
        <button type="button" class="btn-ghost remove-btn"><i data-lucide="trash-2" size="14"></i></button>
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

    const newPost = {
      id: "sl-" + Date.now(),
      title: document.getElementById("upTitle").value.trim(),
      description: document.getElementById("upDesc").value.trim(),
      category: upCategory.value,
      tags: tags.length ? tags : ["#roblox"],
      thumbnails: thumbs,
      glossColor,
      tutorialUrl: document.getElementById("upTutorial").value.trim(),
      websiteUrl: upCategory.value === "Website" ? document.getElementById("upWebsite").value.trim() : "",
      scripts,
      assets,
      author: getGuestName(),
      createdAt: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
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

/* ================= POST DETAIL (ROBLOX CAROUSEL + ZOOM LIGHTBOX + SYNTAX) ================= */
function initPostDetail() {
  const container = document.getElementById("postDetailView");
  const lightbox = document.getElementById("thumbLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const closeLightboxBtn = document.getElementById("closeLightboxBtn");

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
      container.innerHTML = `<p>Postingan tidak ditemukan. <a href="index.html" style="color:var(--accent);">Kembali</a></p>`;
      return;
    }

    const post = posts[idx];
    post.views = (post.views || 0) + 1;
    savePosts(posts);

    const thumbs = post.thumbnails && post.thumbnails.length ? post.thumbnails : ["https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz"];
    let slideIndex = 0;
    let autoSlideTimer = null;

    function openZoom(src) {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = src;
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function closeZoom() {
      if (!lightbox) return;
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    }

    closeLightboxBtn?.addEventListener("click", closeZoom);
    lightbox?.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target === document.getElementById("lightboxStage")) closeZoom();
    });

    function render() {
      clearInterval(autoSlideTimer);
      const st = getUserState();
      const liked = st.liked.includes(post.id);
      const fav = st.favorited.includes(post.id);

      container.innerHTML = `
        <!-- Carousel ala Roblox + titik indikator di bawah + klik untuk zoom -->
        <div class="roblox-carousel" id="robloxCarousel">
          <img id="carouselActiveImg" src="${thumbs[slideIndex]}" alt="${esc(post.title)}" />
          ${thumbs.length > 1 ? `
            <div class="carousel-dots" id="carouselDots">
              ${thumbs.map((_, i) => `<button type="button" class="carousel-dot ${i === slideIndex ? "active" : ""}" data-dot="${i}" aria-label="Slide ${i + 1}"></button>`).join("")}
            </div>
          ` : ""}
        </div>

        <!-- Kategori di samping tagar -->
        <div class="meta-inline" style="margin-top:14px;">
          <span class="cat-pill">${esc(post.category)}</span>
          ${(post.tags || []).slice(0, 3).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("")}
        </div>

        <!-- Judul -->
        <h1 class="post-hero-title" style="font-size:1.36rem; line-height:1.3; margin-top:8px;">${esc(post.title)}</h1>

        <!-- Username uploader & tanggal postingan -->
        <div style="display:flex; align-items:center; gap:8px; font-size:0.82rem; color:var(--text-secondary); margin-top:6px;">
          <span>@${esc(post.author)}</span>
          <span>•</span>
          <span>${esc(post.createdAt)}</span>
        </div>

        <!-- Tagar dipisah di bawah username -->
        ${(post.tags || []).length > 3 ? `
          <div class="meta-inline" style="margin-top:8px;">
            ${post.tags.slice(3).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("")}
          </div>
        ` : ""}

        <!-- View, Like, Favorit di kiri & tombol Bagikan (hanya icon) di kanan -->
        <div class="stats-row-wrap">
          <div class="stats-left">
            <div class="stat-chip"><i data-lucide="eye" size="15"></i> <span>${post.views}</span></div>
            <button type="button" class="btn-ghost ${liked ? "active-state" : ""}" id="likeBtn">
              <i data-lucide="heart" size="15"></i> <span>${post.likes}</span>
            </button>
            <button type="button" class="btn-ghost ${fav ? "active-state" : ""}" id="favBtn">
              <i data-lucide="bookmark" size="15"></i> <span>${post.favorites}</span>
            </button>
          </div>
          <button type="button" class="circle-btn" id="shareIconBtn" title="Bagikan" aria-label="Bagikan">
            <i data-lucide="share-2" size="16"></i>
          </button>
        </div>

        <div class="section-card">
          <div class="form-label">Deskripsi</div>
          <p style="font-size:0.88rem; line-height:1.6;">${esc(post.description)}</p>
        </div>

        <!-- Tombol Tutorial & Website -->
        <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px;">
          ${post.tutorialUrl ? `<a href="${esc(post.tutorialUrl)}" target="_blank" rel="noopener" class="btn-main"><i data-lucide="play-circle" size="17"></i> Tutorial</a>` : ""}
          ${post.websiteUrl ? `<a href="${esc(post.websiteUrl)}" target="_blank" rel="noopener" class="btn-ghost" style="justify-content:center; padding:11px;"><i data-lucide="external-link" size="16"></i> Kunjungi Website</a>` : ""}
        </div>

        <!-- Script dengan Syntax Color -->
        ${(post.scripts || []).length ? `
          <div class="section-card">
            <div class="form-label">Script</div>
            ${post.scripts.map((sc, sIdx) => `
              <div class="code-block-card">
                <div class="code-block-header">
                  <span>${esc(sc.locationLabel || "Script")}</span>
                  <button type="button" class="mini-btn copy-sc" data-sidx="${sIdx}"><i data-lucide="copy" size="12"></i> Salin</button>
                </div>
                <pre class="code-block-pre">${highlightScript(sc.code)}</pre>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <!-- AssetID -->
        ${(post.assets || []).length ? `
          <div class="section-card">
            <div class="form-label">AssetID</div>
            ${post.assets.map((a) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 12px; background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:12px; margin-bottom:8px;">
                <div>
                  <div style="font-size:0.75rem; color:var(--text-secondary);">${esc(a.label)}</div>
                  <div class="mono-box" style="font-weight:600;">${esc(a.id)}</div>
                </div>
                <button type="button" class="mini-btn copy-as" data-id="${esc(a.id)}"><i data-lucide="copy" size="12"></i> Salin</button>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <!-- Komentar -->
        <div class="section-card" style="margin-bottom:0;">
          <div class="form-label">Komentar (${(post.comments || []).length})</div>
          <form id="commentForm" style="display:flex; gap:8px; margin-bottom:14px;">
            <input type="text" id="commentInput" class="input-box" placeholder="Tulis komentar..." required />
            <button type="submit" class="btn-main"><i data-lucide="send" size="15"></i></button>
          </form>

          ${!(post.comments || []).length
            ? `<p style="font-size:0.82rem; color:var(--text-secondary);">Belum ada komentar.</p>`
            : post.comments.map((c, cIdx) => `
              <div class="comment-item">
                <div class="comment-top">
                  <strong style="color:var(--text-primary);">@${esc(c.author)}</strong>
                  <span>${esc(c.time)}</span>
                </div>
                <div style="font-size:0.86rem;">${esc(c.text)}</div>
                <div class="comment-actions">
                  <button type="button" class="mini-btn c-like" data-cidx="${cIdx}"><i data-lucide="thumbs-up" size="12"></i> ${c.likes || 0}</button>
                  <button type="button" class="mini-btn c-reply" data-cidx="${cIdx}"><i data-lucide="reply" size="12"></i> Balas</button>
                </div>
                ${(c.replies || []).length ? `
                  <div style="margin-top:8px; padding-left:10px; border-left:2px solid var(--border-glass);">
                    ${c.replies.map((r) => `<div style="font-size:0.79rem; margin-top:5px;"><strong>@${esc(r.author)}</strong>: ${esc(r.text)}</div>`).join("")}
                  </div>
                ` : ""}
              </div>
            `).join("")}
        </div>
      `;

      const carousel = document.getElementById("robloxCarousel");
      const activeImg = document.getElementById("carouselActiveImg");

      function setSlide(nextIdx) {
        slideIndex = (nextIdx + thumbs.length) % thumbs.length;
        if (activeImg) activeImg.src = thumbs[slideIndex];
        container.querySelectorAll(".carousel-dot").forEach((dot, dIdx) => {
          dot.classList.toggle("active", dIdx === slideIndex);
        });
      }

      if (thumbs.length > 1) {
        autoSlideTimer = setInterval(() => setSlide(slideIndex + 1), 3600);
        container.querySelectorAll(".carousel-dot").forEach((dot) => {
          dot.addEventListener("click", (e) => {
            e.stopPropagation();
            setSlide(Number(dot.dataset.dot));
          });
        });
      }

      let touchStartX = 0;
      carousel?.addEventListener("touchstart", (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
      carousel?.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 36 && thumbs.length > 1) {
          setSlide(slideIndex + (dx < 0 ? 1 : -1));
        }
      }, { passive: true });

      carousel?.addEventListener("click", () => openZoom(thumbs[slideIndex]));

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
        alert("Link postingan disalin!");
      });

      container.querySelectorAll(".copy-sc").forEach((b) => {
        b.addEventListener("click", () => {
          navigator.clipboard?.writeText(post.scripts[Number(b.dataset.sidx)].code);
          b.innerHTML = `<i data-lucide="check" size="12"></i> Tersalin`;
          if (window.lucide) window.lucide.createIcons();
        });
      });

      container.querySelectorAll(".copy-as").forEach((b) => {
        b.addEventListener("click", () => {
          navigator.clipboard?.writeText(b.dataset.id);
          b.innerHTML = `<i data-lucide="check" size="12"></i> Tersalin`;
          if (window.lucide) window.lucide.createIcons();
        });
      });

      document.getElementById("commentForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = document.getElementById("commentInput");
        if (!inp.value.trim()) return;
        post.comments.unshift({ id: "c-" + Date.now(), author: getGuestName(), time: "Baru saja", text: inp.value.trim(), likes: 0, replies: [] });
        posts[idx] = post; savePosts(posts); render();
      });

      container.querySelectorAll(".c-like").forEach((b) => {
        b.addEventListener("click", () => {
          const c = post.comments[Number(b.dataset.cidx)];
          c.likes = (c.likes || 0) + 1;
          posts[idx] = post; savePosts(posts); render();
        });
      });

      container.querySelectorAll(".c-reply").forEach((b) => {
        b.addEventListener("click", () => {
          const txt = prompt("Balas komentar:");
          if (!txt || !txt.trim()) return;
          const c = post.comments[Number(b.dataset.cidx)];
          c.replies = c.replies || [];
          c.replies.push({ author: getGuestName(), time: "Baru saja", text: txt.trim() });
          posts[idx] = post; savePosts(posts); render();
        });
      });

      if (window.lucide) window.lucide.createIcons();
    }

    render();
  }, 240);
}

/* ================= PROFILE ================= */
function initProfile() {
  const skel = document.getElementById("profileSkeleton");
  const content = document.getElementById("profileContent");

  setTimeout(() => {
    if (skel) skel.style.display = "none";
    if (content) content.style.display = "block";
  }, 240);

  const heading = document.getElementById("profileHeading");
  const input = document.getElementById("guestNameInput");
  const saveBtn = document.getElementById("saveGuestNameBtn");
  const myGrid = document.getElementById("myPostsGrid");
  const favGrid = document.getElementById("favPostsGrid");

  const name = getGuestName();
  heading.textContent = name;
  input.value = name;

  saveBtn.addEventListener("click", () => {
    setGuestName(input.value);
    const updated = getGuestName();
    heading.textContent = updated;
    document.querySelectorAll("#menuUsername").forEach((el) => (el.textContent = updated));
    renderLists();
  });

  function renderLists() {
    const all = loadPosts();
    const cur = getGuestName();
    const st = getUserState();
    const mine = all.filter((p) => p.author === cur);
    const favs = all.filter((p) => st.favorited.includes(p.id));

    const draw = (arr) =>
      arr.length
        ? arr
            .map((p) => {
              const thumb = (p.thumbnails && p.thumbnails[0]) || "https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz";
              return `
                <a href="post.html?id=${esc(p.id)}" class="post-card">
                  <div class="home-thumb-box">
                    <img src="${thumb}" alt="${esc(p.title)}" />
                    <div class="home-glossy-shadow" style="--gloss-color:${esc(p.glossColor || "rgba(59,130,246,0.36)")};"></div>
                  </div>
                  <div class="card-body">
                    <div class="meta-inline"><span class="cat-pill">${esc(p.category)}</span></div>
                    <h3 class="card-title">${esc(p.title)}</h3>
                  </div>
                </a>
              `;
            })
            .join("")
        : `<p style="color:var(--text-secondary);">Belum ada data.</p>`;

    myGrid.innerHTML = draw(mine);
    favGrid.innerHTML = draw(favs);
  }

  renderLists();
                            }
