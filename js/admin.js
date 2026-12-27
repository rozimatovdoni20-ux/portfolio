/* ==========================================================================
   PORTFOLIO ADMIN PANEL & LOCAL STORAGE MANAGER
   ========================================================================== */

(function () {
  const STORAGE_KEY = "dr-portfolio-projects-v1";
  const SESSION_KEY = "dr-admin-authed-v1";
  const PASSWORD_HASH = "ad25fc1532c8454fdda1d5e5258dd5771e919eaf4db2ca59842043804ccb6fb5";

  // Pure-JS SHA-256 so auth works reliably on both HTTPS and file:// origins
  function sha256(str) {
    const utf8 = unescape(encodeURIComponent(str));
    const words = [];
    for (let i = 0; i < utf8.length; i++) {
      words[i >> 2] |= (utf8.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8);
    }
    const bitLen = utf8.length * 8;
    words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
    words[(((bitLen + 64) >> 9) << 4) + 15] = bitLen;

    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];

    let H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];

    const rotr = (n, x) => (x >>> n) | (x << (32 - n));
    const W = new Array(64);

    for (let i = 0; i < words.length; i += 16) {
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        if (t < 16) {
          W[t] = words[i + t] | 0;
        } else {
          const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
          const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
          W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
        }
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + W[t]) | 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) | 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) | 0;
      }
      H[0] = (H[0] + a) | 0;
      H[1] = (H[1] + b) | 0;
      H[2] = (H[2] + c) | 0;
      H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0;
      H[5] = (H[5] + f) | 0;
      H[6] = (H[6] + g) | 0;
      H[7] = (H[7] + h) | 0;
    }

    return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }

  function cloneDefaults() {
    if (typeof PORTFOLIO_PROJECTS === "undefined") return [];
    return JSON.parse(JSON.stringify(PORTFOLIO_PROJECTS));
  }

  function normalizeProjectNumbers(list) {
    return list.map((item, idx) => ({
      ...item,
      num: String(idx + 1).padStart(2, "0")
    }));
  }

  const PortfolioStore = {
    getProjects() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return normalizeProjectNumbers(parsed);
        }
      } catch (err) {
        console.warn("Saved projects parse error:", err);
      }
      return normalizeProjectNumbers(cloneDefaults());
    },

    saveProjects(list) {
      const normalized = normalizeProjectNumbers(list);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent("portfolio:projects-updated", { detail: normalized }));
      return normalized;
    },

    resetProjects() {
      localStorage.removeItem(STORAGE_KEY);
      const defaults = normalizeProjectNumbers(cloneDefaults());
      window.dispatchEvent(new CustomEvent("portfolio:projects-updated", { detail: defaults }));
      return defaults;
    },

    hasCustomProjects() {
      return localStorage.getItem(STORAGE_KEY) !== null;
    },

    exportProjectsJs() {
      const list = this.getProjects();
      return `const PORTFOLIO_PROJECTS = ${JSON.stringify(list, null, 2)};\n`;
    }
  };

  window.PortfolioStore = PortfolioStore;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function extractDomain(url) {
    try {
      const u = new URL(url);
      if (u.hostname === "t.me") return `t.me${u.pathname}`;
      return u.hostname.replace(/^www\./, "");
    } catch {
      return url.replace(/^https?:\/\//, "").split("/")[0] || url;
    }
  }

  function slugify(text) {
    return String(text || "project")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "project";
  }

  document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("admin-modal");
    if (!modal) return;

    const openBtns = [
      document.getElementById("admin-open-btn"),
      document.getElementById("footer-admin-btn")
    ].filter(Boolean);
    const closeBtn = document.getElementById("admin-close-btn");

    const authView = document.getElementById("admin-auth-view");
    const dashView = document.getElementById("admin-dashboard-view");
    const authForm = document.getElementById("admin-auth-form");
    const passwordInput = document.getElementById("admin-password");
    const togglePassBtn = document.getElementById("admin-toggle-pass");
    const authError = document.getElementById("admin-auth-error");

    const logoutBtn = document.getElementById("admin-logout-btn");
    const exportBtn = document.getElementById("admin-export-btn");
    const copyBtn = document.getElementById("admin-copy-btn");
    const resetBtn = document.getElementById("admin-reset-btn");
    const toastEl = document.getElementById("admin-toast");
    const countBadge = document.getElementById("admin-count-badge");
    const syncBadge = document.getElementById("admin-sync-badge");

    const form = document.getElementById("admin-project-form");
    const formTitle = document.getElementById("admin-form-title");
    const editIdInput = document.getElementById("adm-edit-id");
    const titleInput = document.getElementById("adm-title");
    const categoryInput = document.getElementById("adm-category");
    const colorInput = document.getElementById("adm-color");
    const urlInput = document.getElementById("adm-url");
    const domainInput = document.getElementById("adm-domain");
    const descUzInput = document.getElementById("adm-desc-uz");
    const descRuInput = document.getElementById("adm-desc-ru");
    const descEnInput = document.getElementById("adm-desc-en");
    const techInput = document.getElementById("adm-tech");
    const previewableInput = document.getElementById("adm-previewable");
    const submitBtn = document.getElementById("adm-submit-btn");
    const cancelEditBtn = document.getElementById("adm-cancel-edit");

    const extraLinksWrap = document.getElementById("adm-extra-links");
    const addExtraLinkBtn = document.getElementById("adm-add-link-btn");
    const listContainer = document.getElementById("admin-projects-list");
    const searchInput = document.getElementById("admin-search");

    let toastTimer = null;

    function showToast(msg, type = "ok") {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.className = `admin-toast show ${type}`;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove("show");
      }, 3200);
    }

    function isAuthenticated() {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    }

    function syncViews() {
      const authed = isAuthenticated();
      if (authView) authView.hidden = authed;
      if (dashView) dashView.hidden = !authed;
      if (authed) {
        renderAdminList();
      } else {
        setTimeout(() => passwordInput?.focus(), 60);
      }
    }

    function openAdminModal() {
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      syncViews();
    }

    function closeAdminModal() {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (window.location.hash === "#admin") {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    }

    openBtns.forEach((btn) => btn.addEventListener("click", openAdminModal));
    closeBtn?.addEventListener("click", closeAdminModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeAdminModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) {
        closeAdminModal();
      }
    });

    if (window.location.hash === "#admin") {
      openAdminModal();
    }

    togglePassBtn?.addEventListener("click", () => {
      if (!passwordInput) return;
      const isPass = passwordInput.type === "password";
      passwordInput.type = isPass ? "text" : "password";
      togglePassBtn.textContent = isPass ? "YASHIRISH" : "KO‘RSATISH";
    });

    authForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = passwordInput?.value || "";
      if (sha256(val) === PASSWORD_HASH) {
        sessionStorage.setItem(SESSION_KEY, "1");
        if (authError) authError.textContent = "";
        if (passwordInput) passwordInput.value = "";
        syncViews();
        showToast("Admin panelga muvaffaqiyatli kirdingiz");
      } else {
        if (authError) authError.textContent = "Parol noto‘g‘ri. Qaytadan urinib ko‘ring.";
        passwordInput?.select();
      }
    });

    logoutBtn?.addEventListener("click", () => {
      sessionStorage.removeItem(SESSION_KEY);
      resetForm();
      syncViews();
    });

    // Color swatches
    document.querySelectorAll(".adm-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        const c = sw.getAttribute("data-color");
        if (c && colorInput) colorInput.value = c;
      });
    });

    // Extra links builder
    function addExtraLinkRow(label = "", url = "") {
      if (!extraLinksWrap) return;
      const row = document.createElement("div");
      row.className = "adm-extra-row";
      row.innerHTML = `
        <input type="text" class="adm-extra-label" placeholder="Tugma nomi (masalan: TELEGRAM GURUH)" value="${escapeHtml(label)}" />
        <input type="url" class="adm-extra-url" placeholder="https://t.me/..." value="${escapeHtml(url)}" />
        <button type="button" class="adm-remove-link" title="O‘chirish">&times;</button>
      `;
      row.querySelector(".adm-remove-link")?.addEventListener("click", () => row.remove());
      extraLinksWrap.appendChild(row);
    }

    addExtraLinkBtn?.addEventListener("click", () => addExtraLinkRow());

    function getExtraLinksFromForm() {
      if (!extraLinksWrap) return [];
      const rows = Array.from(extraLinksWrap.querySelectorAll(".adm-extra-row"));
      return rows
        .map((row) => {
          const label = row.querySelector(".adm-extra-label")?.value.trim();
          const url = row.querySelector(".adm-extra-url")?.value.trim();
          if (!label || !url) return null;
          return { label, url };
        })
        .filter(Boolean);
    }

    // Auto-fill domain & previewable when URL changes in create mode
    urlInput?.addEventListener("blur", () => {
      const url = urlInput.value.trim();
      if (!url) return;
      if (!domainInput.value.trim()) {
        domainInput.value = extractDomain(url);
      }
      if (url.includes("t.me/") && !editIdInput.value) {
        previewableInput.checked = false;
      }
    });

    function resetForm() {
      form?.reset();
      if (editIdInput) editIdInput.value = "";
      if (colorInput) colorInput.value = "#2563eb";
      if (previewableInput) previewableInput.checked = true;
      if (extraLinksWrap) extraLinksWrap.innerHTML = "";
      if (formTitle) formTitle.textContent = "YANGI LOYIHA QO‘SHISH";
      if (submitBtn) submitBtn.textContent = "LOYIHANI QO‘SHISH +";
      if (cancelEditBtn) cancelEditBtn.hidden = true;
    }

    cancelEditBtn?.addEventListener("click", resetForm);

    function loadProjectToForm(proj) {
      if (!proj) return;
      editIdInput.value = proj.id;
      titleInput.value = proj.title || "";
      categoryInput.value = proj.category || "ecommerce";
      colorInput.value = proj.color || "#2563eb";
      urlInput.value = proj.url || "";
      domainInput.value = proj.domain || "";
      descUzInput.value =
        typeof proj.description === "object" ? proj.description.uz || "" : proj.description || "";
      descRuInput.value = typeof proj.description === "object" ? proj.description.ru || "" : "";
      descEnInput.value = typeof proj.description === "object" ? proj.description.en || "" : "";
      techInput.value = Array.isArray(proj.tech) ? proj.tech.join(", ") : "";
      previewableInput.checked = Boolean(proj.previewable);

      extraLinksWrap.innerHTML = "";
      if (Array.isArray(proj.extraLinks)) {
        proj.extraLinks.forEach((lnk) => addExtraLinkRow(lnk.label, lnk.url));
      }

      formTitle.textContent = `TAHRIRLASH: #${proj.num}`;
      submitBtn.textContent = "O‘ZGARISHLARNI SAQLASH ✓";
      cancelEditBtn.hidden = false;
      form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = titleInput.value.trim();
      const category = categoryInput.value;
      const color = colorInput.value || "#2563eb";
      const url = urlInput.value.trim();
      const domain = domainInput.value.trim() || extractDomain(url);
      const descUz = descUzInput.value.trim();
      const descRu = descRuInput.value.trim() || descUz;
      const descEn = descEnInput.value.trim() || descUz;
      const tech = techInput.value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const previewable = Boolean(previewableInput.checked);
      const extraLinks = getExtraLinksFromForm();

      if (!title || !url || !descUz) {
        showToast("Loyiha nomi, URL va O‘zbekcha tavsif majburiy!", "err");
        return;
      }

      const projects = PortfolioStore.getProjects();
      const editingId = editIdInput.value;

      if (editingId) {
        const idx = projects.findIndex((p) => p.id === editingId);
        if (idx !== -1) {
          projects[idx] = {
            ...projects[idx],
            title,
            category,
            color,
            domain,
            url,
            description: { uz: descUz, ru: descRu, en: descEn },
            tech: tech.length ? tech : ["Web App"],
            previewable
          };
          if (extraLinks.length) {
            projects[idx].extraLinks = extraLinks;
          } else {
            delete projects[idx].extraLinks;
          }
          PortfolioStore.saveProjects(projects);
          renderAdminList();
          resetForm();
          showToast("Loyiha yangilandi!");
          return;
        }
      }

      // Create new unique ID
      let newId = slugify(title);
      if (projects.some((p) => p.id === newId)) {
        newId = `${newId}-${Date.now().toString(36).slice(-4)}`;
      }

      const newProj = {
        num: String(projects.length + 1).padStart(2, "0"),
        id: newId,
        title,
        category,
        color,
        domain,
        url,
        description: { uz: descUz, ru: descRu, en: descEn },
        tech: tech.length ? tech : ["HTML5", "CSS3", "JavaScript"],
        previewable
      };
      if (extraLinks.length) {
        newProj.extraLinks = extraLinks;
      }

      projects.push(newProj);
      PortfolioStore.saveProjects(projects);
      renderAdminList();
      resetForm();
      showToast("Yangi loyiha muvaffaqiyatli qo‘shildi!");
    });

    function renderAdminList() {
      if (!listContainer) return;
      const projects = PortfolioStore.getProjects();
      const q = (searchInput?.value || "").trim().toLowerCase();

      if (countBadge) {
        countBadge.textContent = `${projects.length} TA LOYIHA`;
      }
      if (syncBadge) {
        const isCustom = PortfolioStore.hasCustomProjects();
        syncBadge.textContent = isCustom ? "BRAUZERDA SAQLANGAN" : "STANDART RO‘YXAT";
        syncBadge.classList.toggle("custom", isCustom);
      }

      const filtered = q
        ? projects.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.domain.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q)
          )
        : projects;

      if (!filtered.length) {
        listContainer.innerHTML = `<div class="adm-empty">Mos loyiha topilmadi.</div>`;
        return;
      }

      listContainer.innerHTML = filtered
        .map((proj) => {
          const origIdx = projects.findIndex((p) => p.id === proj.id);
          return `
          <div class="adm-item" data-id="${escapeHtml(proj.id)}">
            <div class="adm-item-main">
              <span class="adm-item-num" style="color: ${escapeHtml(proj.color)};">${escapeHtml(proj.num)}</span>
              <div class="adm-item-info">
                <strong>${escapeHtml(proj.title)}</strong>
                <div class="adm-item-meta">
                  <span class="adm-cat-pill">${escapeHtml(proj.category.toUpperCase())}</span>
                  <span>${escapeHtml(proj.domain)}</span>
                </div>
              </div>
            </div>
            <div class="adm-item-actions">
              <button type="button" class="adm-icon-btn" data-act="up" ${origIdx === 0 ? "disabled" : ""} title="Yuqoriga">&uarr;</button>
              <button type="button" class="adm-icon-btn" data-act="down" ${origIdx === projects.length - 1 ? "disabled" : ""} title="Pastga">&darr;</button>
              <button type="button" class="adm-act-btn" data-act="edit">Tahrirlash</button>
              <button type="button" class="adm-act-btn danger" data-act="delete">O‘chirish</button>
            </div>
          </div>
        `;
        })
        .join("");
    }

    listContainer?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-act]");
      if (!btn) return;
      const row = btn.closest(".adm-item");
      const id = row?.getAttribute("data-id");
      if (!id) return;

      const projects = PortfolioStore.getProjects();
      const idx = projects.findIndex((p) => p.id === id);
      if (idx === -1) return;

      const act = btn.getAttribute("data-act");
      if (act === "edit") {
        loadProjectToForm(projects[idx]);
      } else if (act === "delete") {
        const ok = window.confirm(`"${projects[idx].title}" loyihasini o‘chirishni tasdiqlaysizmi?`);
        if (!ok) return;
        projects.splice(idx, 1);
        PortfolioStore.saveProjects(projects);
        if (editIdInput.value === id) resetForm();
        renderAdminList();
        showToast("Loyiha o‘chirildi");
      } else if (act === "up" && idx > 0) {
        [projects[idx - 1], projects[idx]] = [projects[idx], projects[idx - 1]];
        PortfolioStore.saveProjects(projects);
        renderAdminList();
      } else if (act === "down" && idx < projects.length - 1) {
        [projects[idx + 1], projects[idx]] = [projects[idx], projects[idx + 1]];
        PortfolioStore.saveProjects(projects);
        renderAdminList();
      }
    });

    searchInput?.addEventListener("input", renderAdminList);

    exportBtn?.addEventListener("click", () => {
      const code = PortfolioStore.exportProjectsJs();
      const blob = new Blob([code], { type: "application/javascript;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "projects.js";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(a.href);
      showToast("projects.js yuklab olindi! js/projects.js faylini almashtirishingiz mumkin.");
    });

    copyBtn?.addEventListener("click", async () => {
      const code = PortfolioStore.exportProjectsJs();
      try {
        await navigator.clipboard.writeText(code);
        showToast("projects.js kodi buferga nusxalandi!");
      } catch {
        showToast("Nusxalashda xatolik — Yuklab olish tugmasidan foydalaning.", "err");
      }
    });

    resetBtn?.addEventListener("click", () => {
      const ok = window.confirm(
        "Barcha qo‘lda qo‘shilgan/tahrirlangan o‘zgarishlarni bekor qilib, asl loyihalarga qaytarasizmi?"
      );
      if (!ok) return;
      PortfolioStore.resetProjects();
      resetForm();
      renderAdminList();
      showToast("Asl loyihalar ro‘yxati tiklandi");
    });
  });
})();
