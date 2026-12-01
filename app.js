// Main application controller for OS Unit 3
(function () {
  const STORAGE_KEY = "os_unit3_state_v2";

  let state = {
    activeId: "csp",
    recommendedOrder: true,
    mastered: [],
    theme: "light"
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && typeof saved === "object") {
      const validIds = new Set(window.OS_MODULES.map((m) => m.id));
      state.activeId = validIds.has(saved.activeId) ? saved.activeId : "csp";
      state.recommendedOrder = typeof saved.recommendedOrder === "boolean" ? saved.recommendedOrder : true;
      state.mastered = Array.isArray(saved.mastered)
        ? [...new Set(saved.mastered.filter((id) => validIds.has(id)))]
        : [];
      state.theme = saved.theme === "dark" ? "dark" : "light";
    }
  } catch (e) {
    // Ignore storage errors
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors
    }
  }

  function getOrderedModules() {
    const copy = [...window.OS_MODULES];
    return copy.sort((a, b) =>
      state.recommendedOrder ? a.studyOrder - b.studyOrder : a.syllabusOrder - b.syllabusOrder
    );
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const label = state.theme === "dark" ? "Light" : "Dark";
    const t1 = document.getElementById("theme-toggle");
    const t2 = document.getElementById("theme-toggle-mobile");
    if (t1) t1.textContent = label;
    if (t2) t2.textContent = label;
  }

  function renderSidebar() {
    const navList = document.getElementById("nav-list");
    const modules = getOrderedModules();

    const masteredCount = state.mastered.length;
    const total = window.OS_MODULES.length;
    const pct = Math.round((masteredCount / total) * 100);

    document.getElementById("mastery-bar").style.width = `${pct}%`;
    document.getElementById("mastery-count").textContent = `${masteredCount} / ${total}`;

    const orderBtn = document.getElementById("order-toggle");
    orderBtn.innerHTML = state.recommendedOrder
      ? `<span>Order: Study Path</span><span style="font-family:var(--font-mono);font-size:0.7rem;">Switch</span>`
      : `<span>Order: Syllabus</span><span style="font-family:var(--font-mono);font-size:0.7rem;">Switch</span>`;

    let html = "";
    let lastGroup = "";

    modules.forEach((mod, idx) => {
      const groupLabel = state.recommendedOrder
        ? mod.studyOrder <= 9
          ? "Recommended Path"
          : mod.studyOrder <= 11
            ? "Foundations"
            : "Exam Prep"
        : mod.group;

      if (groupLabel !== lastGroup) {
        html += `<div class="nav-group-label">${groupLabel}</div>`;
        lastGroup = groupLabel;
      }

      const isActive = mod.id === state.activeId;
      const isMastered = state.mastered.includes(mod.id);
      const numText = state.recommendedOrder
        ? String(idx + 1).padStart(2, "0")
        : mod.badge;

      html += `
        <button class="nav-item ${isActive ? "active" : ""}" data-id="${mod.id}">
          <span class="nav-num">${numText}</span>
          <span class="nav-title">${mod.shortTitle}</span>
          ${isMastered ? `<span class="nav-dot" title="Completed"></span>` : ""}
        </button>`;
    });

    navList.innerHTML = html;

    navList.querySelectorAll(".nav-item").forEach((btn) => {
      btn.onclick = () => {
        selectModule(btn.dataset.id);
        closeMobileMenu();
      };
    });
  }

  function renderModule() {
    const modules = getOrderedModules();
    const idx = modules.findIndex((m) => m.id === state.activeId);
    const mod = modules[idx >= 0 ? idx : 0];
    state.activeId = mod.id;

    const container = document.getElementById("module-container");
    const isMastered = state.mastered.includes(mod.id);

    let html = `
      <section class="topic-hero">
        <div class="topic-meta">
          <span>Section ${mod.badge}</span>
          <span class="meta-sep">/</span>
          <span>${mod.group}</span>
          ${mod.studyOrder <= 9 ? `<span class="meta-sep">/</span><span>Study Step ${mod.studyOrder}</span>` : ""}
        </div>
        <h2 class="topic-title">${mod.title}</h2>
        <p class="topic-tldr">${mod.tldr}</p>
      </section>

      <div id="sim-host"></div>
    `;

    const hasExtra = mod.sections.length > 0 || mod.code || mod.pros.length > 0 || mod.quiz;
    if (hasExtra) {
      html += `
        <section class="lab-card study-card">
          <div class="tabs" id="study-tabs">
            <button class="tab-btn active" data-tab="notes">Notes &amp; Key Points</button>
            ${mod.code ? `<button class="tab-btn" data-tab="code">Pseudocode</button>` : ""}
            ${mod.quiz ? `<button class="tab-btn" data-tab="quiz">Quick Check</button>` : ""}
          </div>

          <div id="tab-notes">
            <div class="info-box" style="margin-bottom:14px;">
              <h3>Definition</h3>
              <p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">${mod.definition}</p>
            </div>
            <div class="notes-grid">
              ${mod.sections
                .map(
                  (sec) => `
                <div class="info-box">
                  <h3>${sec.title}</h3>
                  <ul>
                    ${sec.items.map((it) => `<li>${it}</li>`).join("")}
                  </ul>
                </div>`
                )
                .join("")}
              ${
                mod.pros.length
                  ? `<div class="info-box">
                      <h3>Advantages</h3>
                      <ul>${mod.pros.map((p) => `<li>${p}</li>`).join("")}</ul>
                    </div>`
                  : ""
              }
              ${
                mod.cons.length
                  ? `<div class="info-box">
                      <h3>Disadvantages</h3>
                      <ul>${mod.cons.map((c) => `<li>${c}</li>`).join("")}</ul>
                    </div>`
                  : ""
              }
            </div>
            ${mod.examTip ? `<div class="exam-tip"><strong>Exam Note:</strong> ${mod.examTip}</div>` : ""}
          </div>

          ${
            mod.code
              ? `<div id="tab-code" style="display:none;">
                  <pre class="code-panel">${mod.code.map((l) => `<span class="code-line">${escapeHtml(l)}</span>`).join("")}</pre>
                </div>`
              : ""
          }

          ${
            mod.quiz
              ? `<div id="tab-quiz" style="display:none;">
                  <div class="info-box">
                    <h3>Concept Check</h3>
                    <p style="margin:0 0 12px;font-weight:500;">${mod.quiz.q}</p>
                    <div id="quiz-options">
                      ${mod.quiz.options
                        .map((opt, oIdx) => `<button class="quiz-option" data-idx="${oIdx}">${opt}</button>`)
                        .join("")}
                    </div>
                    <div id="quiz-feedback" style="margin-top:10px;font-size:0.88rem;"></div>
                  </div>
                </div>`
              : ""
          }
        </section>
      `;
    }

    container.innerHTML = html;

    const simHost = document.getElementById("sim-host");
    window.OSSims.render(mod.simId, simHost);

    const tabBtns = container.querySelectorAll(".tab-btn");
    tabBtns.forEach((btn) => {
      btn.onclick = () => {
        tabBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.dataset.tab;
        ["notes", "code", "quiz"].forEach((t) => {
          const panel = container.querySelector(`#tab-${t}`);
          if (panel) panel.style.display = t === target ? "block" : "none";
        });
      };
    });

    if (mod.quiz) {
      const optBtns = container.querySelectorAll(".quiz-option");
      const fb = container.querySelector("#quiz-feedback");
      optBtns.forEach((btn) => {
        btn.onclick = () => {
          const chosen = Number(btn.dataset.idx);
          const correct = mod.quiz.answer;
          optBtns.forEach((b, bIdx) => {
            b.disabled = true;
            if (bIdx === correct) b.classList.add("correct");
            else if (bIdx === chosen) b.classList.add("wrong");
          });
          fb.innerHTML =
            chosen === correct
              ? `<strong style="color:var(--ok);">Correct.</strong> ${mod.quiz.explain}`
              : `<strong style="color:var(--err);">Incorrect.</strong> ${mod.quiz.explain}`;
        };
      });
    }

    const prevBtn = document.getElementById("prev-module-btn");
    const nextBtn = document.getElementById("next-module-btn");
    const masterBtn = document.getElementById("mark-mastered-btn");

    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx >= modules.length - 1;

    prevBtn.onclick = () => idx > 0 && selectModule(modules[idx - 1].id);
    nextBtn.onclick = () => idx < modules.length - 1 && selectModule(modules[idx + 1].id);

    masterBtn.className = `btn btn-outline ${isMastered ? "active" : ""}`;
    masterBtn.textContent = isMastered ? "Completed" : "Mark complete";
    masterBtn.onclick = () => toggleMastered(mod.id);
  }

  function escapeHtml(str) {
    return str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  function selectModule(id) {
    state.activeId = id;
    saveState();
    renderSidebar();
    renderModule();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleMastered(id) {
    if (state.mastered.includes(id)) {
      state.mastered = state.mastered.filter((x) => x !== id);
    } else {
      state.mastered.push(id);
    }
    saveState();
    renderSidebar();
    const isMastered = state.mastered.includes(id);
    const masterBtn = document.getElementById("mark-mastered-btn");
    masterBtn.className = `btn btn-outline ${isMastered ? "active" : ""}`;
    masterBtn.textContent = isMastered ? "Completed" : "Mark complete";
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  }

  function openMobileMenu() {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebar-backdrop").classList.add("open");
    document.body.classList.add("menu-open");
    const toggle = document.getElementById("menu-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
  }

  function closeMobileMenu() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-backdrop").classList.remove("open");
    document.body.classList.remove("menu-open");
    const toggle = document.getElementById("menu-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  document.getElementById("theme-toggle").onclick = toggleTheme;
  document.getElementById("theme-toggle-mobile").onclick = toggleTheme;
  document.getElementById("menu-toggle").onclick = openMobileMenu;
  document.getElementById("sidebar-backdrop").onclick = closeMobileMenu;

  document.getElementById("order-toggle").onclick = () => {
    state.recommendedOrder = !state.recommendedOrder;
    saveState();
    renderSidebar();
    renderModule();
  };

  document.getElementById("reset-progress-btn").onclick = () => {
    state.mastered = [];
    saveState();
    renderSidebar();
    renderModule();
  };

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMobileMenu();
      return;
    }
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    const modules = getOrderedModules();
    const idx = modules.findIndex((m) => m.id === state.activeId);
    if (e.key === "ArrowRight" && idx < modules.length - 1) {
      selectModule(modules[idx + 1].id);
    } else if (e.key === "ArrowLeft" && idx > 0) {
      selectModule(modules[idx - 1].id);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMobileMenu();
  });

  applyTheme();
  renderSidebar();
  renderModule();
})();
