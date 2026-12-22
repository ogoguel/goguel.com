// Shared helpers for both pages. Data comes from data/data.js (window.GED), built by build.py.
const P = GED.people, F = GED.fams;

// The direct line, oldest first. The name passes from Huguenin to his daughter Sébillotte,
// whose husband Girard Perrenon took the name "dit Goguel". Edit this list to change the line.
const LINE = ["I220", "I224", "I951", "I45", "I43", "I42", "I41", "I37", "I33", "I23",
              "I19", "I15", "I13", "I3", "I2", "I1", ["I1055", "I133"]];

// A second Goguel line: Louise Emma Goguel married Jules (generation 13) and is Paul's mother.
// Oldest first; it joins the main line at BRANCH_JOIN. Shown on branches.html only.
const BRANCH = ["I39", "I35", "I27", "I21", "I17", "I14"];
const BRANCH_JOIN = "I3";
// Isaac (generation 7) is Jean-Christophe's father, per the family. The GED does not record this link yet.
const BRANCH_SPLIT = "I41";

const PRELUDE = "I95";

// Allondans, the family's village. The GED holds three line members twice; the copies carry the
// Allondans places (and I369 is recorded as Isaac's son). Each copy is read as the member it duplicates.
const VILLAGE = /allondans/i;
const DUP = { I369: "I39", I357: "I35", I944: "I21" };
const atVillage = ev => !!(ev && ev[1] && VILLAGE.test(ev[1]));
const copiesOf = id => [id, ...Object.keys(DUP).filter(k => DUP[k] === id)];
function inVillage(id) {
  const ids = copiesOf(id);
  return { b: ids.some(i => atVillage(P[i].b) || atVillage(P[i].c)), d: ids.some(i => atVillage(P[i].d) || atVillage(P[i].u)) };
}
// First event with a place among the keys, over the person and their copies
function evOf(id, keys) {
  for (const i of copiesOf(id)) for (const k of keys) if (P[i][k] && P[i][k][1]) return P[i][k];
  for (const i of copiesOf(id)) for (const k of keys) if (P[i][k]) return P[i][k];
  return null;
}
// Middle of the years in a date ("BET 1490 AND 1492" -> 1491), over the person and their copies
function evYear(id, keys) {
  for (const i of copiesOf(id)) for (const k of keys) {
    const nums = ((P[i][k] && P[i][k][0]) || "").match(/\d{4}/g);
    if (nums) return nums.reduce((a, b) => a + +b, 0) / nums.length;
  }
  return null;
} // Guiot Goguel, first written mention (1413), shown before the line

// ---------- Language (French / English) ----------
const LANG = localStorage.getItem("lang") || (navigator.language.startsWith("fr") ? "fr" : "en");
document.documentElement.lang = LANG;

