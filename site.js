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
    navHome: "Accueil", navLine: "La lignée", navTree: "Arbre complet", footer: "Généalogie de la famille Goguel", updated: "Mise à jour le", legacy: "Ancien site", contact: "Contact",
    kicker: "Allondans · Pays de Montbéliard", title: "17 générations<br>de Goguel", titleLine: "17 générations de Goguel",
    introHome: "Six siècles d'une même famille, de 1413 à aujourd'hui. Chaque jour, une nouvelle façon de les voir&nbsp;; les onglets en haut permettent de changer.",
    hintHome: "Survolez un cercle pour découvrir chaque génération, cliquez pour lire sa fiche.",
    btnLine: "Lire la lignée", btnTree: "Explorer l'arbre complet",
    introLine: "D'Huguenin Goguel, arbalétrier à Montbéliard en 1474, jusqu'à aujourd'hui : une lignée enracinée à Allondans, dans le pays de Montbéliard.",
    mapAlt: "Carte du pays de Montbéliard",
    navBranches: "Deux branches", titleBranchesPage: "Les Goguel · Deux branches", branchesTitle: "Deux branches Goguel, séparées puis réunies",
    branchesIntro: "Vers 1695, la lignée se sépare en deux : Jean-Christophe, fils d'Isaac, fonde une seconde branche. Deux siècles plus tard, en 1892, Jules Georges Frédéric Goguel épouse Louise Emma Goguel, issue de cette branche. Les deux lignées se rejoignent en leur fils Paul Edmond.",
    graveAlt: "Tombe de la famille J. Goguel", graveCaption: "La tombe de la « Famille J. Goguel » réunit Jules Georges Frédéric Goguel (1865–1933) et Louise Emma Goguel, née Goguel (1869–1941), dont le mariage en 1892 rejoint les deux lignées. Y reposent aussi leur fils Jules (1892–1965), Aline (1907–1988) et la petite Yvette, morte en 1937 à trois mois.", mainLine: "Lignée principale", louiseLine: "Lignée de Louise Emma", unknownOrigin: "parents inconnus", marriedIn: y => `mariage ${y}`,
    century: c => `${roman(c)}<sup>e</sup> siècle`, centuryShort: c => `${roman(c)}<tspan dy="-9" font-size="12">e</tspan>`,
    gen: "gén.", before: "avant", generation: n => `génération ${n}`, firstMention: "première mention du nom",
    birth: "Naissance", baptism: "Baptême", death: "Décès", burial: "Inhumation", job: "Métier",
    husband: "Époux", wife: "Épouse", spouse: "Conjoint", father: "Père", mother: "Mère", marriage: "mariage",
    born: f => f ? "Née" : "Né", unknown: "inconnu", living: "vivant", noChild: "Pas d'enfant connu",
    children: "Enfants", notes: "Notes", documents: "Documents", ancestry: "Ascendance", unions: "Unions et enfants", siblings: "Frères et sœurs",
    search: "Nom, lieu, année…", count: (n, all, names) => `${n} personne${n > 1 ? "s" : ""} sur ${all} · ${names} noms`, noName: "(sans nom)",
    at: "à", about: "vers", beforeD: "avant", after: "après", between: (a, b) => `entre ${a} et ${b}`, fromTo: (a, b) => `de ${a} à ${b}`,
    months: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
    titleHome: "Les Goguel · 17 générations", layouts: { rings: "Cernes", spiral: "Spirale", frieze: "Frise", clock: "Cadran", tree: "Arbre" }, titleLinePage: "Les Goguel · La lignée", titleTree: "Les Goguel · Arbre complet",
    navAllondans: "Allondans",
    navGuiot: "1413", titleGuiot: "Les Goguel · 1413, la première mention", readDoc: "Lire le document →",
    navSources: "Sources", titleSources: "Les Goguel · Sources",
    titleAllondans: "Les Goguel · Allondans", allondansTitle: "Allondans, le village des Goguel",
    allondansIntro: "Toutes les personnes de l'arbre qui ont laissé une trace à Allondans&nbsp;: nées ou baptisées, mariées, mortes ou inhumées au village, ou qui en furent maires.",
    statPeople: "Allondanais", statBirths: "naissances ou baptêmes", statDeaths: "décès ou inhumations", statMarriages: "mariages", statSurnames: "noms de famille", statGens: "générations de la lignée", statSpan: "de la première à la dernière trace",
    centuriesTitle: "Siècle par siècle", centuriesIntro: "Chaque étiquette est une personne, à sa place dans le siècle de sa première trace au village. ° naissance, ⚭ mariage, † décès à Allondans.",
    mayor: "maire", undatedHead: "Sans date", others: "autres familles", marriedAt: "Mariage",
    roadsTitle: "Tous les chemins mènent à Allondans", roadsIntro: "Les deux lignées Goguel, siècle par siècle, avec la carte de France à l’échelle entre elles. Chaque personne née ou morte à Allondans y est reliée par un fil. Survolez une personne pour suivre le sien.",
    roadsSource: "Lieux&nbsp;: geo.api.gouv.fr · Contours&nbsp;: Etalab, contours administratifs 2024",
    lgHere: "né ou mort à Allondans", lgAway: "sans trace à Allondans",
    navOverview: "Vue d'ensemble", titleOverview: "Les Goguel · Vue d'ensemble", overviewSearch: "Chercher une personne…", zoomIn: "Zoomer", zoomOut: "Dézoomer", zoomFit: "Tout voir", overviewHint: "Faites glisser pour vous déplacer, molette ou pincement pour zoomer. Cliquez sur une personne pour la placer au centre.", fanVase: "Vase", fanCircle: "Cercle", genLabel: n => `génération ${n}`, genCentury: (n, c) => `G${n}` + (c ? ` · ${roman(c)}<tspan dy="-5" font-size="9">e</tspan><tspan dy="5"> s.</tspan>` : ""), fanAsc: "Ascendance", fanDesc: "Descendance", fanCenter: "Placer au centre", fanOpen: "Voir la fiche", fanBirth: "Naissance", fanDeath: "Décès", notFound: "Personne introuvable", people: n => `${n} personnes`,
  },
  en: {
    navHome: "Home", navLine: "The line", navTree: "Full tree", footer: "Goguel family genealogy", updated: "Last updated", legacy: "Legacy site", contact: "Contact",
    kicker: "Allondans · Pays de Montbéliard, France", title: "17 generations<br>of Goguels", titleLine: "17 generations of Goguels",
    introHome: "Six centuries of one family, from 1413 to today. Each day brings a new way to see them; the tabs at the top let you switch.",
    hintHome: "Hover over a circle to discover each generation, click to open its card.",
    btnLine: "Read the line", btnTree: "Explore the full tree",
    introLine: "From Huguenin Goguel, crossbowman in Montbéliard in 1474, to today: a family rooted in Allondans, in the Pays de Montbéliard.",
    mapAlt: "Map of the Pays de Montbéliard",
    navBranches: "Two branches", titleBranchesPage: "The Goguels · Two branches", branchesTitle: "Two Goguel branches, apart and together again",
    branchesIntro: "Around 1695 the line splits in two: Jean-Christophe, Isaac's son, starts a second branch. Two centuries later, in 1892, Jules Georges Frédéric Goguel married Louise Emma Goguel, a descendant of that branch. The two lines meet again in their son Paul Edmond.",
    graveAlt: "Grave of the J. Goguel family", graveCaption: "The grave of the “Famille J. Goguel” holds Jules Georges Frédéric Goguel (1865–1933) and Louise Emma Goguel, born Goguel (1869–1941), whose marriage in 1892 brought the two lines together. Their son Jules (1892–1965), Aline (1907–1988) and little Yvette, who died in 1937 aged three months, also rest there.", mainLine: "Main line", louiseLine: "Louise Emma's line", unknownOrigin: "parents unknown", marriedIn: y => `married ${y}`,
    century: c => `${ordinal(c)} century`, centuryShort: c => roman(c),
    gen: "gen.", before: "before", generation: n => `generation ${n}`, firstMention: "first mention of the name",
    birth: "Born", baptism: "Baptized", death: "Died", burial: "Buried", job: "Occupation",
    husband: "Husband", wife: "Wife", spouse: "Spouse", father: "Father", mother: "Mother", marriage: "married",
    born: () => "Born", unknown: "unknown", living: "living", noChild: "No known children",
    children: "Children", notes: "Notes", documents: "Documents", ancestry: "Ancestry", unions: "Marriages and children", siblings: "Brothers and sisters",
    search: "Name, place, year…", count: (n, all, names) => `${n} of ${all} people · ${names} surnames`, noName: "(no surname)",
    at: "in", about: "about", beforeD: "before", after: "after", between: (a, b) => `between ${a} and ${b}`, fromTo: (a, b) => `from ${a} to ${b}`,
    months: ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."],
    titleHome: "The Goguels · 17 generations", layouts: { rings: "Rings", spiral: "Spiral", frieze: "Timeline", clock: "Clock", tree: "Tree" }, titleLinePage: "The Goguels · The line", titleTree: "The Goguels · Full tree",
    navAllondans: "Allondans",
    navGuiot: "1413", titleGuiot: "The Goguels · 1413, the first mention", readDoc: "Read the document →",
    navSources: "Sources", titleSources: "The Goguels · Sources",
    titleAllondans: "The Goguels · Allondans", allondansTitle: "Allondans, the Goguel village",
    allondansIntro: "Everyone in the tree who left a trace in Allondans: born or baptized, married, dead or buried in the village, or its mayor.",
    statPeople: "people from Allondans", statBirths: "births or baptisms", statDeaths: "deaths or burials", statMarriages: "marriages", statSurnames: "family names", statGens: "generations of the line", statSpan: "from the first trace to the last",
    centuriesTitle: "Century by century", centuriesIntro: "Each tag is a person, in the century of their first trace in the village. ° birth, ⚭ marriage, † death in Allondans.",
    mayor: "mayor", undatedHead: "Undated", others: "other families", marriedAt: "Married",
    roadsTitle: "All roads lead to Allondans", roadsIntro: "The two Goguel lines, century by century, with a true-scale map of France between them. Everyone born or dead in Allondans is tied to the village by a thread. Hover over a person to follow theirs.",
    roadsSource: "Places: geo.api.gouv.fr · Outlines: Etalab, contours administratifs 2024",
    lgHere: "born or died in Allondans", lgAway: "no trace in Allondans",
    navOverview: "Overview", titleOverview: "The Goguels · Overview", overviewSearch: "Find a person…", zoomIn: "Zoom in", zoomOut: "Zoom out", zoomFit: "Show all", overviewHint: "Drag to move, use the wheel or pinch to zoom. Click a person to put them in the centre.", fanVase: "Vase", fanCircle: "Circle", genLabel: n => `generation ${n}`, genCentury: (n, c) => `G${n}` + (c ? ` · ${ordinal(c)} c.` : ""), fanAsc: "Ancestors", fanDesc: "Descendants", fanCenter: "Put in the centre", fanOpen: "Open their page", fanBirth: "Born", fanDeath: "Died", notFound: "No one found", people: n => `${n} people`,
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

// Language switch in the top bar
const nav = document.querySelector(".top nav");
if (nav) {
  const b = document.createElement("button");
  b.className = "lang"; b.textContent = LANG === "fr" ? "EN" : "FR";
  b.title = LANG === "fr" ? "English" : "Français";
  b.onclick = () => { localStorage.setItem("lang", LANG === "fr" ? "en" : "fr"); location.reload(); };
  nav.appendChild(b);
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
  const b = year(p.b) ?? year(p.c), d = year(p.d) ?? year(p.u);
  if (!b && !d) return "";
  return `${b ?? "?"} – ${d ?? ""}`.trim();
}

function eventText(ev) {
  if (!ev) return "";
  return [fmtDate(ev[0]), ev[1] ? T.at + " " + ev[1] : ""].filter(Boolean).join(" ");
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
