document.addEventListener("DOMContentLoaded", () => {
  const siteData = window.SITE_DATA || {};
  const epics = (window.EPICS_REGISTRY || []).sort((a, b) => (a.order || 0) - (b.order || 0));

  // Utility: Safe HTML escaping
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 1. Populate Footer from data/datas.js
  const footerQuoteEl = document.getElementById("footerQuote");
  const footerCopyEl = document.getElementById("footerCopyright");
  if (footerQuoteEl && siteData.footerQuote) {
    footerQuoteEl.textContent = `"${siteData.footerQuote}"`;
  }
  if (footerCopyEl && siteData.footerCopyright) {
    footerCopyEl.textContent = siteData.footerCopyright;
  }

  // 2. Compass Menu Toggle
  const compassBtn = document.getElementById("compassBtn");
  const compassMenu = document.getElementById("compassMenu");

  if (compassBtn && compassMenu) {
    compassBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = compassMenu.classList.toggle("open");
      compassBtn.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (e) => {
      if (!compassMenu.contains(e.target) && !compassBtn.contains(e.target)) {
        compassMenu.classList.remove("open");
        compassBtn.setAttribute("aria-expanded", "false");
      }
    });

    compassMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        compassMenu.classList.remove("open");
        compassBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Infographic Nodes Interactive Reveal
  const nodes = document.querySelectorAll(".info-node");
  const infoPanel = document.getElementById("infoPanel");
  const infoPanelTitle = document.getElementById("infoPanelTitle");
  const infoPanelBody = document.getElementById("infoPanelBody");
  const infoPanelClose = document.getElementById("infoPanelClose");
  let activeKey = null;

  function closePanel() {
    infoPanel.hidden = true;
    activeKey = null;
    nodes.forEach((n) => n.classList.remove("active"));
  }

  nodes.forEach((node) => {
    node.addEventListener("click", () => {
      const key = node.dataset.key;
      const item = siteData.infographics && siteData.infographics[key];
      if (!item) return;

      if (activeKey === key) {
        closePanel();
        return;
      }

      activeKey = key;
      nodes.forEach((n) => n.classList.toggle("active", n.dataset.key === key));

      infoPanelTitle.textContent = item.title;
      infoPanelBody.innerHTML = item.paragraphs
        .map((text) => {
          if (text.startsWith("▸ ") && text.includes(":")) {
            const colonIdx = text.indexOf(":");
            const label = text.slice(2, colonIdx + 1);
            const rest = text.slice(colonIdx + 1);
            return `<p><span style="color:var(--hover-glow-color);">▸</span> <strong style="color:var(--pastel-unique);">${esc(label)}</strong>${esc(rest)}</p>`;
          }
          return `<p>${esc(text)}</p>`;
        })
        .join("");


      infoPanel.hidden = false;
      infoPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });

  if (infoPanelClose) {
    infoPanelClose.addEventListener("click", closePanel);
  }

  // 4. MAIN EPICS ARCHIVE, INTRO/SNAPSHOT TABS & TWO-VERSION READER
  const epicRoot = document.getElementById("epicAppRoot");

  if (epicRoot && epics.length > 0) {
    let activeEpicIndex = 0;
    let activePoemIndex = Math.max(
      0,
      (epics[0].poems || []).findIndex((p) => p.status === "ready")
    );
    let activeVersionTab = "canon"; // "canon" | "study"
    let activeOverviewTab = null;   // null | "intro" | "snapshot"

    function pad2(n) {
      return String(n).padStart(2, "0");
    }

    function renderOverviewDrawer(overview) {
      if (!overview || !activeOverviewTab) return "";

      let bodyHtml = "";

      if (activeOverviewTab === "intro" && overview.intro) {
        const d = overview.intro;
        bodyHtml = `
          <div class="overview-section overview-prose">
            <h3 class="overview-sec-title">${esc(d.whyTitle)}</h3>
            ${(d.whyParagraphs || []).map((p) => `<p>${esc(p)}</p>`).join("")}
          </div>

          <div class="overview-section">
            <h3 class="overview-sec-title">${esc(d.manifestoTitle)}</h3>
            <ul class="overview-list">
              ${(d.manifestoItems || [])
                .map(([head, text]) => `<li><strong>${esc(head)}:</strong> ${esc(text)}</li>`)
                .join("")}
            </ul>
          </div>

          <div class="overview-section">
            <h3 class="overview-sec-title">${esc(d.sutrasTitle)}</h3>
            ${d.sutrasIntro ? `<div class="overview-prose" style="margin-bottom:12px;"><p>${esc(d.sutrasIntro)}</p></div>` : ""}
            <ul class="overview-list">
              ${(d.sutrasItems || [])
                .map(([head, text]) => `<li><strong>${esc(head)}:</strong> ${esc(text)}</li>`)
                .join("")}
            </ul>
          </div>

          ${
            d.closingQuote
              ? `
                <div class="overview-quote-box">
                  <p class="overview-quote-text">“${esc(d.closingQuote)}”</p>
                  ${d.closingSignoff ? `<p class="overview-quote-signoff">${esc(d.closingSignoff)}</p>` : ""}
                </div>
              `
              : ""
          }
        `;
      } else if (activeOverviewTab === "snapshot" && overview.snapshot) {
        const s = overview.snapshot;
        bodyHtml = `
          <div class="overview-section">
            <h3 class="overview-sec-title">${esc(s.summaryTitle)}</h3>
            ${s.summaryIntro ? `<div class="overview-prose"><p>${esc(s.summaryIntro)}</p></div>` : ""}
            <div class="snapshot-summary-grid">
              ${(s.summaryList || [])
                .map((line) => `<div class="snapshot-summary-item">${esc(line)}</div>`)
                .join("")}
            </div>
          </div>

          <div class="overview-section">
            <h3 class="overview-sec-title">${esc(s.beforeAfterTitle)}</h3>
            <div class="overview-table-wrap">
              <table class="overview-table">
                <thead>
                  <tr>
                    <th>Dimension</th>
                    <th>Before (Traditional Literary Study)</th>
                    <th>After (Reawakened Ecological Digital Public Good)</th>
                  </tr>
                </thead>
                <tbody>
                  ${(s.beforeAfterRows || [])
                    .map(
                      ([dim, before, after]) => `
                        <tr>
                          <td>${esc(dim)}</td>
                          <td>${esc(before)}</td>
                          <td>${esc(after)}</td>
                        </tr>
                      `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="overview-section">
            <h3 class="overview-sec-title">${esc(s.sdg4Title)}</h3>
            <ul class="overview-list">
              ${(s.sdg4Items || [])
                .map(([head, text]) => `<li><strong>${esc(head)}:</strong> ${esc(text)}</li>`)
                .join("")}
            </ul>
          </div>

          <div class="overview-section">
            <h3 class="overview-sec-title">${esc(s.esdTitle)}</h3>
            <ul class="overview-list">
              ${(s.esdItems || [])
                .map(([head, text]) => `<li><strong>${esc(head)}:</strong> ${esc(text)}</li>`)
                .join("")}
            </ul>
          </div>
        `;
      }

      return `
        <div class="overview-drawer" aria-live="polite">
          <div class="overview-drawer-head">
            <div>
              ${overview.titleTa ? `<div class="overview-kicker-ta">${esc(overview.titleTa)}</div>` : ""}
              <h3 class="overview-title-en">${esc(overview.titleEn)}</h3>
              ${overview.subtitle ? `<p class="overview-subtitle">${esc(overview.subtitle)}</p>` : ""}
            </div>
            <button type="button" id="closeOverviewDrawer" class="panel-close-btn" aria-label="Close overview panel">&times;</button>
          </div>
          ${bodyHtml}
        </div>
      `;
    }

    function renderEpicsApp(scrollToReader = false) {
      const epic = epics[activeEpicIndex];
      const poems = epic.poems || [];
      const readyCount = poems.filter((p) => p.status === "ready").length;
      const totalPlanned = epic.totalPlanned || poems.length || 10;

      // Top 5-Epic Tabs
      const epicTabsHtml = epics
        .map((ep, idx) => {
          const epReady = (ep.poems || []).filter((p) => p.status === "ready").length;
          const epTotal = ep.totalPlanned || 10;
          return `
            <button type="button" class="epic-tab-btn ${idx === activeEpicIndex ? "active" : ""}" data-epic-idx="${idx}">
              <span class="epic-tab-en">${esc(ep.nameEn)}</span>
              <span class="epic-tab-ta">${esc(ep.nameTa)}</span>
              <span class="epic-tab-count">${epReady} / ${epTotal} POEMS LIVE</span>
            </button>
          `;
        })
        .join("");

      // Two Overview Tabs Inside Extended Banner (shown whenever epic.overview exists)
      const overviewTabsHtml = epic.overview
        ? `
          <div class="epic-overview-tabs" role="tablist" aria-label="${esc(epic.nameEn)} overview tabs">
            <button
              type="button"
              role="tab"
              aria-selected="${activeOverviewTab === "intro"}"
              class="overview-tab-btn ${activeOverviewTab === "intro" ? "active" : ""}"
              data-overview-tab="intro"
            >
              <span>EPIC INTRO &amp; MANIFESTO</span>
              <span class="overview-tab-arrow">${activeOverviewTab === "intro" ? "▲" : "▼"}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected="${activeOverviewTab === "snapshot"}"
              class="overview-tab-btn ${activeOverviewTab === "snapshot" ? "active" : ""}"
              data-overview-tab="snapshot"
            >
              <span>SNAPSHOT &amp; UNESCO / SDG IMPACT</span>
              <span class="overview-tab-arrow">${activeOverviewTab === "snapshot" ? "▲" : "▼"}</span>
            </button>
          </div>
          ${renderOverviewDrawer(epic.overview)}
        `
        : "";

      // 10-Poem Roadmap Cards
      const roadmapHtml =
        poems.length > 0
          ? `
            <div class="roadmap-wrapper">
              <div class="roadmap-heading-row">
                <span class="roadmap-label">${esc(epic.nameEn)} · ${totalPlanned}-POEM ROADMAP</span>
                <span class="roadmap-hint">Select any poem card below to read</span>
              </div>
              <div class="poem-roadmap-grid">
                ${poems
                  .map((p, idx) => {
                    const isReady = p.status === "ready";
                    const sdgBadges = (p.sdgs || [])
                      .map((s) => `<span class="sdg-chip">${esc(s)}</span>`)
                      .join("");
                    return `
                      <button
                        type="button"
                        class="roadmap-card ${idx === activePoemIndex ? "active" : ""} ${isReady ? "is-ready" : "is-upcoming"}"
                        data-poem-idx="${idx}"
                      >
                        <div class="roadmap-card-top">
                          <span class="roadmap-num">POEM ${pad2(p.no)}</span>
                          <span class="status-badge ${isReady ? "ready" : "upcoming"}">${isReady ? "LIVE" : "ROOM"}</span>
                        </div>
                        <div class="roadmap-title">${esc(p.titleEn)}</div>
                        <div class="roadmap-canto">${esc(p.canto)}</div>
                        <div class="roadmap-sdgs">${sdgBadges}</div>
                      </button>
                    `;
                  })
                  .join("")}
              </div>
            </div>
          `
          : "";

      // Active Poem Stage
      let stageHtml = "";
      if (poems.length === 0) {
        stageHtml = `
          <div class="upcoming-room-box">
            <h3>${esc(epic.nameEn)} (${esc(epic.nameTa)}) — 10-Poem Archive Room</h3>
            <p>${esc(epic.tagline)}</p>
            <p>Drop poems into <strong>data/epic-${epic.order}.js</strong> using the standard Silappathikaram format to publish automatically.</p>
          </div>
        `;
      } else {
        const poem = poems[activePoemIndex] || poems[0];
        const isReady = poem.status === "ready" && poem.canon;

        if (!isReady) {
          stageHtml = `
            <article id="poemReaderStage" class="poem-reader-stage">
              <div class="upcoming-room-box">
                <div class="poem-kicker">${esc(epic.nameEn)} · POEM ${pad2(poem.no)} OF ${pad2(totalPlanned)}</div>
                <h3>${esc(poem.titleEn)}</h3>
                <p><strong>Canto:</strong> ${esc(poem.canto)} &nbsp;|&nbsp; <strong>Focus:</strong> ${esc(poem.theme)}</p>
                <div class="roadmap-sdgs" style="justify-content:center; margin-bottom:16px;">
                  ${(poem.sdgs || []).map((s) => `<span class="sdg-chip">${esc(s)}</span>`).join("")}
                </div>
                <p>This poem room is reserved in <strong>data/epic-${epic.order}.js</strong> and ready for both Complete Canon and Lightweight Study versions.</p>
              </div>
              ${renderNavFooter(poems)}
            </article>
          `;
        } else {
          const canonHtml = `
            <div class="canon-view">
              <div class="canon-block">
                <h3 class="block-heading">மூலத் தமிழ் · Classical Lived Experience</h3>
                <div class="classic-quote-box">${esc(poem.canon.classicTa)}</div>
              </div>

              <div class="canon-block">
                <h3 class="block-heading">மறுமலர்ச்சிப் பாடல் · Reawakened Verse</h3>
                <div class="bilingual-split">
                  <div class="verse-card ta-card">
                    <div class="block-heading">தமிழ் (Reawakened Tamil)</div>
                    <div class="verse-body">${esc(poem.canon.verseTa)}</div>
                  </div>
                  <div class="verse-card">
                    <div class="block-heading">English (Reawakened English)</div>
                    <div class="verse-body">${esc(poem.canon.verseEn)}</div>
                  </div>
                </div>
              </div>

              <div class="canon-block">
                <h3 class="block-heading">Bilingual Commentary &amp; UNESCO ESD / SDG Architecture</h3>
                <div class="bilingual-split">
                  <div class="explain-card ta-card">
                    <div class="block-heading">தமிழ் விளக்கம் (Tamil Explanation)</div>
                    <p class="explain-body">${esc(poem.canon.expTa)}</p>
                  </div>
                  <div class="explain-card">
                    <div class="block-heading">English Explanation</div>
                    <p class="explain-body">${esc(poem.canon.expEn)}</p>
                  </div>
                </div>
              </div>

              <div class="green-thinking-box">
                <div class="green-thinking-title">GREEN THINKING · பசுமைச் சிந்தனை (UNESCO ESD &amp; UN SDG LENS)</div>
                <ul class="green-thinking-list">
                  ${(poem.canon.greenLens || [])
                    .map(([head, body]) => `<li><strong>${esc(head)}:</strong> ${esc(body)}</li>`)
                    .join("")}
                </ul>
              </div>

              <div class="axiom-plaque">
                <span class="axiom-label">சுருக்கப் பொன்மொழி · DISTILLED AXIOM</span>
                <p class="axiom-ta">“${esc(poem.canon.axiomTa)}”</p>
                <p class="axiom-en">(${esc(poem.canon.axiomEn)})</p>
              </div>
            </div>
          `;

          const studyHtml = `
            <div class="study-view">
              <div class="study-banner">
                <div class="study-banner-text">
                  <strong>எளிய சந்தப் பாடல் · Lightweight Rhyming Study Version</strong> — Crafted for students, classrooms &amp; quick memorization
                </div>
                <button type="button" id="copyStudyBtn" class="copy-study-btn">COPY STUDY VERSE</button>
              </div>

              <div class="bilingual-split">
                <div class="study-card ta-card">
                  <div class="block-heading">தமிழ் · Rhyming Study Verse</div>
                  <div class="study-verse">${esc(poem.study && poem.study.ta)}</div>
                </div>
                <div class="study-card">
                  <div class="block-heading">English · Rhyming Study Verse</div>
                  <div class="study-verse">${esc(poem.study && poem.study.en)}</div>
                </div>
              </div>
            </div>
          `;

          stageHtml = `
            <article id="poemReaderStage" class="poem-reader-stage">
              <div class="poem-stage-head">
                <div class="poem-kicker">பாடல் ${pad2(poem.no)} · POEM ${pad2(poem.no)} OF ${pad2(totalPlanned)}</div>
                <h2 class="poem-main-title">
                  ${esc(poem.titleEn)}
                  ${poem.titleTa ? `<span class="ta-inline">(${esc(poem.titleTa)})</span>` : ""}
                </h2>
                <div class="poem-meta-box">
                  <div><strong>Source Inspiration:</strong> ${esc(poem.source)}</div>
                  <div><strong>Global Alignment:</strong> ${esc(poem.alignment)}</div>
                </div>
              </div>

              <!-- TWO-VERSION TAB SWITCHER -->
              <div class="version-tabs-bar" role="tablist" aria-label="Poem reading versions">
                <button
                  type="button"
                  role="tab"
                  aria-selected="${activeVersionTab === "canon"}"
                  class="version-tab-btn ${activeVersionTab === "canon" ? "active" : ""}"
                  data-version="canon"
                >
                  <span class="vtab-title">COMPLETE CANON VERSION</span>
                  <span class="vtab-sub">முழுப் பதிப்பு · Classical, Commentary &amp; UNESCO ESD Lens</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected="${activeVersionTab === "study"}"
                  class="version-tab-btn ${activeVersionTab === "study" ? "active" : ""}"
                  data-version="study"
                >
                  <span class="vtab-title">STUDENT STUDY VERSION</span>
                  <span class="vtab-sub">எளிய சந்தப் பாடல் · Lightweight Rhyming Verse</span>
                </button>
              </div>

              ${activeVersionTab === "canon" ? canonHtml : studyHtml}

              ${renderNavFooter(poems)}
            </article>
          `;
        }
      }

      epicRoot.innerHTML = `
        <div class="epics-shell">
          <div class="epic-selector-bar">${epicTabsHtml}</div>

          <div class="epic-header-banner">
            <div class="epic-header-top">
              <div>
                <h2 class="epic-header-title">${esc(epic.nameEn)} <span>${esc(epic.nameTa)}</span></h2>
                <p class="epic-header-tagline">${esc(epic.tagline)}</p>
              </div>
              <div class="epic-progress-pill">${readyCount} / ${totalPlanned} POEMS PUBLISHED</div>
            </div>
            ${overviewTabsHtml}
          </div>

          ${roadmapHtml}
          ${stageHtml}
        </div>
      `;

      attachEpicEvents(poems);

      if (scrollToReader) {
        const stageEl = document.getElementById("poemReaderStage");
        if (stageEl) stageEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    function renderNavFooter(poems) {
      return `
        <div class="poem-nav-footer">
          <button type="button" id="prevPoemBtn" class="poem-nav-btn" ${activePoemIndex <= 0 ? "disabled" : ""}>
            &larr; Previous Poem
          </button>
          <button type="button" id="nextPoemBtn" class="poem-nav-btn" ${activePoemIndex >= poems.length - 1 ? "disabled" : ""}>
            Next Poem &rarr;
          </button>
        </div>
      `;
    }

    function attachEpicEvents(poems) {
      epicRoot.querySelectorAll(".epic-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeEpicIndex = Number(btn.dataset.epicIdx);
          const nextPoems = epics[activeEpicIndex].poems || [];
          const firstReady = nextPoems.findIndex((p) => p.status === "ready");
          activePoemIndex = firstReady >= 0 ? firstReady : 0;
          activeOverviewTab = null;
          renderEpicsApp(false);
        });
      });

      epicRoot.querySelectorAll(".overview-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.overviewTab;
          activeOverviewTab = activeOverviewTab === tab ? null : tab;
          renderEpicsApp(false);
        });
      });

      const closeOverviewBtn = document.getElementById("closeOverviewDrawer");
      if (closeOverviewBtn) {
        closeOverviewBtn.addEventListener("click", () => {
          activeOverviewTab = null;
          renderEpicsApp(false);
        });
      }

      epicRoot.querySelectorAll(".roadmap-card").forEach((card) => {
        card.addEventListener("click", () => {
          activePoemIndex = Number(card.dataset.poemIdx);
          renderEpicsApp(true);
        });
      });

      epicRoot.querySelectorAll(".version-tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeVersionTab = btn.dataset.version;
          renderEpicsApp(false);
        });
      });

      const prevBtn = document.getElementById("prevPoemBtn");
      const nextBtn = document.getElementById("nextPoemBtn");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          if (activePoemIndex > 0) {
            activePoemIndex--;
            renderEpicsApp(true);
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          if (activePoemIndex < poems.length - 1) {
            activePoemIndex++;
            renderEpicsApp(true);
          }
        });
      }

      const copyBtn = document.getElementById("copyStudyBtn");
      if (copyBtn && poems[activePoemIndex] && poems[activePoemIndex].study) {
        copyBtn.addEventListener("click", () => {
          const p = poems[activePoemIndex];
          const textToCopy =
            `Poem ${pad2(p.no)}: ${p.titleEn} (${p.titleTa})\n\n` +
            `தமிழ் (எளிய சந்தப் பாடல்):\n${p.study.ta}\n\n` +
            `English (Lightweight Study Version):\n${p.study.en}`;

          navigator.clipboard.writeText(textToCopy).then(() => {
            copyBtn.textContent = "COPIED!";
            setTimeout(() => {
              copyBtn.textContent = "COPY STUDY VERSE";
            }, 1800);
          });
        });
      }
    }

    renderEpicsApp(false);
  }

  // 4B. Populate About the Author from data/datas.js + Language Toggle
  const authorData = siteData.author;
  if (authorData) {
    const nameEl = document.getElementById("authorName");
    const roleEl = document.getElementById("authorRole");
    const bioEnEl = document.getElementById("authorBioEn");
    const bioTaEl = document.getElementById("authorBioTa");
    const mottoEnEl = document.getElementById("authorMottoEn");
    const mottoTaEl = document.getElementById("authorMottoTa");
    const bioGrid = document.getElementById("authorBioGrid");
    const langBtns = document.querySelectorAll(".lang-btn");

    if (nameEl) nameEl.textContent = authorData.name;
    if (roleEl) roleEl.textContent = authorData.role;
    if (bioEnEl && Array.isArray(authorData.en)) {
      bioEnEl.innerHTML = authorData.en.map((p) => `<p>${esc(p)}</p>`).join("");
    }
    if (bioTaEl && Array.isArray(authorData.ta)) {
      bioTaEl.innerHTML = authorData.ta.map((p) => `<p>${esc(p)}</p>`).join("");
    }
    if (mottoEnEl) mottoEnEl.textContent = authorData.mottoEn;
    if (mottoTaEl) mottoTaEl.textContent = authorData.mottoTa;

    langBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.langMode;
        langBtns.forEach((b) => b.classList.toggle("active", b === btn));
        if (bioGrid) {
          bioGrid.classList.remove("mode-both", "mode-en", "mode-ta");
          bioGrid.classList.add(`mode-${mode}`);
        }
      });
    });
  }

  // 5. Back to Top Visibility
  const backToTop = document.getElementById("backToTop");
  if (backToTop) {
    window.addEventListener("scroll", () => {
      backToTop.classList.toggle("visible", window.scrollY > 320);
    });
  }
});