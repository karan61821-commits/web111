/* =======================================================
   explore.js
   -------------------------------------------------------
   Fetches resources from Supabase (table: "resources"),
   renders them as cards, and wires up search + category
   filtering. Files are opened via a public Supabase
   Storage URL built from each resource's file_path.
   ======================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("cardGrid");
  const searchInput = document.getElementById("searchInput");
  const filterBar = document.getElementById("filterBar");
  const resultsCount = document.getElementById("resultsCount");

  let activeCategory = "All";
  let searchTerm = "";
  let allResources = []; // populated from Supabase

  /* ---------- build the filter buttons from CATEGORIES ---------- */
  function renderFilters() {
    filterBar.innerHTML = "";
    CATEGORIES.forEach((category) => {
      const btn = document.createElement("button");
      btn.className = "filter-btn" + (category === activeCategory ? " active" : "");
      btn.textContent = category;
      btn.type = "button";
      btn.addEventListener("click", () => {
        activeCategory = category;
        renderFilters();
        renderCards();
      });
      filterBar.appendChild(btn);
    });
  }

  /* ---------- turn a stored timestamp into "17 Aug" style text ---------- */
  function formatDate(isoString) {
    if (!isoString) return "";
    const d = new Date(isoString);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  }

  /* ---------- get a public download/open URL for a stored file ---------- */
  function getFileUrl(filePath) {
    const { data } = supabaseClient.storage
      .from("study-materials")
      .getPublicUrl(filePath);
    return data ? data.publicUrl : "#";
  }

  /* ---------- build one resource card ---------- */
  function createCard(resource) {
    const card = document.createElement("article");
    card.className = "card";

    card.innerHTML = `
      <div class="card-top">
        <span></span><span></span><span></span>
      </div>
      <div class="card-body">
        <span class="card-type-tag">${resource.type}</span>
        <h3>${resource.title}</h3>
        <p class="subject">${resource.subject}</p>
        <p class="desc">${resource.description ? resource.description : "No description added."}</p>
        <p class="card-file">📄 ${resource.file_name}</p>
        <div class="card-meta">
          <span>Added: ${formatDate(resource.created_at)}</span>
          <span>${resource.uploaded_by ? "by " + resource.uploaded_by : ""}</span>
        </div>
        <div class="card-actions">
          <a class="open-btn" href="${getFileUrl(resource.file_path)}" target="_blank" rel="noopener noreferrer">OPEN</a>
          <button class="download-btn" type="button" title="Download this file">⬇</button>
        </div>
      </div>
    `;

    card.querySelector(".download-btn").addEventListener("click", (e) => downloadFile(resource, e.currentTarget));

    return card;
  }

  /* ---------- force a real download instead of opening in a new tab ---------- */
  async function downloadFile(resource, btnEl) {
    const originalText = btnEl.textContent;
    btnEl.disabled = true;
    btnEl.textContent = "...";

    try {
      const { data, error } = await supabaseClient.storage
        .from("study-materials")
        .download(resource.file_path);

      if (error || !data) {
        console.error("Download error:", error);
        alert("Couldn't download the file. Please try again.");
        return;
      }

      const blobUrl = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = resource.file_name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Unexpected download error:", err);
      alert("Couldn't download the file. Please try again.");
    } finally {
      btnEl.disabled = false;
      btnEl.textContent = originalText;
    }
  }

  /* ---------- filter (client-side, over whatever we already fetched) ---------- */
  function getFilteredResources() {
    const term = searchTerm.trim().toLowerCase();

    return allResources.filter((r) => {
      const matchesCategory = activeCategory === "All" || r.type === activeCategory;
      const matchesSearch =
        term === "" ||
        r.title.toLowerCase().includes(term) ||
        r.subject.toLowerCase().includes(term) ||
        (r.description || "").toLowerCase().includes(term) ||
        r.type.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }

  /* ---------- render whatever the current filter/search produces ---------- */
  function renderCards() {
    const filtered = getFilteredResources();

    grid.innerHTML = "";

    if (filtered.length === 0) {
      const message = allResources.length === 0
        ? "No study material has been uploaded yet."
        : "No resources found. Try a different search or category.";
      grid.innerHTML = `<div class="empty-state">${message}</div>`;
    } else {
      filtered.forEach((r) => grid.appendChild(createCard(r)));
    }

    if (resultsCount) {
      resultsCount.textContent = `${filtered.length} resource${filtered.length === 1 ? "" : "s"}`;
    }
  }

  function showLoading() {
    grid.innerHTML = `<div class="empty-state">Loading study material...</div>`;
  }

  function showError() {
    grid.innerHTML = `<div class="empty-state">Couldn't load study material. Please try again.</div>`;
  }

  /* ---------- fetch resources from Supabase, newest first ---------- */
  async function loadResources() {
    showLoading();

    const { data, error } = await supabaseClient
      .from("resources")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase fetch error:", error);
      showError();
      return;
    }

    allResources = data || [];
    renderCards();
  }

  searchInput.addEventListener("input", (e) => {
    searchTerm = e.target.value;
    renderCards();
  });

  renderFilters();
  loadResources();
});
