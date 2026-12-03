/* ==========================================================================
   prodesign.cat — Delegació Garrotxa
   JavaScript propi, sense llibreries ni crides externes.
   Funcions: menú mòbil, avís de galetes, any del peu i formulari de contacte.
   ========================================================================== */

(function () {
  "use strict";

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
     Menú mòbil
     El CSS només amaga el menú quan l'arrel té la classe «js», de manera que
     sense JavaScript la navegació continua sent accessible.
     --------------------------------------------------------------------- */

  function iniciarMenu() {
    var cap = document.querySelector(".cap");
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
      boto.setAttribute("aria-expanded", estat ? "true" : "false");
      boto.setAttribute("aria-label", estat ? "Tanca el menú" : "Obre el menú");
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
    function revisarAmplada() {
      if (window.innerWidth >= 900 && obert()) {
        posar(false);
      }
    }

    window.addEventListener("resize", revisarAmplada);
  }

  /* ---------------------------------------------------------------------
     Avís de galetes
     - Es recorda la tria a localStorage (no pas cap galeta de tercers).
     - Es pot acceptar o rebutjar.
     - Es pot canviar d'opinió des del botó «Galetes» del peu.
     --------------------------------------------------------------------- */

  var CLAU_GALETES = "prodesign.galetes.v1";

  function iniciarGaletes() {
    var barra = document.getElementById("avis-galetes");
    var estat = document.getElementById("estat-galetes");
    var botoAcceptar = document.querySelector('[data-galetes="acceptar"]');
    var botoRebutjar = document.querySelector('[data-galetes="rebutjar"]');
    var botoConfigurar = document.querySelector('[data-galetes="configurar"]');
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

    if (botoConfigurar) {
      botoConfigurar.addEventListener("click", function () {
        tornarA = botoConfigurar;
        mostrar();
        if (botoAcceptar) {
          botoAcceptar.focus();
        }
      });
    }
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

  document.documentElement.classList.add("js");

  iniciarMenu();
  iniciarGaletes();
  iniciarAny();
  iniciarFormulari();
})();
