#!/usr/bin/env python3
"""Convert data/goguel.ged into data/data.js and copy the pictures it references into img/.

Usage:  python3 build.py                 everyone, with all details (for local use)
        python3 build.py --hide-living   people who are probably alive keep only their name (for the public site)
Run it again whenever data/goguel.ged changes. No dependencies beyond Python 3.
"""
import json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
GED = os.path.join(HERE, "data", "goguel.ged")
PICS = os.path.join(HERE, "..", "www-goguel", "pic")  # where the original pictures live (read only)
IMG = os.path.join(HERE, "img")
# Photos of people are not published (family wish). Small files are the portrait thumbnails;
# these larger files are also photos of people.
PEOPLE_PHOTOS = {"Lonchot et Philomènejepg.jpg"}
LIVING_YEARS = 100   # no death recorded and born less than this many years ago: treated as living


def parse(path):
    """Return {xref: node}; a node is {'tag', 'val', 'kids'}."""
    recs, stack = {}, []
    with open(path, encoding="utf-8-sig") as fh:
        for line in fh:
            m = re.match(r"\s*(\d+) (?:(@[^@]+@) )?(\S+) ?(.*)", line.rstrip("\r\n"))
            if not m:
                continue
            level, xref, tag, val = int(m[1]), m[2], m[3], m[4]
            node = {"tag": tag, "val": val, "kids": []}
            if level == 0:
                stack = [node]
                if xref:
                    recs[xref] = node
                continue
            stack = stack[:level]
            if not stack:
                continue
            if tag == "CONT":
                stack[-1]["val"] += "\n" + val
            elif tag == "CONC":
                stack[-1]["val"] += val
            else:
                stack[-1]["kids"].append(node)
                stack.append(node)
    return recs


def first(node, *path):
    for tag in path:
        node = next((k for k in node["kids"] if k["tag"] == tag), None)
        if node is None:
            return ""
    return node["val"].strip()


def all_vals(node, tag):
    return [k["val"].strip() for k in node["kids"] if k["tag"] == tag]


def place(p):
    return ", ".join(x.strip() for x in p.split(",") if x.strip())


def clean_note(t):
    t = re.sub(r"#[^#\n]*#", "", t)          # PAF markers such as #Générale#
    t = re.sub(r"<br\s*/?>", "\n", t, flags=re.I)
    return t.strip()


def event(node, tag):
    ev = next((k for k in node["kids"] if k["tag"] == tag), None)
    if ev is None:
        return None
    d, p = first(ev, "DATE"), place(first(ev, "PLAC"))
    return [d, p] if (d or p) else None


def strip_id(x):
    return x.strip("@")


def hide_living(people, fams):
    """Keep only name, sex and family links for people who are probably alive; mark them with v=1."""
    this_year = __import__("datetime").date.today().year

    def birth(p):
        for k in ("b", "c"):
            m = p.get(k) and re.search(r"\d{4}", p[k][0] or "")
            if m:
                return int(m.group())
        return None

    def dead(p):
        return "d" in p or "u" in p

    def recent(pid):
        b = birth(people.get(pid, {}))
        return b is not None and b > this_year - LIVING_YEARS

    living = set()
    for pid, p in people.items():
        if dead(p):
            continue
        b = birth(p)
        if b is not None:
            if b > this_year - LIVING_YEARS:
                living.add(pid)
            continue
        # No dates at all: living if a parent, spouse or child was born recently
        rel = [x for f in p["fc"] for x in (fams[f]["h"], fams[f]["w"])]
        rel += [x for f in p["fs"] for x in (fams[f]["h"], fams[f]["w"], *fams[f]["c"]) if x != pid]
        if any(recent(r) for r in rel if r):
            living.add(pid)
    for pid in living:
        p = people[pid]
        people[pid] = {"g": p["g"], "s": p["s"], "x": p["x"], "v": 1, "fc": p["fc"], "fs": p["fs"]}
    for f in fams.values():
        if f["h"] in living or f["w"] in living:
            f.pop("m", None)
    return len(living)


