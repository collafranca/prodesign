/* ==========================================================================
   prodesign.cat — Delegació Garrotxa
   JavaScript propi, sense llibreries ni crides externes.

   Funcions: capçalera adaptativa, menú mòbil, passadora de treballs,
   revelats en fer scroll, avís de galetes, any del peu i formulari de
   contacte. Un sol fitxer per a totes les pàgines: cada funció comprova
   que els elements existeixin abans d'actuar.
   ========================================================================== */

(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var motionOK = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     Utilitats
     --------------------------------------------------------------------- */

  function cada(llista, accio) {
    var i;
    for (i = 0; i < llista.length; i += 1) {
      accio(llista[i], i);
    }
  }

  /* Magatzem local amb protecció: en mode privat o amb el magatzem bloquejat
     pot llançar excepció i no ha de trencar la resta de la pàgina. */
  function llegirPreferencia(clau) {
    try {
      return window.localStorage.getItem(clau);
    } catch (error) {
      return null;
    }
  }

  function desarPreferencia(clau, valor) {
    try {
      window.localStorage.setItem(clau, valor);
      return true;
    } catch (error) {
      return false;
    }
  }

  /* ---------------------------------------------------------------------
     Capçalera adaptativa
     La capçalera és fixa. El tema canvia segons el bloc que hi ha a sota:
     clar sobre les seccions blanques i fosc sobre el hero, les bandes
     negres i el peu. A la portada, a dalt de tot, queda transparent.
     --------------------------------------------------------------------- */

  var cap = document.querySelector(".cap");
  var heroEtiqueta = document.querySelector(".hero-etiqueta");
  var heroImg = document.querySelector(".hero img");
  var heroEspai = document.querySelector(".hero-espai");
  var esPortada = Boolean(document.querySelector(".hero"));

  var blocsFoscos = document.querySelectorAll(
    ".seccio--negre, .banda, .peu, .hero-espai"
  );

  var pendent = false;

  function actualitzaCapcalera() {
    pendent = false;

    if (!cap) {
      return;
    }

    var y = cap.offsetHeight * 0.6;
    var fosc = false;
    var i;
    var r;

    for (i = 0; i < blocsFoscos.length; i += 1) {
      r = blocsFoscos[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        fosc = true;
        break;
      }
    }

    /* A la portada, el primer tros de hero queda amb la capçalera
       transparent; a la resta de pàgines, la capçalera ja és clara. */
    if (esPortada && window.scrollY < 40) {
      cap.classList.remove("sobre-clar", "sobre-fosc");
    } else if (fosc) {
      cap.classList.add("sobre-fosc");
      cap.classList.remove("sobre-clar");
    } else {
      cap.classList.add("sobre-clar");
      cap.classList.remove("sobre-fosc");
    }

    /* Etiqueta i atenuació del hero fix */
    if (heroEtiqueta) {
      heroEtiqueta.classList.toggle("amagat", window.scrollY > window.innerHeight * 0.12);
    }

    if (heroImg && motionOK && window.scrollY < window.innerHeight) {
      var p = window.scrollY / window.innerHeight;
      heroImg.style.transform = "translateY(" + p * 6 + "%) scale(" + (1 + p * 0.06) + ")";
      heroImg.style.opacity = String(1 - p * 0.35);
    }
  }

  function programaCapcalera() {
    if (pendent) {
      return;
    }
    pendent = true;
    window.requestAnimationFrame(actualitzaCapcalera);
  }

  if (cap) {
    window.addEventListener("scroll", programaCapcalera, { passive: true });
    window.addEventListener("resize", programaCapcalera);
    actualitzaCapcalera();
  }

  /* ---------------------------------------------------------------------
     Menú mòbil
     El CSS només amaga el menú quan l'arrel té la classe «js», de manera que
     sense JavaScript la navegació continua sent accessible.
     --------------------------------------------------------------------- */

  function iniciarMenu() {
    var boto = document.querySelector(".menu-boto");
    var menu = document.getElementById("menu");

    if (!cap || !boto || !menu) {
      return;
    }

    function obert() {
      return cap.classList.contains("menu-obert");
    }

    function posar(estat) {
      cap.classList.toggle("menu-obert", estat);
      cap.classList.toggle("dins-menu", estat);
      document.documentElement.classList.toggle("menu-obert", estat);
      document.body.classList.toggle("menu-obert", estat);
      boto.setAttribute("aria-expanded", estat ? "true" : "false");
      boto.setAttribute("aria-label", estat ? "Tanca el menú" : "Obre el menú");

      var text = boto.querySelector(".menu-boto-text");
      if (!text) {
        text = boto.lastElementChild;
      }
      if (text && !text.classList.contains("menu-boto-icones")) {
        text.textContent = estat ? "Tanca" : "Menú";
      }
    }

    boto.addEventListener("click", function () {
      posar(!obert());
    });

    /* Tancar en triar una opció */
    cada(menu.querySelectorAll("a"), function (enllac) {
      enllac.addEventListener("click", function () {
        if (obert()) {
          posar(false);
        }
      });
    });

    /* Tancar amb Escape i tornar el focus al botó */
    document.addEventListener("keydown", function (event) {
      if ((event.key === "Escape" || event.key === "Esc") && obert()) {
        posar(false);
        boto.focus();
      }
    });

    /* Tancar en clicar fora de la capçalera */
    document.addEventListener("click", function (event) {
      if (!obert()) {
        return;
      }
      if (!cap.contains(event.target)) {
        posar(false);
      }
    });

    /* Si la pantalla passa a escriptori, el menú desplegable ja no té sentit */
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 900 && obert()) {
        posar(false);
      }
    });
  }

  /* ---------------------------------------------------------------------
     Passadora de treballs
     --------------------------------------------------------------------- */

  function iniciarPassadora() {
    var film = document.querySelector(".passadora-film");
    var compteActual = document.getElementById("passadora-actual");
    var botons = document.querySelectorAll("[data-passadora]");

    if (!film || !botons.length) {
      return;
    }

    var diapos = film.children.length;
    var index = 0;
    var arrossegaX = null;

    function mostra(i) {
      index = (i + diapos) % diapos;
      film.style.transform = "translateX(-" + index * 100 + "%)";
      if (compteActual) {
        compteActual.textContent = String(index + 1);
      }
      cada(botons, function (boto) {
        boto.disabled = false;
      });
    }

    cada(botons, function (boto) {
      boto.addEventListener("click", function () {
        mostra(boto.getAttribute("data-passadora") === "anterior" ? index - 1 : index + 1);
      });
    });

    film.parentElement.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        mostra(index - 1);
      }
      if (event.key === "ArrowRight") {
        mostra(index + 1);
      }
    });

    film.addEventListener("pointerdown", function (event) {
      arrossegaX = event.clientX;
    });

    film.addEventListener("pointerup", function (event) {
      if (arrossegaX === null) {
        return;
      }
      var delta = event.clientX - arrossegaX;
      if (Math.abs(delta) > 45) {
        mostra(delta < 0 ? index + 1 : index - 1);
      }
      arrossegaX = null;
    });

    film.addEventListener("pointercancel", function () {
      arrossegaX = null;
    });

    mostra(0);
  }

  /* ---------------------------------------------------------------------
     Revelat en fer scroll
     --------------------------------------------------------------------- */

  function iniciarRevelats() {
    var revela = document.querySelectorAll(".revela");
    var io = null;

    if (!revela.length) {
      return;
    }

    /* Xarxa de seguretat: si un salt de scroll instantani es salta un
       element, es revela igualment quan ja ha passat per pantalla. */
    function revelaPassats() {
      var limit = window.innerHeight;
      cada(revela, function (el) {
        if (el.classList.contains("es-visible")) {
          return;
        }
        if (el.getBoundingClientRect().bottom < limit) {
          el.classList.add("es-visible");
          if (io) {
            io.unobserve(el);
          }
        }
      });
    }

    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(function (entrades) {
        cada(entrades, function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("es-visible");
            io.unobserve(entrada.target);
          }
        });
      }, { threshold: 0.25, rootMargin: "0px 0px -8% 0px" });

      cada(revela, function (el) {
        io.observe(el);
      });
    } else {
      cada(revela, function (el) {
        el.classList.add("es-visible");
      });
    }

    window.addEventListener("scroll", revelaPassats, { passive: true });
    revelaPassats();
  }

  /* ---------------------------------------------------------------------
     Avís de galetes
     - Es recorda la tria a localStorage (no pas cap galeta de tercers).
     - Es pot acceptar o rebutjar.
     - Es pot canviar d'opinió des del botó «Canviar la meva tria de galetes».
     --------------------------------------------------------------------- */

  var CLAU_GALETES = "prodesign.galetes.v1";

  function iniciarGaletes() {
    var barra = document.getElementById("avis-galetes");
    var estat = document.getElementById("estat-galetes");
    var botoAcceptar = document.querySelector('[data-galetes="acceptar"]');
    var botoRebutjar = document.querySelector('[data-galetes="rebutjar"]');
    var botonsConfigurar = document.querySelectorAll('[data-galetes="configurar"]');
    var tornarA = null;

    if (!barra) {
      return;
    }

    function triaDesada() {
      var valor = llegirPreferencia(CLAU_GALETES);
      if (valor === "acceptades" || valor === "rebutjades") {
        return valor;
      }
      return null;
    }

    function mostrar() {
      barra.hidden = false;
      document.body.classList.add("amb-galetes");
    }

    function amagar() {
      barra.hidden = true;
      document.body.classList.remove("amb-galetes");
    }

    function anunciar(text) {
      if (estat) {
        estat.textContent = text;
      }
    }

    function triar(valor) {
      var desat = desarPreferencia(CLAU_GALETES, valor);

      amagar();

      if (valor === "acceptades") {
        anunciar(
          desat
            ? "Has acceptat l'avís de galetes. No es tornarà a mostrar."
            : "Has acceptat l'avís de galetes."
        );
      } else {
        anunciar(
          desat
            ? "Has rebutjat les galetes. Només es desa la teva tria en aquest navegador."
            : "Has rebutjat les galetes."
        );
      }

      /* Si l'usuari ha obert l'avís des del peu, el focus hi torna */
      if (tornarA) {
        tornarA.focus();
        tornarA = null;
      }
    }

    if (triaDesada()) {
      amagar();
    } else {
      mostrar();
    }

    if (botoAcceptar) {
      botoAcceptar.addEventListener("click", function () {
        triar("acceptades");
      });
    }

    if (botoRebutjar) {
      botoRebutjar.addEventListener("click", function () {
        triar("rebutjades");
      });
    }

    cada(botonsConfigurar, function (boto) {
      boto.addEventListener("click", function () {
        tornarA = boto;
        mostrar();
        if (botoAcceptar) {
          botoAcceptar.focus();
        }
      });
    });
  }

  /* ---------------------------------------------------------------------
     Any del peu
     --------------------------------------------------------------------- */

  function iniciarAny() {
    var lloc = document.getElementById("any");
    if (lloc) {
      lloc.textContent = String(new Date().getFullYear());
    }
  }

  /* ---------------------------------------------------------------------
     Formulari de contacte
     No hi ha servidor: es valida al navegador i s'obre el client de correu
     amb el missatge ja escrit (mailto:).
     --------------------------------------------------------------------- */

  var RE_CORREU = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

  function iniciarFormulari() {
    var formulari = document.getElementById("formulari-contacte");

    if (!formulari) {
      return;
    }

    var avis = document.getElementById("avis-formulari");
    var destinatari = formulari.getAttribute("data-correu") || "garrotxa@prodesign.cat";
    var camps = [
      {
        id: "nom",
        missatge: "Escriu el teu nom (almenys 2 caràcters).",
        validar: function (valor) {
          return valor.length >= 2;
        }
      },
      {
        id: "correu",
        missatge: "Escriu un correu vàlid, per exemple nom@domini.cat.",
        validar: function (valor) {
          return RE_CORREU.test(valor);
        }
      },
      {
        id: "assumpte",
        missatge: "Resumeix el tema en una línia (almenys 3 caràcters).",
        validar: function (valor) {
          return valor.length >= 3;
        }
      },
      {
        id: "missatge",
        missatge: "Explica què necessites (entre 10 i 2000 caràcters).",
        validar: function (valor) {
          return valor.length >= 10 && valor.length <= 2000;
        }
      }
    ];

    function campDe(id) {
      var entrada = document.getElementById(id);
      if (!entrada) {
        return null;
      }
      return {
        entrada: entrada,
        caixa: entrada.closest(".camp"),
        error: document.getElementById(id + "-error")
      };
    }

    function netejar(camp) {
      if (!camp) {
        return;
      }
      if (camp.caixa) {
        camp.caixa.removeAttribute("data-error");
      }
      camp.entrada.removeAttribute("aria-invalid");
      if (camp.error) {
        camp.error.textContent = "";
      }
    }

    function marcar(camp, text) {
      if (!camp) {
        return;
      }
      if (camp.caixa) {
        camp.caixa.setAttribute("data-error", "si");
      }
      camp.entrada.setAttribute("aria-invalid", "true");
      if (camp.error) {
        camp.error.textContent = text;
      }
    }

    function mostrarAvis(text, esBo) {
      if (!avis) {
        return;
      }
      avis.textContent = text;
      avis.hidden = false;
      avis.classList.toggle("avis-formulari--bo", Boolean(esBo));
    }

    /* En escriure, es retira l'error del camp afectat */
    cada(camps, function (definicio) {
      var camp = campDe(definicio.id);
      if (camp) {
        camp.entrada.addEventListener("input", function () {
          netejar(camp);
        });
      }
    });

    formulari.addEventListener("submit", function (event) {
      var primerDolent = null;
      var valors = {};
      var i;
      var definicio;
      var camp;
      var valor;

      event.preventDefault();

      for (i = 0; i < camps.length; i += 1) {
        definicio = camps[i];
        camp = campDe(definicio.id);
        if (!camp) {
          continue;
        }

        valor = camp.entrada.value.replace(/^\s+|\s+$/g, "");
        valors[definicio.id] = valor;

        if (definicio.validar(valor)) {
          netejar(camp);
        } else {
          marcar(camp, definicio.missatge);
          if (!primerDolent) {
            primerDolent = camp;
          }
        }
      }

      if (primerDolent) {
        mostrarAvis(
          "Falta o no és correcte algun camp. Revisa els avisos marcats i torna-ho a provar.",
          false
        );
        primerDolent.entrada.focus();
        return;
      }

      var assumpte = "Consulta web: " + valors.assumpte;
      var cos =
        "Nom: " +
        valors.nom +
        "\nCorreu: " +
        valors.correu +
        "\n\n" +
        valors.missatge +
        "\n\n--\nEnviat des del formulari de prodesign.cat (delegació Garrotxa).";

      var enllac =
        "mailto:" +
        destinatari +
        "?subject=" +
        encodeURIComponent(assumpte) +
        "&body=" +
        encodeURIComponent(cos);

      mostrarAvis(
        "S'està obrint el teu programa de correu amb el missatge escrit. Si no s'obre, escriu directament a " +
          destinatari +
          ".",
        true
      );

      window.location.href = enllac;
    });
  }

  /* ---------------------------------------------------------------------
     Arrencada
     --------------------------------------------------------------------- */

  iniciarMenu();
  iniciarPassadora();
  iniciarRevelats();
  iniciarGaletes();
  iniciarAny();
  iniciarFormulari();
})();
