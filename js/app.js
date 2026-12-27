document.addEventListener("DOMContentLoaded", () => {
  let currentLang = localStorage.getItem("dr-portfolio-lang") || "uz";
  let currentFilter = "all";

  // 1. Year
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // 2. Scroll Progress Bar
  const scrollProgress = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
  });

  // 3. Smooth Cursor Glow
  const cursorGlow = document.getElementById("cursor-glow");
  if (cursorGlow && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener("mousemove", (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    });
  }

  // 4. 3D Tilt Effect on Portrait Card
  const portraitCard = document.getElementById("portrait-card");
  if (portraitCard && window.matchMedia("(pointer: fine)").matches) {
    portraitCard.addEventListener("mousemove", (e) => {
      const rect = portraitCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;
      portraitCard.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    portraitCard.addEventListener("mouseleave", () => {
      portraitCard.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
  }

  // 5. Magnetic Buttons
  document.querySelectorAll(".magnetic-btn").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.16}px, ${y * 0.2}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });

  // Helper to get active projects list (from localStorage via PortfolioStore or default)
  function getActiveProjects() {
    if (window.PortfolioStore) {
      return window.PortfolioStore.getProjects();
    }
    return typeof PORTFOLIO_PROJECTS !== "undefined" ? PORTFOLIO_PROJECTS : [];
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // 6. Animated Stat Counters
  const projectStatEl = document.querySelector(".stat-num[data-projects-stat]");
  if (projectStatEl) {
    projectStatEl.setAttribute("data-count", String(getActiveProjects().length));
  }

  document.querySelectorAll(".stat-num[data-count]").forEach((el) => {
    const target = Number(el.getAttribute("data-count")) || 0;
    const suffix = el.getAttribute("data-suffix") || "";
    const duration = 1200;
    const startTime = performance.now();

    function updateCounter(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) requestAnimationFrame(updateCounter);
    }
    requestAnimationFrame(updateCounter);
  });

  // 7. Theme Switcher
  const themeBtn = document.getElementById("theme-btn");
  const themeLabel = document.getElementById("theme-label");
  const savedTheme = localStorage.getItem("dr-editorial-theme-v2");

  if (savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    if (themeLabel) themeLabel.textContent = "LIGHT MODE";
  }

  themeBtn?.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("dr-editorial-theme-v2", "light");
      if (themeLabel) themeLabel.textContent = "DARK MODE";
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("dr-editorial-theme-v2", "dark");
      if (themeLabel) themeLabel.textContent = "LIGHT MODE";
    }
  });

  // 8. Mobile Menu
  const burgerBtn = document.getElementById("burger-btn");
  const mainNav = document.getElementById("main-nav");

  burgerBtn?.addEventListener("click", () => {
    mainNav?.classList.toggle("open");
  });

  mainNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => mainNav.classList.remove("open"));
  });

  // 9. Live Photo Picker
  const photoPicker = document.getElementById("photo-picker");
  const portraitImg = document.getElementById("portrait-img");
  photoPicker?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (portraitImg && typeof ev.target?.result === "string") {
        portraitImg.src = ev.target.result;
      }
    };
    reader.readAsDataURL(file);
  });

  // 10. Language Switcher (UZ / RU / EN)
  const langBtns = document.querySelectorAll(".lang-btn");

  function applyLanguage(lang) {
    if (typeof TRANSLATIONS === "undefined" || !TRANSLATIONS[lang]) return;
    currentLang = lang;
    localStorage.setItem("dr-portfolio-lang", lang);
    document.documentElement.lang = lang;

    const dict = TRANSLATIONS[lang];

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (key && dict[key]) el.innerHTML = dict[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && dict[key]) el.setAttribute("placeholder", dict[key]);
    });

    langBtns.forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-lang") === lang);
    });

    renderProjects(currentFilter);
  }

  langBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-lang") || "uz";
      applyLanguage(selected);
    });
  });

  // 11. Render Projects
  const projectsContainer = document.getElementById("projects-container");
  const filterTabs = document.querySelectorAll(".f-tab");

  function updateProjectCounts(total) {
    const secNameEl = document.querySelector('[data-i18n="sec_03_name"]');
    const filterAllEl = document.querySelector('[data-i18n="filter_all"]');
    if (secNameEl) {
      secNameEl.textContent = secNameEl.textContent.replace(/\(\d+\)/, `(${total})`);
    }
    if (filterAllEl) {
      filterAllEl.textContent = filterAllEl.textContent.replace(/\(\d+\)/, `(${total})`);
    }
    if (projectStatEl) {
      const suffix = projectStatEl.getAttribute("data-suffix") || "";
      projectStatEl.setAttribute("data-count", String(total));
      projectStatEl.textContent = `${total}${suffix}`;
    }
  }

  function renderProjects(filter = "all") {
    currentFilter = filter;
    const allProjects = getActiveProjects();
    updateProjectCounts(allProjects.length);
    if (!projectsContainer) return;

    const dict = (typeof TRANSLATIONS !== "undefined" && TRANSLATIONS[currentLang]) || {};
    const previewText = dict.btn_preview || "JONLI KO‘RISH";
    const visitText = dict.btn_visit || "SAYTGA O‘TISH ↗";
    const visitBotText = dict.btn_visit_bot || "BOTNI OCHISH ↗";

    const list =
      filter === "all"
        ? allProjects
        : allProjects.filter((p) => p.category === filter);

    projectsContainer.innerHTML = list
      .map((proj, idx) => {
        const descText =
          typeof proj.description === "object"
            ? proj.description[currentLang] || proj.description.uz || ""
            : proj.description || "";
        const primaryBtnText = proj.category === "bot" ? visitBotText : visitText;
        const extraLinksHtml = Array.isArray(proj.extraLinks)
          ? proj.extraLinks
              .map(
                (lnk) =>
                  `<a href="${escapeHtml(lnk.url)}" target="_blank" rel="noopener noreferrer" class="btn-outline btn-xs btn-extra-link">${escapeHtml(lnk.label)} &nearr;</a>`
              )
              .join("")
          : "";

        return `
      <article class="num-row reveal-row" style="--row-color: ${escapeHtml(proj.color || "#2563eb")}; transition-delay: ${Math.min(idx, 10) * 45}ms;">
        <div class="num-col">
          <span class="big-num">${String(idx + 1).padStart(2, "0")}</span>
        </div>
        <div class="content-col">
          <div class="project-row-top">
            <h3 class="row-title">${escapeHtml(proj.title)}</h3>
            <span class="project-domain-tag">${escapeHtml(proj.domain)}</span>
          </div>
          <p class="row-desc">${escapeHtml(descText)}</p>
          <div class="project-tech-inline">
            ${(proj.tech || []).map((t) => `<span>${escapeHtml(t)}</span>`).join("")}
          </div>
          <div class="project-row-actions">
            ${
              proj.previewable
                ? `<button type="button" class="btn-outline btn-xs" data-open-preview="${escapeHtml(proj.id)}">${previewText}</button>`
                : ""
            }
            <a href="${escapeHtml(proj.url)}" target="_blank" rel="noopener noreferrer" class="btn-solid btn-xs">${primaryBtnText}</a>
            ${extraLinksHtml}
          </div>
        </div>
      </article>
    `;
      })
      .join("");

    requestAnimationFrame(() => {
      projectsContainer.querySelectorAll(".num-row").forEach((row) => {
        row.classList.add("visible");
      });
    });

    document.querySelectorAll("[data-open-preview]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-open-preview");
        const found = getActiveProjects().find((item) => item.id === id);
        if (found) openModal(found);
      });
    });
  }

  window.addEventListener("portfolio:projects-updated", () => {
    renderProjects(currentFilter);
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderProjects(tab.getAttribute("data-filter") || "all");
    });
  });

  // Initialize language & projects
  applyLanguage(currentLang);

  // 12. Modal Logic
  const modal = document.getElementById("preview-modal");
  const mClose = document.getElementById("m-close");
  const mNum = document.getElementById("m-num");
  const mTitle = document.getElementById("m-title");
  const mExt = document.getElementById("m-ext");
  const mIframe = document.getElementById("m-iframe");

  function openModal(project) {
    if (!modal) return;
    mNum.textContent = project.num;
    mTitle.textContent = project.title;
    mExt.href = project.url;
    mIframe.src = project.url;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    mIframe.src = "about:blank";
    document.body.style.overflow = "";
  }

  mClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("open")) closeModal();
  });

  // 13. Scroll Reveal Observer
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll(".reveal-row, .reveal-up").forEach((el) => observer.observe(el));

  // 14. Contact Form
  const form = document.getElementById("editorial-form");
  const statusEl = document.getElementById("form-status");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("c-name")?.value.trim();
    const handle = document.getElementById("c-handle")?.value.trim();
    const msg = document.getElementById("c-msg")?.value.trim();
    if (!name || !handle || !msg) return;

    const dict = (typeof TRANSLATIONS !== "undefined" && TRANSLATIONS[currentLang]) || {};
    const subject = encodeURIComponent(`Portfolio Project Inquiry — ${name}`);
    const body = encodeURIComponent(`Name: ${name}
Contact: ${handle}

Message:
${msg}`);

    if (statusEl) {
      statusEl.textContent = dict.form_sent || "Xabar tayyorlandi — email ilovasi ochilmoqda.";
    }
    window.location.href = `mailto:rd04300430@gmail.com?subject=${subject}&body=${body}`;
    form.reset();
  });
});
