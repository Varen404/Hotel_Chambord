// Pages de gestion (utilisateurs, services, offres d'emploi)
document.addEventListener("DOMContentLoaded", function () {
  // attributs data-* des boutons qui ne correspondent pas à un champ du formulaire
  const ignores = ["form", "libelle", "defiler"];

  // Bouton "Modifier" / "Supprimer" : remplit le formulaire avec les données de la ligne
  document.querySelectorAll(".btn-modifier").forEach((bouton) => {
    bouton.addEventListener("click", function () {
      const form = document.getElementById(bouton.dataset.form);
      if (!form) return;
      form.reset();

      for (const [cle, valeur] of Object.entries(bouton.dataset)) {
        if (ignores.includes(cle) || cle.startsWith("bs")) continue;
        const champ = form.elements[cle];
        if (champ) champ.value = valeur;
      }

      // en modification, le mot de passe n'est pas obligatoire
      form.querySelectorAll("[data-requis-ajout]").forEach((champ) => {
        champ.required = false;
      });

      // texte affiché dans la fenêtre (ex : nom de l'élément à supprimer)
      form.querySelectorAll("[data-afficher]").forEach((element) => {
        element.textContent = bouton.dataset[element.dataset.afficher] || "";
      });

      changerTitre(form, bouton.dataset.libelle);

      // formulaire dans la page (offres d'emploi) : on remonte jusqu'à lui
      if ("defiler" in bouton.dataset) {
        const titre = form.querySelector("h2");
        if (titre) titre.textContent = "Modifier l'offre";
        form.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Bouton "Ajouter" : formulaire vide
  document.querySelectorAll(".btn-ajouter").forEach((bouton) => {
    bouton.addEventListener("click", function () {
      const form = document.getElementById(bouton.dataset.form);
      if (!form) return;
      form.reset();
      form.querySelectorAll('input[type="hidden"]').forEach((champ) => {
        champ.value = "";
      });
      form.querySelectorAll("[data-requis-ajout]").forEach((champ) => {
        champ.required = true;
      });
      // un administrateur ajouté depuis l'onglet "Administrateurs" a le rôle admin par défaut
      if (form.elements.role) {
        form.elements.role.value = bouton.dataset.libelle.includes("administrateur")
          ? "admin"
          : "client";
      }
      changerTitre(form, bouton.dataset.libelle);
    });
  });

  // Bouton "Vider le formulaire" de la page des offres : repasse en mode ajout
  document.querySelectorAll('button[type="reset"]').forEach((bouton) => {
    bouton.addEventListener("click", function () {
      const form = bouton.form;
      form.querySelectorAll('input[type="hidden"]').forEach((champ) => {
        champ.value = "";
      });
      const titre = form.querySelector("h2");
      if (titre) titre.textContent = "Nouvelle offre";
    });
  });

  function changerTitre(form, libelle) {
    const modal = form.closest(".modal");
    if (modal && libelle) modal.querySelector(".modal-title").textContent = libelle;
  }

  // Recherche : filtre les lignes du tableau ciblé
  document.querySelectorAll("[data-recherche]").forEach((champ) => {
    champ.addEventListener("input", function () {
      const texte = champ.value.toLowerCase();
      const table = document.querySelector(champ.dataset.recherche);
      table.querySelectorAll("tbody tr").forEach((ligne) => {
        ligne.classList.toggle("d-none", !ligne.textContent.toLowerCase().includes(texte));
      });
    });
  });

  // Tri : clic sur un en-tête de colonne (croissant puis décroissant)
  document.querySelectorAll("th[data-tri]").forEach((entete) => {
    entete.addEventListener("click", function () {
      const table = entete.closest("table");
      const corps = table.querySelector("tbody");
      const colonne = entete.cellIndex;
      const croissant = entete.dataset.ordre !== "asc";

      const valeur = (ligne) => ligne.cells[colonne].textContent.trim();
      const nombre = (texte) => parseFloat(texte.replace(/[^\d,.-]/g, "").replace(",", "."));

      const lignes = Array.from(corps.rows).sort((a, b) => {
        const va = valeur(a);
        const vb = valeur(b);
        const resultat =
          !isNaN(nombre(va)) && !isNaN(nombre(vb)) && !va.includes("/")
            ? nombre(va) - nombre(vb)
            : va.localeCompare(vb, "fr");
        return croissant ? resultat : -resultat;
      });
      lignes.forEach((ligne) => corps.appendChild(ligne));

      // icône et sens de tri
      table.querySelectorAll("th[data-tri]").forEach((th) => {
        th.dataset.ordre = "";
        th.querySelector("i").className = "fa-solid fa-sort fa-xs";
      });
      entete.dataset.ordre = croissant ? "asc" : "desc";
      entete.querySelector("i").className = croissant
        ? "fa-solid fa-sort-up fa-xs"
        : "fa-solid fa-sort-down fa-xs";
    });
  });
});
