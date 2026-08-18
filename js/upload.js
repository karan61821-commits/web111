/* =======================================================
   upload.js
   -------------------------------------------------------
   Real upload flow:
   1. Validate the form
   2. Upload the actual file to Supabase Storage
      (bucket: study-materials)
   3. Save a row about it in the Supabase database
      (table: resources)
   4. Show success/failure, matching the pixel UI
   ======================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("uploadForm");
  const banner = document.getElementById("successBanner");
  if (!form) return;

  const submitBtn = form.querySelector(".submit-btn");
  const defaultBtnText = submitBtn.textContent;

  const MAX_FILE_SIZE_MB = 20;
  const ALLOWED_EXTENSIONS = [
    // documents
    "pdf", "doc", "docx", "ppt", "pptx", "txt", "zip",
    "jpg", "jpeg", "png",
    // code (since "Code" is one of the categories)
    "py", "c", "cpp", "h", "java", "js", "html", "css",
    "json", "sql", "sh", "ipynb"
  ];

  function showBanner(message, isError) {
    banner.textContent = message;
    banner.classList.add("show");
    banner.style.background = isError ? "#f87171" : "";
    banner.scrollIntoView({ behavior: "smooth", block: "center" });

    clearTimeout(window.__bannerTimeout);
    window.__bannerTimeout = setTimeout(() => {
      banner.classList.remove("show");
      banner.style.background = "";
    }, 6000);
  }

  function getExtension(fileName) {
    return fileName.split(".").pop().toLowerCase();
  }

  function setBusy(isBusy) {
    submitBtn.disabled = isBusy;
    submitBtn.textContent = isBusy ? "UPLOADING..." : defaultBtnText;
    submitBtn.style.opacity = isBusy ? "0.6" : "1";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fileInput = document.getElementById("fieldFile");
    const title = document.getElementById("fieldTitle").value.trim();
    const subject = document.getElementById("fieldSubject").value;
    const type = document.getElementById("fieldType").value;
    const description = document.getElementById("fieldDescription").value.trim();
    const uploadedBy = document.getElementById("fieldUploader").value.trim();
    const file = fileInput.files[0];

    /* ---------- validation (kept simple, clear messages) ---------- */
    if (!file) return showBanner("Please choose a file to upload.", true);
    if (!title) return showBanner("Please add a title.", true);
    if (!subject) return showBanner("Please select a subject.", true);
    if (!type) return showBanner("Please select a type.", true);
    if (!uploadedBy) return showBanner("Please enter your name.", true);

    const ext = getExtension(file.name);
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return showBanner("File type not supported.", true);
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      return showBanner(`File is too large (max ${MAX_FILE_SIZE_MB}MB).`, true);
    }

    setBusy(true);

    try {
      /* ---------- 1. upload the actual file to Storage ---------- */
      const uniquePath = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

      const { error: uploadError } = await supabaseClient.storage
        .from("study-materials")
        .upload(uniquePath, file);

      if (uploadError) {
        console.error("Storage upload error:", uploadError);
        showBanner("Upload failed. Please try again.", true);
        setBusy(false);
        return;
      }

      /* ---------- 2. save the metadata row in the database ---------- */
      const { error: insertError } = await supabaseClient
        .from("resources")
        .insert({
          title,
          subject,
          type,
          description: description || null,
          uploaded_by: uploadedBy,
          file_name: file.name,
          file_path: uniquePath
        });

      if (insertError) {
        console.error("Database insert error:", insertError);
        showBanner("Upload failed. Please try again.", true);
        setBusy(false);
        return;
      }

      /* ---------- success ---------- */
      showBanner("Material uploaded successfully! 🚀", false);
      form.reset();
    } catch (err) {
      console.error("Unexpected upload error:", err);
      showBanner("Upload failed. Please try again.", true);
    } finally {
      setBusy(false);
    }
  });
});
