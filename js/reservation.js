// Page Réservations
document.addEventListener("DOMContentLoaded", function () {
  // pré-sélection depuis les boutons "Réserver" (ex : reservation.html?chambre=luxe#reservation-chambres)
  const parametres = new URLSearchParams(window.location.search);
  const preselections = { chambre: "type-chambre", soin: "type-soin", table: "type-table" };

  for (const [parametre, idSelect] of Object.entries(preselections)) {
    const valeur = parametres.get(parametre);
    const select = document.getElementById(idSelect);
    if (select && Array.from(select.options).some((option) => option.value === valeur)) {
      select.value = valeur;
    }
  }

  // on ne peut pas réserver une date passée
  const aujourdhui = new Date().toISOString().split("T")[0];
  document.querySelectorAll('input[type="date"]').forEach((champ) => {
    champ.min = aujourdhui;
  });

  // la date de départ ne peut pas être avant la date d'arrivée
  [["chambre-arrivee", "chambre-depart"], ["soin-arrivee", "soin-depart"]].forEach(([idArrivee, idDepart]) => {
    const arrivee = document.getElementById(idArrivee);
    const depart = document.getElementById(idDepart);
    if (!arrivee || !depart) return;
    arrivee.addEventListener("change", function () {
      depart.min = arrivee.value || aujourdhui;
      if (depart.value && depart.value < arrivee.value) depart.value = "";
    });
  });
});