def main():
    recs = parse(GED)
    people, fams, wanted, removed = {}, {}, set(), set()
    for xref, n in recs.items():
        if n["tag"] == "INDI":
            name = first(n, "NAME")
            surname = first(n, "NAME", "SURN") or (re.search(r"/([^/]*)/", name) or [None, ""])[1]
            given = first(n, "NAME", "GIVN") or re.sub(r"/[^/]*/", "", name).strip()
            p = {"g": given.strip(), "s": surname.strip(), "x": first(n, "SEX")}
            for key, tag in (("b", "BIRT"), ("c", "CHR"), ("d", "DEAT"), ("u", "BURI")):
                e = event(n, tag)
                if e:
                    p[key] = e
            occ = all_vals(n, "OCCU")
            if occ:
                p["o"] = ", ".join(o for o in occ if o)
            notes = [clean_note(v) for v in all_vals(n, "NOTE")]
            notes = [v for v in notes if v]
            if notes:
                p["n"] = "\n\n".join(notes)
            pics = []
            for o in (k for k in n["kids"] if k["tag"] == "OBJE"):
                f = os.path.basename(first(o, "FILE").replace("\\", "/"))
                src = next((os.path.join(d, f) for d in (PICS, IMG) if f and os.path.exists(os.path.join(d, f))), None)
                # small files are the 64x80 portrait thumbnails, large ones are scanned documents and places;
                # only those are kept: no photos of people on the site
                if src and (os.path.getsize(src) < 30000 or f in PEOPLE_PHOTOS):
                    removed.add(f)
                elif src:
                    wanted.add(f)
                    pics.append({"f": f, "k": "d", "t": first(o, "TITL"), "n": clean_note(first(o, "NOTE"))})
            if pics:
                p["i"] = pics
            p["fc"] = [strip_id(v) for v in all_vals(n, "FAMC")]
            p["fs"] = [strip_id(v) for v in all_vals(n, "FAMS")]
            people[strip_id(xref)] = p
        elif n["tag"] == "FAM":
            f = {"h": strip_id(first(n, "HUSB")), "w": strip_id(first(n, "WIFE")),
                 "c": [strip_id(v) for v in all_vals(n, "CHIL")]}
            m = event(n, "MARR")
            if m:
                f["m"] = m
            fams[strip_id(xref)] = f

    if "--hide-living" in sys.argv:
        hidden = hide_living(people, fams)
        wanted = {i["f"] for p in people.values() for i in p.get("i", [])}
        print(f"{hidden} people treated as living: only their names are kept")

    # Source records (SOUR), with the people whose events cite them; shown on sources.html
    sources = {}
    for xref, n in recs.items():
        if n["tag"] == "SOUR":
            note = first(n, "NOTE")
            url = (re.search(r"https?://\S+", note) or [""])[0]
            sources[strip_id(xref)] = {"t": first(n, "TITL"), "a": first(n, "AUTH"), "p": first(n, "PUBL"), "u": url, "w": []}
    for xref, n in recs.items():
        if n["tag"] != "INDI" or people.get(strip_id(xref), {}).get("v"):
            continue
        cited = {strip_id(k["val"].strip()) for ev in n["kids"] for k in [ev, *ev["kids"]] if k["tag"] == "SOUR"}
        for s in sorted(cited):
            if s in sources:
                sources[s]["w"].append(strip_id(xref))

    with open(os.path.join(HERE, "data", "data.js"), "w", encoding="utf-8") as out:
        out.write("// Generated by build.py from data/goguel.ged. Do not edit by hand.\n")
        out.write("window.GED = ")
        json.dump({"people": people, "fams": fams, "sources": sources, "updated": __import__("datetime").date.today().isoformat()}, out, ensure_ascii=False, separators=(",", ":"))
        out.write(";\n")

    os.makedirs(IMG, exist_ok=True)
    for f in sorted(wanted):
        dst = os.path.join(IMG, f)
        if not os.path.exists(dst) and os.path.exists(os.path.join(PICS, f)):
            shutil.copy2(os.path.join(PICS, f), dst)
    for f in os.listdir(IMG):   # drop pictures that are no longer published
        if f not in wanted and f in removed:
            os.remove(os.path.join(IMG, f))
    print(f"{len(people)} people, {len(fams)} families, {len(wanted)} pictures")


if __name__ == "__main__":
    main()
