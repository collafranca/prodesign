# prodesign.cat — web corporativa de la delegació de la Garrotxa

Web estàtica de la delegació d'Olot de **prodesign.cat**, l'empresa fictícia del
Projecte Intermòdul 2026 (CFGM SMX). És la resposta a la necessitat **N25** de
l'enunciat (web corporativa elegant, lleugera i responsiva) i a la **N26**
(avís de galetes amb JavaScript).

**No té CMS, ni frameworks, ni llibreries, ni cap servei extern.** Tot és HTML,
CSS i JavaScript escrits a mà. Es pot obrir sense connexió i funciona igual en un
servidor que en un fitxer local.

---

## Què hi ha

```
web/
├── index.html          Inici: portada, serveis destacats, per què nosaltres, on som
├── serveis.html        Els cinc serveis, procés de treball i capacitats del taller
├── qui-som.html        Història, els quatre departaments, les tres seus i l'equip
├── contacte.html       Adreça, telèfon, correu, formulari mailto i avís legal
├── 404.html            Pàgina d'error (GitHub Pages la serveix automàticament)
├── legal/
│   ├── avis-legal.html Avís legal (art. 10 LSSI-CE)
│   ├── privacitat.html Política de privacitat (RGPD i LOPDGDD)
│   └── cookies.html    Política de galetes (art. 22.2 LSSI-CE)
├── css/estil.css       Full d'estils únic, amb variables CSS
├── js/main.js          Capçalera, menú, passadora, galetes, any i formulari
├── assets/
│   ├── icona-*.svg     Icones dels serveis
│   └── og.jpg          Targeta per a xarxes socials (Open Graph)
├── img/                Fotografies del taller i dels serveis
├── .nojekyll           Fitxer buit: evita que GitHub Pages processi el lloc amb Jekyll
├── deploy.sh           Script opcional de publicació (no s'executa sol)
└── README.md           Aquest fitxer
```

Les fotografies són a `img/` (hero, serveis i equip). La resta de dibuix és SVG
generat a mà o incrustat a l'HTML; no hi ha cap font ni cap llibreria remota.

---

## Provar-ho en local

Des de la carpeta `web/`:

```bash
python3 -m http.server 8000
```

I obre `localhost:8000`. Cal servir-lo amb HTTP (no obrir l'arxiu amb
`file://`) perquè el navegador desi correctament la tria de galetes.

Si no tens Python, qualsevol servidor estàtic serveix: `npx serve`, `php -S
localhost:8000`, etc. (només per provar-ho; la web no en depèn).

---

## Publicar-ho a GitHub Pages

El lloc funciona en un subdirectori (`usuari.github.io/repo/`) perquè **totes les
rutes són relatives**. No hi ha cap `base href` ni cap ruta que comenci per `/`.

### 1. Crear el repositori i pujar el contingut

El que s'ha de pujar és **el contingut de `web/`** (no la carpeta `web`):

```bash
cd web
git init
git add .
git commit -m "Web corporativa de la delegació de la Garrotxa"
git branch -M main
git remote add origin git@github.com:USUARI/REPO.git
git push -u origin main
```

> Si prefereixes que la web convisqui amb la resta del projecte, crea el
> repositori amb la carpeta `web/` dins i, al pas 2, tria `/docs` o arrel segons
> com ho hagis organitzat. El més simple és que `web/` **sigui** l'arrel del
> repositori.

### 2. Activar Pages

Al repositori: **Settings → Pages → Build and deployment**

- **Source:** `Deploy from a branch`
- **Branch:** `main` · carpeta `/ (root)`
- **Save**

Al cap d'un o dos minuts la web és a:

```
USUARI.github.io/REPO/
```

El fitxer `.nojekyll` ja hi és: sense ell, GitHub Pages passaria el lloc per
Jekyll i podria ignorar carpetes que comencen per guió baix.

### 3. Comprovar-ho

- Obre la URL anterior i navega per les vuit pàgines, incloent-hi les tres de `legal/`.
- Prova el menú en una finestra estreta (menys de 900 px).
- Accepta o rebutja les galetes i refresca: l'avís no ha de tornar a sortir.
- Prova una adreça inexistent (`/REPO/inventat`) i comprova que surt la pàgina 404.

---

## Domini propi (opcional)

Si més endavant compreu un domini (per exemple `prodesign.cat`):

1. Crea un fitxer **`CNAME`** a l'arrel del repositori amb una sola línia:

   ```
   prodesign.cat
   ```