const TEXT = {
  fr: {
    navHome: "Accueil", navLine: "La lignée", navStory: "L'histoire", navPeople: "L'arbre", navTree: "Rechercher une personne", footer: "Généalogie de la famille Goguel", updated: "Mise à jour le", legacy: "Ancien site", contact: "Contact",
    kicker: "Allondans · Pays de Montbéliard", title: "17 générations<br>de Goguel", titleLine: "17 générations de Goguel",
    introHome: "Six siècles d'une même famille, de 1413 à aujourd'hui.",
    hintHome: "Cliquez sur un nom pour lire sa fiche. Les onglets sous le dessin en changent la forme.",
    homeSearch: "Chercher un parent, un lieu, une année…", homeSearchLabel: "Chercher une personne dans l'arbre", allResults: n => `Voir les ${n} résultats`, layoutsLabel: "Forme du dessin",
    storiesTitle: "Quatre histoires de la famille",
    story1: "Première trace écrite", story1Text: "Guiot Goguel est payé pour une journée de travail au château de Quingey. C'est la plus ancienne trace écrite connue du nom.", story1Link: "Lire le document",
    story2: "L'arbalétrier de Montbéliard", story2Text: "Huguenin Goguel se présente à une revue d'armes avec un équipement complet d'arbalétrier. La lignée commence avec lui.", story2Link: "Suivre la lignée",
    story3: "Deux branches réunies", story3Text: "Jules Goguel épouse Louise Emma Goguel, issue d'une branche séparée deux siècles plus tôt.", story3Link: "Voir les deux branches",
    story4: "Le village des Goguel", story4Text: "Les sept premières générations y sont nées ou mortes. Au fil des siècles, 71 personnes de l'arbre y ont laissé une trace.", story4Link: "Découvrir le village",
    next: "À suivre", centuriesNav: "Aller à un siècle",
    welcomeTitle: "Qui cherchez-vous ?", welcomeText: "Tapez un nom, un lieu ou une année dans la recherche, ou commencez par l'une de ces personnes.", noResult: "Aucune personne trouvée. Essayez un seul mot, un nom de famille ou une année.",
    lineLink: "Lien avec la lignée", inLine: n => `Génération ${n} de la lignée principale`, noLink: "Aucun lien connu avec la lignée principale.",
    rel: { parent: { M: "fils de", F: "fille de", U: "enfant de" }, child: { M: "père de", F: "mère de", U: "parent de" }, spouse: { M: "époux de", F: "épouse de", U: "conjoint de" } },
    contribute: "Une correction, un souvenir, un document à partager ?", contributeLink: "Écrire à propos de cette personne", mailSubject: n => `Les Goguel : ${n}`, mailBody: u => `Page concernée : ${u}\n\n`,
    lostTitle: "Cette page n'existe pas", lostText: "L'adresse a peut-être changé. Le menu en haut mène à toutes les pages du site.", lostHome: "Retour à l'accueil",
    btnLine: "Lire la lignée", btnTree: "Explorer l'arbre",
    introLine: "D'Huguenin Goguel, arbalétrier à Montbéliard en 1474, jusqu'à aujourd'hui : une lignée enracinée à Allondans, dans le pays de Montbéliard.",
    mapAlt: "Carte du pays de Montbéliard",
    navBranches: "Deux branches", titleBranchesPage: "Les Goguel · Deux branches", branchesTitle: "Deux branches Goguel, séparées puis réunies",
    branchesIntro: "Vers 1695, la lignée se sépare en deux : Jean-Christophe, fils d'Isaac, fonde une seconde branche. Deux siècles plus tard, en 1892, Jules Georges Frédéric Goguel épouse Louise Emma Goguel, issue de cette branche. Les deux lignées se rejoignent en leur fils Paul Edmond.",
    graveAlt: "Tombe de la famille J. Goguel", graveCaption: "La tombe de la « Famille J. Goguel » réunit Jules Georges Frédéric Goguel (1865–1933) et Louise Emma Goguel, née Goguel (1869–1941), dont le mariage en 1892 rejoint les deux lignées. Y reposent aussi leur fils Jules (1892–1965), Aline (1907–1988) et la petite Yvette, morte en 1937 à trois mois.", mainLine: "Lignée principale", louiseLine: "Lignée de Louise Emma", unknownOrigin: "parents inconnus", marriedIn: y => `mariage ${y}`,
    century: c => `${roman(c)}<sup>e</sup> siècle`, centuryShort: c => `${roman(c)}<tspan dy="-9" font-size="12">e</tspan>`,
    gen: "gén.", before: "avant", generation: n => `génération ${n}`, firstMention: "première mention du nom",
    mention: "Première mention", citedIn: y => `cité en ${y}`, circa: "v.", bef: "av.", aft: "apr.",
    birth: "Naissance", baptism: "Baptême", death: "Décès", burial: "Inhumation", job: "Métier",
    husband: "Époux", wife: "Épouse", spouse: "Conjoint", father: "Père", mother: "Mère", marriage: "mariage",
    born: f => f ? "Née" : "Né", unknown: "inconnu", living: "vivant", noChild: "Pas d'enfant connu",
    children: "Enfants", notes: "Notes", documents: "Documents", ancestry: "Ascendance", unions: "Unions et enfants", siblings: "Frères et sœurs",
    search: "Nom, lieu, année…", count: (n, all, names) => `${n} personne${n > 1 ? "s" : ""} sur ${all} · ${names} noms`, noName: "(sans nom)",
    at: "à", about: "vers", beforeD: "avant", after: "après", between: (a, b) => `entre ${a} et ${b}`, fromTo: (a, b) => `de ${a} à ${b}`,
    months: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
    titleHome: "Les Goguel · 17 générations", layouts: { rings: "Cernes", spiral: "Spirale", frieze: "Frise", clock: "Cadran", tree: "Arbre" }, titleLinePage: "Les Goguel · La lignée", titleLost: "Les Goguel · Page introuvable", titleTree: "Les Goguel · Rechercher une personne",
    navAllondans: "Allondans",
    navGuiot: "La première mention (1413)", titleGuiot: "Les Goguel · 1413, la première mention", readDoc: "Lire le document →",
    navSources: "Sources", titleSources: "Les Goguel · Sources",
    titleAllondans: "Les Goguel · Allondans", allondansTitle: "Allondans, le village des Goguel",
    allondansIntro: "Toutes les personnes de l'arbre qui ont laissé une trace à Allondans&nbsp;: nées ou baptisées, mariées, mortes ou inhumées au village, ou qui en furent maires.",
    statPeople: "Allondanais", statBirths: "naissances ou baptêmes", statDeaths: "décès ou inhumations", statMarriages: "mariages", statSurnames: "noms de famille", statGens: "générations de la lignée", statSpan: "de la première à la dernière trace",
    centuriesTitle: "Siècle par siècle", centuriesIntro: "Chaque étiquette est une personne, à sa place dans le siècle de sa première trace au village. ° naissance, ⚭ mariage, † décès à Allondans.",
    mayor: "maire", undatedHead: "Sans date", others: "autres familles", marriedAt: "Mariage",
    roadsTitle: "Tous les chemins mènent à Allondans", roadsIntro: "Les deux lignées Goguel, siècle par siècle, avec la carte de France à l’échelle entre elles. Chaque personne née ou morte à Allondans y est reliée par un fil. Survolez ou touchez une personne pour suivre le sien, touchez-la une seconde fois pour ouvrir sa fiche.",
    roadsSource: "Lieux&nbsp;: geo.api.gouv.fr · Contours&nbsp;: Etalab, contours administratifs 2024",
    lgHere: "né ou mort à Allondans", lgAway: "sans trace à Allondans",
    navOverview: "Éventail des ancêtres", titleOverview: "Les Goguel · Éventail des ancêtres", overviewSearch: "Chercher une personne…", zoomIn: "Zoomer", zoomOut: "Dézoomer", zoomFit: "Tout voir", overviewHint: "Faites glisser pour vous déplacer, molette ou pincement pour zoomer. Cliquez sur une personne pour voir ses dates, puis la placer au centre ou ouvrir sa fiche.", fanVase: "Vase", fanCircle: "Cercle", genLabel: n => `génération ${n}`, genCentury: (n, c) => `G${n}` + (c ? ` · ${roman(c)}<tspan dy="-5" font-size="9">e</tspan><tspan dy="5"> s.</tspan>` : ""), fanAsc: "Ascendance", fanDesc: "Descendance", fanCenter: "Placer au centre", fanOpen: "Voir la fiche", fanBirth: "Naissance", fanDeath: "Décès", notFound: "Personne introuvable", people: n => `${n} personnes`,
  },
  en: {
    navHome: "Home", navLine: "The line", navStory: "The story", navPeople: "The tree", navTree: "Find a person", footer: "Goguel family genealogy", updated: "Last updated", legacy: "Legacy site", contact: "Contact",
    kicker: "Allondans · Pays de Montbéliard, France", title: "17 generations<br>of Goguels", titleLine: "17 generations of Goguels",
    introHome: "Six centuries of one family, from 1413 to today.",
    hintHome: "Click a name to open its card. The tabs below the drawing change its shape.",
    homeSearch: "Find a relative, a place, a year…", homeSearchLabel: "Find a person in the tree", allResults: n => `See all ${n} results`, layoutsLabel: "Shape of the drawing",
    storiesTitle: "Four family stories",
    story1: "First written trace", story1Text: "Guiot Goguel is paid for a day's work at the castle of Quingey. It is the oldest known written trace of the name.", story1Link: "Read the document",
    story2: "The crossbowman of Montbéliard", story2Text: "Huguenin Goguel appears at a muster with a crossbowman's full equipment. The line begins with him.", story2Link: "Follow the line",
    story3: "Two branches reunited", story3Text: "Jules Goguel marries Louise Emma Goguel, from a branch that had split off two centuries earlier.", story3Link: "See the two branches",
    story4: "The Goguel village", story4Text: "The first seven generations were born or died here. Over the centuries, 71 people in the tree left a trace in the village.", story4Link: "Discover the village",
    next: "Next", centuriesNav: "Go to a century",
    welcomeTitle: "Who are you looking for?", welcomeText: "Type a name, a place or a year in the search box, or start with one of these people.", noResult: "No one found. Try a single word, a surname or a year.",
    lineLink: "Link to the main line", inLine: n => `Generation ${n} of the main line`, noLink: "No known link to the main line.",
    rel: { parent: { M: "son of", F: "daughter of", U: "child of" }, child: { M: "father of", F: "mother of", U: "parent of" }, spouse: { M: "husband of", F: "wife of", U: "spouse of" } },
    contribute: "A correction, a memory, a document to share?", contributeLink: "Write about this person", mailSubject: n => `The Goguels: ${n}`, mailBody: u => `Page: ${u}\n\n`,
    lostTitle: "This page does not exist", lostText: "Its address may have changed. The menu above leads to every page of the site.", lostHome: "Back to the home page",
    btnLine: "Read the line", btnTree: "Explore the tree",
    introLine: "From Huguenin Goguel, crossbowman in Montbéliard in 1474, to today: a family rooted in Allondans, in the Pays de Montbéliard.",
    mapAlt: "Map of the Pays de Montbéliard",
    navBranches: "Two branches", titleBranchesPage: "The Goguels · Two branches", branchesTitle: "Two Goguel branches, apart and together again",
    branchesIntro: "Around 1695 the line splits in two: Jean-Christophe, Isaac's son, starts a second branch. Two centuries later, in 1892, Jules Georges Frédéric Goguel married Louise Emma Goguel, a descendant of that branch. The two lines meet again in their son Paul Edmond.",
    graveAlt: "Grave of the J. Goguel family", graveCaption: "The grave of the “Famille J. Goguel” holds Jules Georges Frédéric Goguel (1865–1933) and Louise Emma Goguel, born Goguel (1869–1941), whose marriage in 1892 brought the two lines together. Their son Jules (1892–1965), Aline (1907–1988) and little Yvette, who died in 1937 aged three months, also rest there.", mainLine: "Main line", louiseLine: "Louise Emma's line", unknownOrigin: "parents unknown", marriedIn: y => `married ${y}`,
    century: c => `${ordinal(c)} century`, centuryShort: c => roman(c),
    gen: "gen.", before: "before", generation: n => `generation ${n}`, firstMention: "first mention of the name",
    mention: "First mention", citedIn: y => `cited in ${y}`, circa: "c.", bef: "bef.", aft: "aft.",
    birth: "Born", baptism: "Baptized", death: "Died", burial: "Buried", job: "Occupation",
    husband: "Husband", wife: "Wife", spouse: "Spouse", father: "Father", mother: "Mother", marriage: "married",
    born: () => "Born", unknown: "unknown", living: "living", noChild: "No known children",
    children: "Children", notes: "Notes", documents: "Documents", ancestry: "Ancestry", unions: "Marriages and children", siblings: "Brothers and sisters",
    search: "Name, place, year…", count: (n, all, names) => `${n} of ${all} people · ${names} surnames`, noName: "(no surname)",
    at: "in", about: "about", beforeD: "before", after: "after", between: (a, b) => `between ${a} and ${b}`, fromTo: (a, b) => `from ${a} to ${b}`,
    months: ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."],
    titleHome: "The Goguels · 17 generations", layouts: { rings: "Rings", spiral: "Spiral", frieze: "Timeline", clock: "Clock", tree: "Tree" }, titleLinePage: "The Goguels · The line", titleLost: "The Goguels · Page not found", titleTree: "The Goguels · Find a person",
    navAllondans: "Allondans",
    navGuiot: "The first mention (1413)", titleGuiot: "The Goguels · 1413, the first mention", readDoc: "Read the document →",
    navSources: "Sources", titleSources: "The Goguels · Sources",
    titleAllondans: "The Goguels · Allondans", allondansTitle: "Allondans, the Goguel village",
    allondansIntro: "Everyone in the tree who left a trace in Allondans: born or baptized, married, dead or buried in the village, or its mayor.",
    statPeople: "people from Allondans", statBirths: "births or baptisms", statDeaths: "deaths or burials", statMarriages: "marriages", statSurnames: "family names", statGens: "generations of the line", statSpan: "from the first trace to the last",
    centuriesTitle: "Century by century", centuriesIntro: "Each tag is a person, in the century of their first trace in the village. ° birth, ⚭ marriage, † death in Allondans.",
    mayor: "mayor", undatedHead: "Undated", others: "other families", marriedAt: "Married",
    roadsTitle: "All roads lead to Allondans", roadsIntro: "The two Goguel lines, century by century, with a true-scale map of France between them. Everyone born or dead in Allondans is tied to the village by a thread. Hover over or tap a person to follow theirs; tap again to open their page.",
    roadsSource: "Places: geo.api.gouv.fr · Outlines: Etalab, contours administratifs 2024",
    lgHere: "born or died in Allondans", lgAway: "no trace in Allondans",
    navOverview: "Ancestor fan", titleOverview: "The Goguels · Ancestor fan", overviewSearch: "Find a person…", zoomIn: "Zoom in", zoomOut: "Zoom out", zoomFit: "Show all", overviewHint: "Drag to move, use the wheel or pinch to zoom. Click a person to see their dates, then center the view on them or open their page.", fanVase: "Vase", fanCircle: "Circle", genLabel: n => `generation ${n}`, genCentury: (n, c) => `G${n}` + (c ? ` · ${ordinal(c)} c.` : ""), fanAsc: "Ancestors", fanDesc: "Descendants", fanCenter: "Put in the centre", fanOpen: "Open their page", fanBirth: "Born", fanDeath: "Died", notFound: "No one found", people: n => `${n} people`,
  },
};
const T = TEXT[LANG];

