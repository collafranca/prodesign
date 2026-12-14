// ProDesign: menú mòbil i avís de galetes.
// Només dos comportaments, explicables amb el que ja s'ha fet a classe:
// agafar elements amb getElementById i escoltar clics amb addEventListener.

// --- Menú mòbil ---
// Als mòbils el menú comença amagat (CSS). En clicar el botó,
// canviem el seu display a "block" o a "none".
const botoMenu = document.getElementById("boto-menu");
const menu = document.getElementById("menu");

botoMenu.addEventListener("click", function () {
  if (menu.style.display === "block") {
    menu.style.display = "none";
  } else {
    menu.style.display = "block";
  }
});

// --- Galetes ---
// La tria es desa a localStorage amb una sola clau.
// Si la clau no existeix, mostrem la barra; si existeix, la deixem amagada.
const avisGaletes = document.getElementById("avis-galetes");
const botoAcceptar = document.getElementById("galetes-acceptar");
const botoRebutjar = document.getElementById("galetes-rebutjar");
const botoCanviar = document.getElementById("canviar-galetes");
const clauGaletes = "prodesign.galetes.v1";

function desaTria(valor) {
  localStorage.setItem(clauGaletes, valor);
  avisGaletes.style.display = "none";
}

if (localStorage.getItem(clauGaletes) === null) {
  avisGaletes.style.display = "block";
}

botoAcceptar.addEventListener("click", function () {
  desaTria("acceptades");
});

botoRebutjar.addEventListener("click", function () {
  desaTria("rebutjades");
});

// Des del peu es pot tornar a triar: esborrem la clau i tornem a mostrar la barra.
botoCanviar.addEventListener("click", function () {
  localStorage.removeItem(clauGaletes);
  avisGaletes.style.display = "block";
});
