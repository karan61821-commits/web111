/* =======================================================
   supabase.js
   -------------------------------------------------------
   Connects this website to your Supabase project
   ("college web"). This file just creates ONE shared
   client that every other script (explore.js, upload.js)
   uses to talk to the database and file storage.

   SUPABASE_URL      -> your project's address
   SUPABASE_ANON_KEY -> the PUBLIC key (safe to expose in
                         frontend code — this is NOT the
                         secret/service_role key)
   ======================================================= */

const SUPABASE_URL = "https://uvqynxosmctspnhouomf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_k9BA83yu9EPD0jjVeYrVIw_mz3HHanH";

// `supabase` here is the global provided by the Supabase JS library
// (loaded via <script> tag in index.html / upload.html, right before
// this file). We create ONE client and reuse it everywhere.
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
