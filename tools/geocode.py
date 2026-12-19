"""Look up every place of data/data.js on geo.api.gouv.fr (official French commune list) and write data/places.js.

Each GED place string maps to [longitude, latitude, INSEE code, official name]. Places abroad have no lookup here:
they are listed in ABROAD with only a country, and the map shows them as arrows off its edge.
Run: python3 tools/geocode.py  (needs network; prints every choice so it can be checked)
"""
import json, re, sys, unicodedata, urllib.parse, urllib.request, collections

API = "https://geo.api.gouv.fr"
def get(path, **q):
    url = API + path + "?" + urllib.parse.urlencode(q)
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "genealogy-map"}), timeout=20) as r:
        return json.load(r)

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))

# GED spellings that need a hint: the official name to look up, and its département
OVERRIDE = {
    "Saint Julien": ("Saint-Julien-lès-Montbéliard", "25"), "Saint Marie": ("Sainte-Marie", "25"),
    "Sainte Marie": ("Sainte-Marie", "25"), "Saint Maurice": ("Saint-Maurice-Colombier", "25"),
    "Saint Maurice Echelotte": ("Saint-Maurice-Colombier", "25"), "Saint-Maurice-Colombier": ("Saint-Maurice-Colombier", "25"),
    "Magny d'Anigon": ("Magny-Danigon", "70"), "Magny Danigon": ("Magny-Danigon", "70"),
    "Monbéliard": ("Montbéliard", "25"), "Présentvillers": ("Présentevillers", "25"),
    "Beuthal": ("Beutal", "25"), "Brevelier": ("Brevilliers", "70"), "Brévilliers": ("Brevilliers", "70"),
    "Saint Dizier": ("Saint-Dizier-l'Évêque", "90"), "Bavilliers": ("Bavilliers", "90"),
    "Versailles": ("Versailles", "78"), "Saint Ouen": ("Saint-Ouen-sur-Seine", "93"), "Clichy": ("Clichy", "92"),
    "Père Lachaise": ("Paris", "75"), "Nancy": ("Nancy", "54"), "Diarville": ("Diarville", "54"),
    "Saint Nicolas de Port": ("Saint-Nicolas-de-Port", "54"), "Saint Cybadeaux": ("Saint-Cybardeaux", "16"),
    "Saint Cybardeaux": ("Saint-Cybardeaux", "16"), "Angoulême": ("Angoulême", "16"), "Gourville": ("Gourville", "16"),
    "Saint Saturnin": ("Saint-Saturnin", "16"), "Mérignac": ("Mérignac", "16"),
    "Coiseveaux": ("Coisevaux", "70"),
    # Bussurel is now a delegated commune of Héricourt (geo.api.gouv.fr/communes_associees_deleguees, chefLieu 70285)
    "Bussurel": ("Héricourt", "70"),
    # Judgment calls, to confirm: the GED gives only "Dommartin, Vosges" and "Maizières, Moselle".
    # Dommartin-lès-Remiremont sits with the family's other Vosges villages (Vecoux, Rupt, Cornimont);
    # Maizières (54) sits with Nancy, Diarville and Saint-Nicolas-de-Port, also filed under Moselle in the GED.
    "Dommartin": ("Dommartin-lès-Remiremont", "88"), "Maizières": ("Maizières", "54"),
}
ABROAD = {"USA": "USA", "Switzerland": "Suisse", "Pologne": "Pologne"}

src = open("data/data.js", encoding="utf-8").read()
ged = json.loads(src[src.index("{"):src.rindex("}") + 1])
places = collections.Counter()
for p in ged["people"].values():
    for k in "bcdu":
        if p.get(k) and len(p[k]) > 1 and p[k][1]: places[p[k][1]] += 1
for f in ged["fams"].values():
    if f.get("m") and len(f["m"]) > 1 and f["m"][1]: places[f["m"][1]] += 1

deps = {norm(d["nom"]): d["code"] for d in get("/departements", fields="nom,code")}
deps.update({norm("Charente Maritime"): "17", norm("Hauts de Seine"): "92", norm("Bouches du Rhone"): "13", norm("Côte d'Or"): "21"})

out, abroad, missing = {}, {}, []
for place in sorted(places):
    parts = [x.strip() for x in re.sub(r"\(.*?\)", "", place).split(",") if x.strip()]
    country = next((ABROAD[x] for x in parts if x in ABROAD), None)
    if country:
        abroad[place] = country; print(f"ABROAD  {place!r} -> {country}"); continue
    parts = [x for x in parts if not re.match(r"^\d+°$", x)]          # Paris arrondissements
    name = parts[0] if parts[0] != "Paris" or len(parts) == 1 else "Paris"
    if name.endswith("°"): name = "Paris"
    dep = deps.get(norm(parts[1])) if len(parts) > 1 else None
    if name in OVERRIDE: name, dep = OVERRIDE[name]
    q = dict(nom=name, fields="nom,code,centre,codeDepartement,population", limit=10)
    res = get("/communes", **q)
    exact = [r for r in res if norm(r["nom"]) == norm(name)]
    pick = next((r for r in exact if r["codeDepartement"] == dep), None) or \
           next((r for r in res if r["codeDepartement"] == dep), None) or \
           (sorted(exact, key=lambda r: -(r.get("population") or 0))[0] if exact else None)
    if not pick:
        missing.append(place); print(f"MISSING {place!r}"); continue
    flag = "" if pick["codeDepartement"] == dep and norm(pick["nom"]) == norm(name) else "   <-- check"
    lon, lat = pick["centre"]["coordinates"]
    out[place] = [round(lon, 4), round(lat, 4), pick["code"], pick["nom"]]
    print(f"{place!r:48} -> {pick['nom']} ({pick['codeDepartement']}, {pick['code']}){flag}")

with open("data/places.js", "w", encoding="utf-8") as f:
    f.write("// Generated by tools/geocode.py from geo.api.gouv.fr (official French commune list). Do not edit by hand.\n")
    f.write("window.PLACES = " + json.dumps({"fr": out, "abroad": abroad, "missing": missing}, ensure_ascii=False) + ";\n")
print(len(out), "found,", len(abroad), "abroad,", len(missing), "missing:", missing)
