(function () {
  const content = window.JOBBKOMPASSEN_CONTENT;
  const jobStatus = document.querySelector("[data-job-status]");
  const jobList = document.querySelector("[data-job-list]");
  const jobButtons = Array.from(document.querySelectorAll("[data-job-mode]"));

  const searches = {
    precise: [
      "produktionsoperatör",
      "processoperatör",
      "driftoperatör",
      "lageradministratör",
      "terminaladministratör",
      "godsmottagare",
      "orderadministratör",
      "handläggare",
      "arkivassistent",
      "transportadministratör",
      "informationssamordnare",
      "e-handelskoordinator",
      "kulturvärd"
    ],
    broad: [
      "logistik",
      "lager",
      "terminal",
      "godsmottagning",
      "transport",
      "arkiv",
      "digitalisering",
      "informationshantering",
      "e-handel",
      "kulturarv"
    ]
  };

  function setStatus(message, variant) {
    if (!jobStatus) return;
    jobStatus.textContent = message;
    jobStatus.className = variant ? `rss-message ${variant}` : "rss-message";
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function formatDate(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("sv-SE", { year: "numeric", month: "short", day: "numeric" }).format(date);
  }

  function renderEducation() {
    const root = document.querySelector("[data-education-groups]");
    if (!root) return;
    root.innerHTML = content.educationGroups.map((group) => {
      const cards = group.items.map(([title, provider, url, description]) => `
        <article class="education-card">
          <div>
            <span class="tag">${escapeHtml(group.sector)}</span>
            <h3>${escapeHtml(title)}</h3>
          </div>
          <p><strong>${escapeHtml(provider)}</strong></p>
          <p>${escapeHtml(description)}</p>
          <a class="button-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Öppna utbildningen</a>
        </article>
      `).join("");
      return `
        <section class="education-group">
          <div>
            <p class="eyebrow">${escapeHtml(group.sector)}</p>
            <h3>${escapeHtml(group.title)}</h3>
          </div>
          <div class="education-grid">${cards}</div>
        </section>
      `;
    }).join("");
  }

  function normalizeAd(ad) {
    return {
      id: ad.id,
      title: ad.headline || "Annons utan rubrik",
      employer: ad.employer?.name || ad.employer?.workplace || "Arbetsgivare saknas",
      location: ad.workplace_address?.municipality || ad.workplace_address?.region || "Plats saknas",
      published: ad.publication_date,
      deadline: ad.application_deadline || ad.last_publication_date,
      url: ad.webpage_url,
      description: ad.description?.text || ""
    };
  }

  function descriptionSnippet(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= 190) return clean;
    return `${clean.slice(0, 190).trim()}...`;
  }

  function renderJobs(ads) {
    if (!jobList) return;
    if (!ads.length) {
      jobList.innerHTML = '<div class="status-card"><p>Inga annonser hittades just nu. Prova det andra spåret eller öppna Indeed-sökningarna.</p></div>';
      return;
    }

    jobList.innerHTML = ads.map((ad) => `
      <article class="job-card">
        <div class="job-card-main">
          <span class="tag">${escapeHtml(ad.location)}</span>
          <h3>${escapeHtml(ad.title)}</h3>
          <p><strong>${escapeHtml(ad.employer)}</strong></p>
          <p>${escapeHtml(descriptionSnippet(ad.description))}</p>
        </div>
        <div class="job-card-meta">
          <span>Publicerad ${escapeHtml(formatDate(ad.published))}</span>
          <span>Sök senast ${escapeHtml(formatDate(ad.deadline))}</span>
        </div>
        <a class="button-link" href="${escapeHtml(ad.url)}" target="_blank" rel="noopener noreferrer">Öppna annonsen</a>
      </article>
    `).join("");
  }

  async function fetchOne(term) {
    const params = new URLSearchParams({
      q: term,
      region: "CifL_Rzy_Mku",
      limit: "10"
    });
    const response = await fetch(`https://jobsearch.api.jobtechdev.se/search?${params.toString()}`, {
      headers: { accept: "application/json" }
    });
    if (!response.ok) throw new Error(`JobTech svarade ${response.status}`);
    const data = await response.json();
    return Array.isArray(data.hits) ? data.hits : [];
  }

  async function loadJobs(mode) {
    const terms = searches[mode] || searches.precise;
    jobButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.jobMode === mode);
    });
    setStatus(`Hämtar annonser för ${mode === "precise" ? "precist spår" : "brett spår"} från JobTech...`);

    try {
      const batches = await Promise.allSettled(terms.map(fetchOne));
      const ads = [];
      const seen = new Set();
      batches.forEach((batch) => {
        if (batch.status !== "fulfilled") return;
        batch.value.map(normalizeAd).forEach((ad) => {
          if (!ad.id || seen.has(ad.id)) return;
          seen.add(ad.id);
          ads.push(ad);
        });
      });
      ads.sort((a, b) => new Date(b.published || 0) - new Date(a.published || 0));
      renderJobs(ads.slice(0, 30));
      setStatus(`Visar ${Math.min(ads.length, 30)} aktuella annonser från Platsbanken/JobTech.`, "ok");
    } catch (error) {
      console.error("JobTech-fel", error);
      setStatus("Jobbannonser kunde inte hämtas just nu. Använd Indeed-länkarna nedan.", "warning");
    }
  }

  window.addEventListener("error", (event) => {
    console.error("JavaScript-fel", event.error || event.message);
  });

  window.addEventListener("unhandledrejection", (event) => {
    console.error("Ohanterat löfte", event.reason);
  });

  document.addEventListener("DOMContentLoaded", () => {
    renderEducation();
    jobButtons.forEach((button) => {
      button.addEventListener("click", () => loadJobs(button.dataset.jobMode));
    });
    loadJobs("precise");
  });
})();
