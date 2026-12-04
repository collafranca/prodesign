/* prodesign.cat — versió Seymourpowell */
/* Capçalera adaptativa, passadora, revelats i menú. Sense dependències. */

(function () {
  "use strict";

  var motionOK = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Capçalera: tema segons la secció de sota ---------- */

  var cap = document.getElementById("cap");
  var heroEtiqueta = document.querySelector(".hero-etiqueta");
  var heroImg = document.querySelector(".hero img");
  var heroEspai = document.querySelector(".hero-espai");

  var blocs = [
    { el: heroEspai, fosc: true },
    { el: document.querySelector(".manifest"), fosc: false },
    { el: document.getElementById("serveis"), fosc: true },
    { el: document.getElementById("treballs"), fosc: true },
    { el: document.getElementById("perque"), fosc: false },
    { el: document.getElementById("xifres"), fosc: true },
    { el: document.getElementById("taller"), fosc: false },
    { el: document.getElementById("contacte"), fosc: true }
  ].filter(function (b) { return b.el; });

  function actualitzaCap() {
    var y = cap.offsetHeight * 0.6;
    var actiu = null;
    for (var i = 0; i < blocs.length; i++) {
      var r = blocs[i].el.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { actiu = blocs[i]; break; }
    }
    if (!actiu) actiu = blocs[0];

    cap.classList.toggle("sobre-clar", !actiu.fosc);
    cap.classList.toggle("sobre-fosc", actiu.fosc && window.scrollY > 80);

    /* Etiqueta i atenuació del hero fixe */
    var y2 = window.scrollY;
    if (heroEtiqueta) heroEtiqueta.classList.toggle("amagat", y2 > window.innerHeight * 0.12);
    if (heroImg && motionOK && y2 < window.innerHeight) {
      var p = y2 / window.innerHeight;
      heroImg.style.transform = "translateY(" + (p * 6) + "%) scale(" + (1 + p * 0.06) + ")";
      heroImg.style.opacity = String(1 - p * 0.35);
    }
  }

  window.addEventListener("scroll", actualitzaCap, { passive: true });
  window.addEventListener("resize", function () {
    actualitzaCap();
    /* En passar a amplada d'escriptori, el menú de pantalla completa es tanca */
    if (window.innerWidth > 992 && menuPle.classList.contains("obert")) tancaMenu();
  });
  actualitzaCap();

  /* ---------- Menú de pantalla completa ---------- */

  var botoMenu = document.querySelector(".menu-boto");
  var menuPle = document.getElementById("menu-ple");

  function tancaMenu() {
    menuPle.classList.remove("obert");
    menuPle.hidden = true;
    botoMenu.setAttribute("aria-expanded", "false");
    botoMenu.setAttribute("aria-label", "Obre el menú");
    cap.classList.remove("dins-menu");
    document.documentElement.classList.remove("menu-obert");
    document.body.classList.remove("menu-obert");
  }

  var ultimToc = 0;
  botoMenu.addEventListener("click", function () {
    /* Guarda contra dobles llançaments del mateix gest (tap + click sintètic) */
    if (Date.now() - ultimToc < 350) return;
    ultimToc = Date.now();

    /* Amplada de la barra de scroll abans de bloquejar el fons: en obrir el
       menú la barra desapareix i, sense compensar-la, el contingut saltaria. */
    var barraScroll = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    document.documentElement.style.setProperty("--barra-scroll", barraScroll + "px");

    var obert = menuPle.classList.toggle("obert");
    menuPle.hidden = !obert;
    botoMenu.setAttribute("aria-expanded", String(obert));
    botoMenu.setAttribute("aria-label", obert ? "Tanca el menú" : "Obre el menú");
    cap.classList.toggle("dins-menu", obert);
    document.documentElement.classList.toggle("menu-obert", obert);
    document.body.classList.toggle("menu-obert", obert);
  });

  menuPle.addEventListener("click", function (e) {
    if (e.target.closest("a")) tancaMenu();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menuPle.classList.contains("obert")) {
      tancaMenu();
      botoMenu.focus();
    }
  });

  /* ---------- Passadora ---------- */

  var film = document.querySelector(".passadora-film");
  var compteActual = document.getElementById("passadora-actual");
  var botons = document.querySelectorAll("[data-passadora]");

  if (film && botons.length) {
    var diapos = film.children.length;
    var index = 0;
    var arrossegaX = null;

    function mostra(i) {
      index = (i + diapos) % diapos;
      film.style.transform = "translateX(-" + index * 100 + "%)";
      if (compteActual) compteActual.textContent = String(index + 1);
      botons.forEach(function (b) { b.disabled = false; });
    }

    botons.forEach(function (boto) {
      boto.addEventListener("click", function () {
        mostra(boto.getAttribute("data-passadora") === "anterior" ? index - 1 : index + 1);
      });
    });

    film.parentElement.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { mostra(index - 1); }
      if (e.key === "ArrowRight") { mostra(index + 1); }
    });

    film.addEventListener("pointerdown", function (e) {
      arrossegaX = e.clientX;
    });
    film.addEventListener("pointerup", function (e) {
      if (arrossegaX === null) return;
      var delta = e.clientX - arrossegaX;
      if (Math.abs(delta) > 45) mostra(delta < 0 ? index + 1 : index - 1);
      arrossegaX = null;
    });
    film.addEventListener("pointercancel", function () { arrossegaX = null; });

    mostra(0);
  }

  /* ---------- Revelat en fer scroll ---------- */

  var revela = document.querySelectorAll(".revela");
  var io = null;

  /* Xarxa de seguretat: si un salt de scroll instantani es salta un
     element, es revela igualment quan ja ha passat per pantalla. */
  function revelaPassats() {
    var limit = window.innerHeight;
    revela.forEach(function (el) {
      if (el.classList.contains("es-visible")) return;
      if (el.getBoundingClientRect().bottom < limit) {
        el.classList.add("es-visible");
        if (io) io.unobserve(el);
      }
    });
  }

  if ("IntersectionObserver" in window && revela.length) {
    io = new IntersectionObserver(function (entrades) {
      entrades.forEach(function (d) {
        if (d.isIntersecting) {
          d.target.classList.add("es-visible");
          io.unobserve(d.target);
        }
      });
    }, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });
    revela.forEach(function (el) { io.observe(el); });
  } else {
    revela.forEach(function (el) { el.classList.add("es-visible"); });
  }

  window.addEventListener("scroll", revelaPassats, { passive: true });
  revelaPassats();

  /* ---------- Any del peu ---------- */

  var any = document.getElementById("any");
  if (any) any.textContent = String(new Date().getFullYear());
})();