2. Al panell del registrador, crea els registres DNS que indica GitHub:
   - `A` per al domini sense `www` → `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`
   - `CNAME` per a `www` → `USUARI.github.io`

3. A **Settings → Pages → Custom domain**, escriu el domini i activa
   **Enforce HTTPS**.

> **No hi ha cap fitxer `CNAME` al repositori** perquè encara no tenim domini.
> Si el creeu, canvieu també les rutes absolutes que calguin (per exemple
> `og:image`, que ara és relativa).

---

## Abans d'entregar: dades que cal revisar

Les dades de l'empresa són **fictícies** i estan marcades aquí perquè les pugueu
canviar sense buscar-les per tot el codi:

| Dada | Valor actual | On és |
|---|---|---|
| Adreça de la delegació | Polígon Les Tries, nau 8 · 17800 Olot | `index.html`, `contacte.html`, `qui-som.html` i els peus de pàgina |
| Telèfon | 972 26 41 80 | Peus, `contacte.html` i enllaços `tel:` |
| Correu | `garrotxa@prodesign.cat` | Peus, formulari i `js/main.js` (atribut `data-correu`) |
| NIF | B-17000000 | Peus de pàgina |
| Seu central | Carrer de la Ciència, 12–14 · 08224 Terrassa | `qui-som.html` |
| Delegació Brasil | «Brasil» (sense ciutat) | `qui-som.html` |
| Persones | 28 a les tres seus · 14 a Olot | `qui-som.html` |

L'enunciat no diu en quina ciutat del Brasil és la delegació; per això no n'hem
inventat cap. Si a la memòria en poseu una, canvieu-la a `qui-som.html`.

---

## Com funciona l'avís de galetes

- És una barra fixa a la part inferior, amb dos botons: **Acceptar** i **Rebutjar**.
- Desa la tria a `localStorage` amb la clau `prodesign.galetes.v1`
  (`acceptades` o `rebutjades`). **No fa servir cap galeta de tercers.**
- Si ja hi ha una tria desada, la barra no es mostra.
- Sense JavaScript la barra tampoc no es mostra: el marcatge porta `hidden` i
  només `main.js` la fa visible quan cal demanar la tria.
- El botó **«Canviar la meva tria de galetes»** del peu torna a obrir l'avís.
- Si el navegador bloqueja `localStorage` (mode privat), la web no es trenca: la
  barra funciona igual i simplement no recorda la tria.

Per provar-ho: obre la web en una finestra privada, tria una opció, refresca i
comprova que no torna a sortir. Per veure-la de nou, esborra les dades del lloc.

---

## Com funciona el formulari

No hi ha backend. En enviar:

1. El JavaScript valida nom, correu, assumpte i missatge (longituds i format).
2. Si hi ha errors, els marca camp per camp i porta el focus al primer.
3. Si tot és correcte, obre un `mailto:` cap a `garrotxa@prodesign.cat` amb
   l'assumpte i el cos ja escrits.

Això vol dir que **el missatge no s'envia des de la web**: s'obre el programa de
correu de qui la visita i és ell qui l'ha d'enviar. A la mateixa pàgina s'explica,
i també es dona l'adreça per si el client de correu no s'obre.

---

## Accessibilitat i SEO

- `lang="ca"`, un sol `h1` per pàgina i jerarquia `h1` → `h2` → `h3`.
- Enllaç «Salta al contingut», focus visible i navegació completa amb teclat.
- Contrast AA: text principal `#191b1d` sobre `#ffffff` (17,3:1) i enllaços
  `#a84f2b` sobre `#ffffff` (5,5:1).
- `title` i `meta description` diferents a cada pàgina, Open Graph i favicon SVG
  incrustat com a `data:` URI (cap petició extra).
- `prefers-reduced-motion` respectat.

L'`og:image` apunta a `assets/og.svg`, que és relatiu. Quan tingueu el domini,
converteix-lo a PNG (1200 × 630) i poseu la URL absoluta perquè les xarxes
socials el puguin mostrar.

---

## `deploy.sh`

És opcional i **no s'executa sol**. Només fa `git add`, `commit` i `push` del
contingut de `web/` cap al remote que ja tinguis configurat. Requereix escriure
`--si` per confirmar-ho. Si no el vols, es pot esborrar sense afectar la web.

---

## Comprovacions fetes

```bash
# 1. Cap URL externa (només ha de sortir el xmlns dels SVG i cap http(s) de debò)
grep -RniE "https?://" web/ --include="*.html" --include="*.css" --include="*.js"

# 2. JavaScript sense errors de sintaxi
node --check web/js/main.js
```
