/* =======================================================
   data.js
   -------------------------------------------------------
   CATEGORIES is still used live — it drives the filter
   buttons on the Explore page.

   RESOURCES below is NO LONGER used by the site. Real
   resources now come from Supabase (see supabase.js +
   explore.js). This array is kept only as a reference for
   what the old mock data looked like — feel free to delete
   it once you don't need it anymore.
   ======================================================= */

const CATEGORIES = [
  "All",
  "Notes",
  "PDF",
  "Assignment",
  "Question Paper",
  "Practical",
  "Code",
  "Other"
];

// UNUSED — kept for reference only. See note above.
const RESOURCES = [
  {
    id: 1,
    title: "Python Notes",
    subject: "Python",
    type: "Notes",
    description: "Python loops and conditions — complete class notes.",
    date: "17 Aug",
    fileName: "python-loops-conditions.pdf",
    uploadedBy: "Karan"
  }
];
