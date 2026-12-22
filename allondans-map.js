// "All roads lead to Allondans": the two-branch drawing (same geometry as branches.html, widened),
// with a true-scale map of France in the background, centered in the gap between the lanes,
// inside the gap where the two lines run apart (like the family grave on the "Two branches" page).
// Each line member born or dead in Allondans has one thread from their node to the village.
// Plain equirectangular projection corrected for latitude: France keeps its real shape.
(function () {
  const main = LINE.slice(0, LINE.indexOf(BRANCH_JOIN)), shared = LINE.slice(LINE.indexOf(BRANCH_JOIN));
  const W = 1240, XL = 330, XR = 910, XM = 620;
  const Y0 = 1400, Y1 = 2030, K = 2.6, TOP = 70;
  const yy = y => TOP + (y - Y0) * K;
  const bYear = id => evYear(id, ["b", "c"]);

  // ---------- Lanes ----------
  const by = BRANCH.map(bYear);
  by.forEach((y, k) => { if (y == null) by[k] = (by[k - 1] + by[k + 1]) / 2; });
  const pos = {};
  main.forEach(id => pos[id] = [XL, yy(bYear(id)), 1]);
  BRANCH.forEach((id, k) => pos[id] = [XR, yy(by[k]), -1]);
  shared.forEach(g => { const ids = [].concat(g); ids.forEach(id => pos[id] = [XM, yy(born(ids[0])), 0]); });

  const yJ = pos[main[main.length - 1]][1], yL = pos[BRANCH[BRANCH.length - 1]][1], yP = pos[[].concat(shared[0])[0]][1];
  const yM = (Math.max(yJ, yL) + yP) / 2, yJC = pos[BRANCH[0]][1], yI = pos[BRANCH_SPLIT][1];
  const yEnd = pos[[].concat(shared[shared.length - 1])[0]][1];

  // ---------- Map of France in the background ----------
  const H = yy(Y1) + 10;
  const LAT0 = 46.5, COS = Math.cos(LAT0 * Math.PI / 180);
  let lo0 = 99, lo1 = -99, la0 = 99, la1 = -99;
  Object.values(FRANCE).forEach(dep => dep.r.forEach(r => {
    for (let i = 0; i < r.length; i += 2) {
      lo0 = Math.min(lo0, r[i]); lo1 = Math.max(lo1, r[i]); la0 = Math.min(la0, r[i + 1]); la1 = Math.max(la1, r[i + 1]);
    }
  }));
  // Fitted and centered in the gap between the two lanes, below the branch's crossing and above the marriage
  const box = { x0: XL + 40, x1: XR - 40, y0: yJC - 10, y1: yM - 40 };
  const S = Math.min((box.x1 - box.x0) / ((lo1 - lo0) * COS), (box.y1 - box.y0) / (la1 - la0));
  const proj = (lon, lat) => [(box.x0 + box.x1) / 2 + (lon - (lo0 + lo1) / 2) * COS * S, (box.y0 + box.y1) / 2 - (lat - (la0 + la1) / 2) * S];
  const HOME = PLACES.fr["Allondans, Doubs"], [hx, hy] = proj(HOME[0], HOME[1]);

  let html = "";
  for (let c = 15; c <= 21; c++) {
    const a = Math.max(Y0, (c - 1) * 100), b = Math.min(Y1, c * 100);
    html += `<rect x="0" y="${yy(a)}" width="${W}" height="${yy(b) - yy(a)}" class="cband ${c % 2 ? "odd" : "even"}"/>
      <text x="24" y="${yy(a) + 34}" class="cband-label">${T.centuryShort(c)}</text>
      <text x="24" y="${yy(a) + 52}" class="cband-years">${a}–${Math.min(b, 2026) - (c === 21 ? 0 : 1)}</text>`;
  }
  const HOMEDEP = new Set(["25", "70", "90"]);
  html += `<g class="fr">`;
  Object.entries(FRANCE).forEach(([code, dep]) => {
    const d = dep.r.map(ring => {
      let s = "";
      for (let i = 0; i < ring.length; i += 2) { const [x, y] = proj(ring[i], ring[i + 1]); s += (i ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1); }
      return s + "Z";
    }).join("");
    html += `<path d="${d}" class="dep${HOMEDEP.has(code) ? " home" : ""}"><title>${esc(dep.n)}</title></path>`;
  });
  html += `</g>`;

  // ---------- One thread from each line member born or dead in Allondans to the village ----------
  const linked = id => { const h = inVillage(id); return h.b || h.d; };
  let threads = "";
  [...main, ...BRANCH, ...shared.flat()].filter(linked).forEach(id => {
    const [x, y, side] = pos[id], lane = main.includes(id) ? "main" : BRANCH.includes(id) ? "branch" : "shared";
    // Leave the node sideways toward the map: rightward from the main lane, leftward from Louise Emma's,
    // then come into the star along the line from the village to the node, so the threads fan out evenly.
    let sx, sy, c1, c2;
    if (!side) {
      // Shared line: leave to the right, bowing in proportion to the distance, so the threads nest without crossing
      const d = y - hy;
      sx = x + 17; sy = y;
      c1 = [sx + d * .3, sy - d * .25];
      c2 = [hx + d * .1, hy + d * .35];
    } else if (id === BRANCH_SPLIT) {
      // Isaac: leave from below, under the green line that starts from him
      sx = x + 12; sy = y + 12;
      const reach = Math.max(50, Math.abs(hx - sx) * .5);
      c1 = [sx + reach * .6, sy + 90];
      c2 = [hx + (c1[0] - hx) * .35, hy + (sy - hy) * .35];
    } else {
      sx = x + side * 17; sy = y;
      const reach = Math.max(50, Math.abs(hx - sx) * .5);
      c1 = [sx + side * reach, sy];
      c2 = [hx + (c1[0] - hx) * .35, hy + (sy - hy) * .35];
    }
    threads += `<path d="M${sx},${sy} C${c1} ${c2} ${hx},${hy}" class="thread ${lane}" data-p="${id}"/>`;
  });
  html += `<g class="threads">${threads}</g>
    <g class="home"><circle cx="${hx}" cy="${hy}" r="16" class="glow"/><path d="${star(hx, hy, 9, 4)}" class="star"/>
    <text x="${hx}" y="${hy + 38}" text-anchor="middle" class="hname">Allondans</text></g>`;

  // ---------- The lanes, on top of the map ----------
  html += `<path class="lane branch" d="M${XL + 6},${yI} C${XL + 6},${yI + 60} ${XR},${yJC - 80} ${XR},${yJC} L${XR},${yL} C${XR},${yM - 10} ${XM + 6},${yM - 40} ${XM + 6},${yM}"/>
    <path class="lane main" d="M${XL},${pos[main[0]][1]} L${XL},${yJ} C${XL},${yM - 10} ${XM - 6},${yM - 40} ${XM - 6},${yM}"/>
    <path class="lane main" d="M${XM - 6},${yM} L${XM - 6},${yEnd}"/>
    <path class="lane branch" d="M${XM + 6},${yM} L${XM + 6},${yEnd}"/>
    <g class="wedding"><circle cx="${XM - 6}" cy="${yM}" r="9"/><circle cx="${XM + 6}" cy="${yM}" r="9"/></g>
    <text x="${XL}" y="${TOP - 34}" class="col-head main">${T.mainLine}</text>
    <text x="${XR + 120}" y="${yJC - 40}" class="col-head branch">${T.louiseLine}</text>`;

  function node(ids, side, num, cls) {
    ids = [].concat(ids);
    const id = ids[0], [x, y] = pos[id], left = side < 0;
    const tx = x + (left ? -28 : 28), anchor = left ? "end" : "start";
    const lit = ids.some(linked);
    const name = ids.length > 1 ? esc(ids.map(i => P[i].g.split(" ")[0]).join(" & ")) + ' <tspan class="sc">Goguel</tspan>' : nameHtml(id, true);
    let years;
    if (ids.length > 1) years = esc(ids.every(i => P[i].v) ? T.living : ids.map(i => year(P[i].b)).join(", "));
    else years = esc(lifespan(id));
    return `<a href="arbre.html#${id}" class="pnode ${cls} ${lit ? "lit" : "dim"}" data-p="${ids.join(" ")}"><title>${esc(ids.map(fullName).join("\n"))}</title>
      ${lit ? `<circle cx="${x}" cy="${y}" r="23" class="halo"/>` : ""}
      <circle cx="${x}" cy="${y}" r="15"/>
      <text x="${x}" y="${y + 5}" class="pnum">${num}</text>
      <text x="${tx}" y="${y}" text-anchor="${anchor}" class="pname">${name}</text>
      <text x="${tx}" y="${y + 16}" text-anchor="${anchor}" class="pyears">${years}</text>
    </a>`;
  }
  main.forEach((id, i) => html += node(id, -1, i + 1, "main"));
  BRANCH.forEach(id => html += node(id, 1, "", "branch"));
  shared.forEach((ids, k) => html += node(ids, 1, main.length + k + 1, "shared"));

  const svg = document.getElementById("roads");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("aria-label", T.roadsTitle);
  svg.innerHTML = html;

  // Hover a person: their thread stands out, the others fade
  let tapped = null;
  const off = () => { svg.classList.remove("focus"); svg.querySelectorAll(".thread.hl").forEach(t => t.classList.remove("hl")); };
  svg.querySelectorAll(".pnode").forEach(a => {
    const ids = a.dataset.p.split(" ");
    const mine = [...svg.querySelectorAll(".thread")].filter(t => ids.includes(t.dataset.p));
    const on = () => { off(); svg.classList.add("focus"); mine.forEach(t => t.classList.add("hl")); };
    a.addEventListener("mouseenter", on);
    a.addEventListener("mouseleave", off);
    a.addEventListener("focus", on);
    a.addEventListener("blur", off);
    // Touch: the first tap shows the thread, the second opens the page
    let touch = false;
    a.addEventListener("pointerdown", e => { touch = e.pointerType === "touch"; });
    a.addEventListener("click", e => {
      if (!touch) return;
      if (tapped !== a) { e.preventDefault(); tapped = a; on(); }
    });
  });

  document.getElementById("roadsLegend").innerHTML =
    `<span><svg width="30" height="30" viewBox="0 0 34 34" class="lanes"><g class="pnode main lit"><circle cx="17" cy="17" r="14" class="halo"/><circle cx="17" cy="17" r="9"/></g></svg>${T.lgHere}</span>
     <span><svg width="30" height="30" viewBox="0 0 34 34" class="lanes"><g class="pnode main dim"><circle cx="17" cy="17" r="9"/></g></svg>${T.lgAway}</span>
     <p>${T.roadsSource}</p>`;

  function star(x, y, R, r) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R;
      d += (i ? "L" : "M") + (x + Math.cos(a) * q).toFixed(1) + "," + (y + Math.sin(a) * q).toFixed(1);
    }
    return d + "Z";
  }
})();
