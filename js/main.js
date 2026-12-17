
const botoMenu = document.getElementById("boto-menu");
const menu = document.getElementById("menu");

botoMenu.addEventListener("click", function () {
  if (menu.style.display === "block") {
    menu.style.display = "none";
  } else {
    menu.style.display = "block";
  }
});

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

botoCanviar.addEventListener("click", function () {
  localStorage.removeItem(clauGaletes);
  avisGaletes.style.display = "block";
});