function roman(n) {
  return [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
}
function ordinal(n) {
  return n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
}

// Static text: elements marked data-t="key" (innerHTML), data-t-placeholder, data-t-alt
document.querySelectorAll("[data-t]").forEach(el => el.innerHTML = T[el.dataset.t]);
document.querySelectorAll("[data-t-placeholder]").forEach(el => el.placeholder = T[el.dataset.tPlaceholder]);
document.querySelectorAll("[data-t-label]").forEach(el => el.setAttribute("aria-label", T[el.dataset.tLabel]));
document.querySelectorAll("[data-t-alt]").forEach(el => el.alt = T[el.dataset.tAlt]);
if (document.body.dataset.title) document.title = T[document.body.dataset.title];

// Footer: contact, last update (the day data.js was built) and the legacy site
const footer = document.querySelector("footer");
if (footer) {
  const d = GED.updated ? new Date(GED.updated + "T12:00:00").toLocaleDateString(LANG === "fr" ? "fr-FR" : "en-US",
    { day: "numeric", month: "long", year: "numeric" }) : "";
  footer.innerHTML = `<span>${T.footer}</span>
    <span class="foot-links"><a href="mailto:webmaster@goguel.com">webmaster@goguel.com</a>
    ${d ? `<span>${T.updated} ${d}</span>` : ""}
    <a href="http://legacy.goguel.com">${T.legacy}</a></span>`;
}

// "Next" link at the end of each page, in the order of the menu
const NEXT = { titleLinePage: ["branches.html", "navBranches"], titleBranchesPage: ["allondans.html", "navAllondans"],
  titleAllondans: ["guiot.html", "navGuiot"], titleGuiot: ["arbre.html", "navTree"], titleTree: ["vue.html", "navOverview"],
  titleOverview: ["sources.html", "navSources"], titleSources: ["index.html", "navHome"] }[document.body.dataset.title];
if (footer && NEXT) footer.insertAdjacentHTML("beforebegin",
  `<p class="next"><a href="${NEXT[0]}"><small>${T.next}</small>${T[NEXT[1]]} →</a></p>`);

// Menus of the top bar: one open at a time, closed by a click elsewhere or Escape
const menus = [...document.querySelectorAll(".top .menu")];
menus.forEach(m => m.addEventListener("toggle", () => m.open && menus.forEach(o => { if (o !== m) o.open = false; })));
document.addEventListener("click", e => menus.forEach(m => { if (!m.contains(e.target)) m.open = false; }));
document.addEventListener("keydown", e => {
  const m = e.key === "Escape" && menus.find(o => o.open);
  if (m) { m.open = false; m.querySelector("summary").focus(); }
});

// Height of the sticky top bar, for what sticks or scrolls under it
const topBar = document.querySelector(".top");
const setTop = () => document.documentElement.style.setProperty("--top-h", topBar.offsetHeight + "px");

// Language switch in the top bar
const nav = document.querySelector(".top nav");
if (nav) {
  const b = document.createElement("button");
  b.className = "lang"; b.textContent = LANG === "fr" ? "EN" : "FR";
  b.title = LANG === "fr" ? "English" : "Français";
  b.onclick = () => { localStorage.setItem("lang", LANG === "fr" ? "en" : "fr"); location.reload(); };
  nav.appendChild(b);
}
if (topBar) { setTop(); addEventListener("resize", setTop); }

// ---------- Search, shared by the home page and the tree ----------
const plain = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
let searchIndex = null;
// People matching every word, among names, dates, places and occupations
function findPeople(query) {
  searchIndex = searchIndex || Object.keys(P).sort((a, b) =>
    (P[a].s || "").localeCompare(P[b].s || "", "fr") || (P[a].g || "").localeCompare(P[b].g || "", "fr"))
    .map(id => [id, plain([fullName(id), P[id].b && P[id].b.join(" "), P[id].d && P[id].d.join(" "), P[id].o].join(" "))]);
  const words = plain(query).split(/\s+/).filter(Boolean);
  return searchIndex.filter(([, text]) => words.every(w => text.includes(w))).map(([id]) => id);
}

// Shortest family path from a person to the main line: [[relation, id], ...]; [] if on it, null if none.
// Duplicate records count as one person.
function pathToLine(start) {
  const canon = id => DUP[id] || id, line = new Set(LINE.flat());
  start = canon(start);
  const from = new Map([[start, null]]), queue = [start];
  for (const id of queue) {
    if (line.has(id)) {
      const path = [];
      for (let k = id; from.get(k); k = from.get(k)[1]) path.unshift([from.get(k)[0], k]);
      return path;
    }
    const add = (rel, k) => { k = k && canon(k); if (k && P[k] && !from.has(k)) { from.set(k, [rel, id]); queue.push(k); } };
    for (const i of copiesOf(id)) {
      for (const f of P[i].fc || []) if (F[f]) { add("parent", F[f].h); add("parent", F[f].w); }
      for (const f of P[i].fs || []) if (F[f]) { add("spouse", spouseIn(F[f], i)); F[f].c.forEach(c => add("child", c)); }
    }
  }
  return null;
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// "BET 1510 AND 1530" -> "entre 1510 et 1530" / "between 1510 and 1530", "9 Jan 1797" -> "9 janv. 1797"
const MONTH_KEYS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
function fmtDate(d) {
  if (!d) return "";
  d = d.replace(/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b/gi, m => T.months[MONTH_KEYS.indexOf(m.toUpperCase())]);
  let m;
  if ((m = d.match(/^BET (.*) AND (.*)$/i))) return T.between(m[1], m[2]);
  if ((m = d.match(/^FROM (.*) TO (.*)$/i))) return T.fromTo(m[1], m[2]);
  return d.replace(/^(ABT|EST|CAL)\b/i, T.about).replace(/^BEF\b/i, T.beforeD).replace(/^AFT\b/i, T.after);
}

// Birth (or baptism) year; "BET 1430 AND 1450" gives the middle
function born(id) {
  const ev = P[id].b || P[id].c, nums = ((ev && ev[0]) || "").match(/\d{4}/g) || [];
  if (nums.length) return nums.reduce((a, b) => a + +b, 0) / nums.length;
  // Living people have no dates on the public site: place them one generation after a parent
  if (P[id].v) {
    const { father, mother } = parentsOf(id), y = (father && born(father)) || (mother && born(mother));
    return y ? y + 30 : null;
  }
  return null;
}

function year(ev) {
  const m = ev && ev[0] && ev[0].match(/\d{3,4}/);
  return m ? +m[0] : null;
}

function fullName(id) {
  const p = P[id];
  return p ? [p.g, p.s].filter(Boolean).join(" ") || "?" : "?";
}
// The same, as markup: the family name in small caps (span in HTML, tspan in SVG)
function nameHtml(id, svg) {
  const p = P[id];
  if (!p) return "?";
  const tag = svg ? "tspan" : "span", f = p.s ? `<${tag} class="sc">${esc(p.s)}</${tag}>` : "";
  return [p.g ? esc(p.g) : "", f].filter(Boolean).join(" ") || "?";
}

function lifespan(id) {
  const p = P[id];
  if (p.v) return T.living;
  if (isMention(p.b)) return T.citedIn(year(p.b));
  // Own dates first, then those of the duplicate records
  const first = keys => copiesOf(id).flatMap(i => keys.map(k => P[i][k])).find(year);
  const be = first(["b", "c"]), de = first(["d", "u"]);
  if (!be && !de) return "";
  // No death date: "?" if a death is recorded or the birth is over 100 years ago, open if probably alive
  const dead = p.d || p.u || (be && year(be) < new Date().getFullYear() - 100);
  return `${be ? shortYear(be) : "?"} – ${de ? shortYear(de) : dead ? "?" : ""}`.trim();
}

// Year of an event as shown everywhere: "1838", or "v. 1440" for an estimate or the middle of a range
function shortYear(ev) {
  const d = ev[0], nums = d.match(/\d{4}/g) || [];
  if (/^BET /i.test(d) && nums.length === 2) return `${T.circa} ${Math.round((+nums[0] + +nums[1]) / 2)}`;
  const y = year(ev);
  return /^(ABT|EST|CAL)\b/i.test(d) ? `${T.circa} ${y}` : /^BEF\b/i.test(d) ? `${T.bef} ${y}` : /^AFT\b/i.test(d) ? `${T.aft} ${y}` : `${y}`;
}

// "Cité en 1413" in the birth field is a first written mention, not a birth
function isMention(ev) {
  return !!(ev && /^cité en /i.test(ev[0] || ""));
}
function birthLabel(ev) {
  return isMention(ev) ? T.mention : T.birth;
}

function eventText(ev) {
  if (!ev) return "";
  return [isMention(ev) ? String(year(ev)) : fmtDate(ev[0]), ev[1] ? T.at + " " + ev[1] : ""].filter(Boolean).join(" ");
}

function parentsOf(id) {
  const fam = F[(P[id].fc || [])[0]];
  return fam ? { father: fam.h, mother: fam.w, fam } : { father: "", mother: "" };
}

function spouseIn(fam, id) {
  return fam.h === id ? fam.w : fam.h;
}

function personLink(id, extra = "") {
  if (!id || !P[id]) return '<span class="muted">' + T.unknown + '</span>';
  const ls = lifespan(id);
  return `<a href="arbre.html#${id}" class="plink sex-${P[id].x || "U"}">${nameHtml(id)}</a>` +
    (ls ? ` <span class="muted">(${ls})</span>` : "") + extra;
}

function photo(id, cls = "avatar") {
  const pic = ((P[id] || {}).i || []).find(i => i.k === "p");
  return pic ? `<img class="${cls}" src="img/${encodeURIComponent(pic.f)}" alt="${esc(fullName(id))}">` : "";
}

// Unique scanned documents attached to a person, as clickable thumbnails
function documents(id) {
  const seen = new Set();
  return ((P[id] || {}).i || []).filter(i => i.k === "d" && !seen.has(i.f) && seen.add(i.f)).map(i => {
    const label = i.t || i.f.replace(/\.\w+$/, "").replace(/jepg$/, "");
    return `<a class="doc" href="img/${encodeURIComponent(i.f)}" target="_blank" title="${esc(i.n || label)}">
      <img src="img/${encodeURIComponent(i.f)}" alt="${esc(label)}" loading="lazy"><span>${esc(label)}</span></a>`;
  }).join("");
}
