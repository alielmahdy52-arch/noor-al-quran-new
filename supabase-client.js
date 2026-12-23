// Configuration publique de Noor Al-Quran
(() => {
  const URL_PROJET = "https://wrnilecavistleerrulk.supabase.co";
  const CLE_PUBLIQUE = "sb_publishable_n4gO88k5fZP-U_pQMZcEEA_zbq9kW6h";

  if (!window.supabase?.createClient) {
    console.error("Bibliothèque Supabase non chargée.");
    return;
  }

  window.noorSupabase = window.supabase.createClient(
    URL_PROJET,
    CLE_PUBLIQUE
  );
})();
