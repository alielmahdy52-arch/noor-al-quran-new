(() => {
  "use strict";

  const supabase = window.noorSupabase;

  if (!supabase) {
    console.error("Supabase indisponible.");
    return;
  }

  const TABLE = "noor_user_data";
  const META_KEY = "noorSyncMeta";
  const OWNER_KEY = "noorSyncOwner";

  const CLES = [
    "noorFavorisCoran",
    "noorVersetsLus",
    "noorHistoriqueLectures",
    "noorObjectifVersets",
    "noorDhikrCompteur",
    "noorLangue",
    "noorTheme",
    "noorNotifications",
    "noorVillePriere",
    "noorNom"
  ];

  const originalSet = Storage.prototype.setItem;
  const originalRemove = Storage.prototype.removeItem;

  let enCours = false;
  let modificationEnAttente = false;
  let applicationDistante = false;
  let minuterie = null;

  let utilisateurActif = null;

  function cleMeta(id) {
    return META_KEY + ":" + id;
  }

  function cleInstantane(id) {
    return "noorSyncLocal:" + id;
  }

  function lireMeta(id) {
    try {
      return JSON.parse(
        localStorage.getItem(cleMeta(id)) || "{}"
      );
    } catch {
      return {};
    }
  }

  function sauverMeta(meta, id) {
    originalSet.call(
      localStorage,
      cleMeta(id),
      JSON.stringify(meta)
    );
  }

  function sauverInstantane(id) {
    if (!id) return;

    const valeurs = {};

    for (const cle of CLES) {
      const valeur = localStorage.getItem(cle);

      if (valeur !== null) {
        valeurs[cle] = valeur;
      }
    }

    originalSet.call(
      localStorage,
      cleInstantane(id),
      JSON.stringify({
        valeurs,
        meta: lireMeta(id)
      })
    );
  }

  function chargerInstantane(id) {
    try {
      const donnees = JSON.parse(
        localStorage.getItem(cleInstantane(id)) || "null"
      );

      if (
        !donnees ||
        typeof donnees !== "object" ||
        Array.isArray(donnees) ||
        !donnees.valeurs ||
        typeof donnees.valeurs !== "object" ||
        Array.isArray(donnees.valeurs)
      ) {
        return false;
      }

      const valeurs = donnees.valeurs;

      for (const cle of CLES) {
        if (typeof valeurs[cle] === "string") {
          originalSet.call(localStorage, cle, valeurs[cle]);
        }
      }

      if (
        donnees.meta &&
        typeof donnees.meta === "object" &&
        !Array.isArray(donnees.meta)
      ) {
        sauverMeta(donnees.meta, id);
      }

      return true;
    } catch (erreur) {
      console.warn("Instantané local illisible :", erreur.message);
      return false;
    }
  }

  function changerCompte(nouvelId) {
    if (utilisateurActif === nouvelId) return;

    const ancienId = utilisateurActif;
    const dernierId = localStorage.getItem(OWNER_KEY);

    // Sauvegarder les données du compte actuellement actif.
    if (ancienId) {
      sauverInstantane(ancienId);
    }

    // Première connexion : migrer les données locales existantes.
    if (!ancienId && !dernierId && nouvelId) {
      const valeurs = {};

      for (const cle of CLES) {
        const valeur = localStorage.getItem(cle);
        if (valeur !== null) valeurs[cle] = valeur;
      }

      let ancienneMeta = {};
      try {
        ancienneMeta = JSON.parse(
          localStorage.getItem(META_KEY) || "{}"
        );

        if (
          !ancienneMeta ||
          typeof ancienneMeta !== "object" ||
          Array.isArray(ancienneMeta)
        ) {
          ancienneMeta = {};
        }
      } catch {
        ancienneMeta = {};
      }

      // Ne jamais remplacer une sauvegarde existante.
      if (!localStorage.getItem(cleInstantane(nouvelId))) {
        originalSet.call(
          localStorage,
          cleInstantane(nouvelId),
          JSON.stringify({
            valeurs,
            meta: ancienneMeta
          })
        );

        sauverMeta(ancienneMeta, nouvelId);
        originalRemove.call(localStorage, META_KEY);
      }
    }

    // Vérifier la sauvegarde du compte avant toute suppression locale.
    if (nouvelId) {
      const instantane = localStorage.getItem(cleInstantane(nouvelId));

      if (instantane !== null) {
        try {
          const test = JSON.parse(instantane);

          if (
            !test ||
            typeof test !== "object" ||
            !test.valeurs ||
            typeof test.valeurs !== "object" ||
            Array.isArray(test.valeurs)
          ) {
            throw new Error("Format d'instantané invalide.");
          }
        } catch (erreur) {
          console.error(
            "Changement de compte annulé : sauvegarde illisible.",
            erreur.message
          );
          return;
        }
      }
    }

    // Vider les données actives avant de charger un autre compte.
    for (const cle of CLES) {
      originalRemove.call(localStorage, cle);
    }

    utilisateurActif = nouvelId;

    // Déconnexion : garder l'identifiant du dernier compte.
    if (!nouvelId) {
      if (ancienId) {
        originalSet.call(localStorage, OWNER_KEY, ancienId);
      }
      return;
    }

    // Restaurer exclusivement l'instantané du compte connecté.
    const instantaneExiste =
      localStorage.getItem(cleInstantane(nouvelId)) !== null;

    const restaurationReussie = chargerInstantane(nouvelId);

    // Ne jamais remplacer une sauvegarde existante si sa restauration échoue.
    if (instantaneExiste && !restaurationReussie) {
      console.error(
        "Compte non activé : restauration de la sauvegarde impossible."
      );
      utilisateurActif = null;
      return;
    }

    originalSet.call(localStorage, OWNER_KEY, nouvelId);
    sauverInstantane(nouvelId);
  }

  function programmerSync() {
    if (applicationDistante || !utilisateurActif) return;

    if (enCours) {
      modificationEnAttente = true;
      return;
    }

    clearTimeout(minuterie);
    minuterie = setTimeout(synchroniser, 1500);
  }

  function lireLocales(meta) {
    const items = {};

    for (const cle of CLES) {
      const valeur = localStorage.getItem(cle);
      const ancienneMeta = meta[cle];

      if (valeur === null) {
        if (ancienneMeta?.deleted) {
          items[cle] = ancienneMeta;
        }
        continue;
      }

      const date = typeof ancienneMeta === "object"
        ? Number(ancienneMeta.updatedAt) || 0
        : 0;

      items[cle] = {
        value: valeur,
        updatedAt: date,
        deleted: false,
        legacy: date === 0
      };
    }

    return items;
  }

  async function sessionToujoursActive(id) {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    return data.session?.user?.id === id;
  }

  async function synchroniser() {
    if (enCours) {
      modificationEnAttente = true;
      return;
    }

    enCours = true;
    modificationEnAttente = false;

    try {
      if (!navigator.onLine) return;

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const utilisateur = sessionData.session?.user;

      if (!utilisateur) {
        changerCompte(null);
        return;
      }

      changerCompte(utilisateur.id);

      // Ne jamais synchroniser si le changement de compte a échoué.
      if (utilisateurActif !== utilisateur.id) {
        console.warn("Synchronisation annulée : compte non activé.");
        return;
      }

      const id = utilisateur.id;
      const meta = lireMeta(id);
      const locales = lireLocales(meta);

      const { data: ligne, error: lectureErreur } =
        await supabase
          .from(TABLE)
          .select("data")
          .eq("user_id", id)
          .maybeSingle();

      if (lectureErreur) throw lectureErreur;

      if (!(await sessionToujoursActive(id))) return;

      const distantes = ligne?.data?.items || {};
      const fusion = {};

      for (const cle of CLES) {
        const l = locales[cle];
        const d = distantes[cle];

        if (!l && !d) continue;

        if (!l) {
          fusion[cle] = d;
          continue;
        }

        if (!d) {
          fusion[cle] = {
            ...l,
            updatedAt: l.updatedAt || Date.now()
          };
          continue;
        }

        // Sur un nouvel appareil, le cloud prime
        // sur les anciennes données locales.
        if (l.legacy) {
          fusion[cle] = d;
        } else {
          fusion[cle] =
            Number(d.updatedAt) > Number(l.updatedAt) ? d : l;
        }
      }

      if (!(await sessionToujoursActive(id))) return;

      applicationDistante = true;

      try {
        for (const cle of CLES) {
          const element = fusion[cle];

          if (!element) continue;

          meta[cle] = {
            updatedAt: Number(element.updatedAt) || Date.now(),
            deleted: Boolean(element.deleted)
          };

          if (element.deleted) {
            originalRemove.call(localStorage, cle);
          } else if (typeof element.value === "string") {
            originalSet.call(localStorage, cle, element.value);
          }
        }

        sauverMeta(meta, id);
        sauverInstantane(id);
      } finally {
        applicationDistante = false;
      }

      if (!(await sessionToujoursActive(id))) return;

      const { error: ecritureErreur } = await supabase
        .from(TABLE)
        .upsert({
          user_id: id,
          data: {
            version: 1,
            items: fusion
          },
          updated_at: new Date().toISOString()
        });

      if (ecritureErreur) throw ecritureErreur;

      console.log("Noor Al-Quran : synchronisation réussie.");

    } catch (erreur) {
      applicationDistante = false;

      console.warn(
        "Synchronisation reportée :",
        erreur.message
      );
    } finally {
      enCours = false;

      if (modificationEnAttente) {
        modificationEnAttente = false;
        programmerSync();
      }
    }
  }

  Storage.prototype.setItem = function(cle, valeur) {
    const resultat = originalSet.apply(this, arguments);

    if (
      this === localStorage &&
      CLES.includes(String(cle)) &&
      !applicationDistante &&
      utilisateurActif
    ) {
      const meta = lireMeta(utilisateurActif);

      meta[cle] = {
        updatedAt: Date.now(),
        deleted: false
      };

      sauverMeta(meta, utilisateurActif);
      sauverInstantane(utilisateurActif);
      programmerSync();
    }

    return resultat;
  };

  Storage.prototype.removeItem = function(cle) {
    const resultat = originalRemove.apply(this, arguments);

    if (
      this === localStorage &&
      CLES.includes(String(cle)) &&
      !applicationDistante &&
      utilisateurActif
    ) {
      const meta = lireMeta(utilisateurActif);

      meta[cle] = {
        updatedAt: Date.now(),
        deleted: true
      };

      sauverMeta(meta, utilisateurActif);
      sauverInstantane(utilisateurActif);
      programmerSync();
    }

    return resultat;
  };

  window.addEventListener("online", synchroniser);

  supabase.auth.onAuthStateChange((evenement, session) => {
    setTimeout(() => {
      changerCompte(session?.user?.id || null);

      if (session?.user) {
        synchroniser();
      }
    }, 0);
  });

  synchroniser();
})();
