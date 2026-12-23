(() => {
  const formulaire = document.getElementById("register");
  const boutonConnexion = document.getElementById("toggleAuth");
  const nom = document.getElementById("nom");
  const email = document.getElementById("email");
  const motDePasse = document.getElementById("password");
  const confirmation = document.getElementById("confirm");

  if (!formulaire || !window.noorSupabase) {
    console.error("Formulaire ou client Supabase introuvable.");
    return;
  }

  const etat = document.createElement("p");
  etat.id = "etatCompte";
  etat.className = "subtitle";
  etat.setAttribute("role", "status");
  formulaire.after(etat);

  let mode = "inscription";
  const titreFormulaire = formulaire.previousElementSibling;

  if (titreFormulaire) {
    titreFormulaire.textContent = "Créer un compte";
  }

  boutonConnexion.removeAttribute("onclick");
  boutonConnexion.type = "button";
  boutonConnexion.textContent = "Se connecter";

  boutonConnexion.addEventListener("click", () => {
    mode = mode === "inscription" ? "connexion" : "inscription";
    nom.hidden = mode === "connexion";
    confirmation.hidden = mode === "connexion";
    nom.required = mode === "inscription";
    confirmation.required = mode === "inscription";
    formulaire.querySelector('button[type="submit"]').textContent =
      mode === "inscription" ? "S'inscrire" : "Se connecter";
    boutonConnexion.textContent =
      mode === "inscription" ? "Se connecter" : "Créer un compte";
    if (titreFormulaire) {
      titreFormulaire.textContent =
        mode === "inscription" ? "Créer un compte" : "Se connecter";
    }
    etat.textContent = "";
  });

  formulaire.addEventListener("submit", async (e) => {
    e.preventDefault();
    etat.textContent = "Traitement en cours...";

    const adresse = email.value.trim();
    const mot = motDePasse.value;

    try {
      let resultat;

      if (mode === "inscription") {
        if (mot !== confirmation.value) {
          etat.textContent = "Les mots de passe ne correspondent pas.";
          return;
        }

        resultat = await window.noorSupabase.auth.signUp({
          email: adresse,
          password: mot,
          options: {
            data: { full_name: nom.value.trim() },
            emailRedirectTo:
              "https://nooralquran281-cell.github.io/noor-al-quran/inscription.html"
          }
        });

        if (resultat.error) throw resultat.error;

        etat.textContent =
          "Compte créé ! Vérifie ta boîte e-mail pour confirmer ton adresse.";
      } else {
        resultat = await window.noorSupabase.auth.signInWithPassword({
          email: adresse,
          password: mot
        });

        if (resultat.error) throw resultat.error;

        etat.textContent = "Connexion réussie !";
        setTimeout(() => {
          location.href = "index.html";
        }, 1000);
      }
    } catch (erreur) {
      console.error("Erreur d'authentification :", erreur.message);
      etat.textContent = "Erreur : " + erreur.message;
    }
  });
})();
