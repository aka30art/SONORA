#!/usr/bin/env python3
"""
Builds the extended option catalogue (main genres, sub-genres, extra options per category)
and its EN/CS/DE display copy from the plain-text sources in this folder.

  python3 scripts/catalogue/build.py           regenerate both files (always commit them together with the .txt sources)
  python3 scripts/catalogue/build.py --check   fail if the generated files drift from the sources (run by the unit tests)

Writes:
  packages/question-engine/src/catalogue-extra.ts   (engine: English labels, meanings, clauses)
  packages/i18n/src/options-c.ts                    (display copy, "when to choose it", German casing)

Block format (blank line between blocks):
  @id key=value ...            keys: mains, defines, fam, tags, conflicts
  Label | meaning | clause | short   (short defaults to clause)
  en: summary || use
  cs: label | summary || use
  de: label | summary || use     (prefix the German label with ~ when its first word is an adjective)
A line "## <category>" sets the category for the blocks that follow.
A line "@@id mains=..." assigns mains to an existing sub-genre without new copy.
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = pathlib.Path(__file__).resolve().parent
FILES = sorted(SRC.glob("*.txt"))

opts, existing_mains, errors = [], {}, []

def words(s): return len(s.split())

for f in FILES:
    cat = None
    blocks = re.split(r"\n\s*\n", f.read_text(encoding="utf-8"))
    for b in blocks:
        lines = [l.rstrip() for l in b.strip().splitlines() if l.strip() and not l.strip().startswith("#!")]
        if not lines: continue
        while lines and lines[0].startswith("## "):
            cat = lines[0][3:].strip(); lines = lines[1:]
        if not lines: continue
        if lines[0].startswith("@@"):
            for l in lines:
                parts = l[2:].split()
                existing_mains[parts[0]] = parts[1].split("=", 1)[1].split(",")
            continue
        if not lines[0].startswith("@"):
            errors.append(f"{f.name}: block without @ header: {lines[0][:60]}"); continue
        head = lines[0][1:].split()
        oid, kv = head[0], dict(x.split("=", 1) for x in head[1:])
        try:
            eng = [x.strip() for x in lines[1].split("|")]
            label, meaning, clause = eng[0], eng[1], eng[2]
            short = eng[3] if len(eng) > 3 else clause
            tri = {}
            for l in lines[2:]:
                lang, rest = l.split(":", 1)
                lang = lang.strip(); rest = rest.strip()
                if lang == "en":
                    s, u = [x.strip() for x in rest.split("||")]
                    tri["en"] = (label, s, u)
                else:
                    lab, rest2 = rest.split("|", 1)
                    s, u = [x.strip() for x in rest2.split("||")]
                    tri[lang] = (lab.strip(), s, u)
            assert set(tri) == {"en", "cs", "de"}, f"languages {sorted(tri)}"
        except Exception as e:
            errors.append(f"{f.name}: {oid}: {e}"); continue
        opts.append(dict(id=oid, cat=cat, label=label, meaning=meaning, clause=clause, short=short, kv=kv, tri=tri))

# ---------- validation ----------
ids = [o["id"] for o in opts]
dup = {i for i in ids if ids.count(i) > 1}
if dup: errors.append(f"duplicate ids: {sorted(dup)}")
means = [o["meaning"] for o in opts]
dm = {m for m in means if means.count(m) > 1}
if dm: errors.append(f"duplicate meanings: {sorted(dm)}")
for o in opts:
    en = o["tri"]["en"]; n = words(en[1] + " " + en[2])
    if not 25 <= n <= 45: errors.append(f"{o['id']}: EN words {n}")
    for l in ("cs", "de"):
        t = o["tri"][l]; m = words(t[1] + " " + t[2])
        if not 0.6 < m / n < 1.6: errors.append(f"{o['id']}.{l}: ratio {m}/{n}")
        txt = " ".join(t)
        if re.search(r'["”]', txt): errors.append(f"{o['id']}.{l}: straight/English quote")
        if txt.count("„") != txt.count("“"): errors.append(f"{o['id']}.{l}: unpaired „“")
        if t[1] == en[1] or t[2] == en[2]: errors.append(f"{o['id']}.{l}: summary/use equals English")
    if o["cat"] is None: errors.append(f"{o['id']}: no category")
    if re.search(r"[\"\\]", o["label"] + o["meaning"] + o["clause"] + o["short"]): errors.append(f"{o['id']}: bad char in engine text")

FAMS = set("trap drill boombap lofi rnb pop house dnb synthwave afro cinematic ambient organic experimental techno garage reggae latin jazz funk rock folk gospel".split())
for o in opts:
    for k in ("fam", "defines"):
        for f in [x for x in o["kv"].get(k, "").split(",") if x]:
            if f not in FAMS: errors.append(f"{o['id']}: unknown family {f!r}")
mains = {o["id"]: o for o in opts if o["cat"] == "genre"}
subs = [o for o in opts if o["cat"] == "subgenre"]
count = {m: 0 for m in mains}
for o in subs:
    for m in o["kv"].get("mains", "").split(","):
        if m not in mains: errors.append(f"{o['id']}: unknown main {m!r}")
        else: count[m] += 1
for sid, ms in existing_mains.items():
    for m in ms:
        if m not in mains: errors.append(f"{sid}: unknown main {m!r}")
        else: count[m] += 1
for m, n in count.items():
    if n < 12: errors.append(f"{m}: only {n} sub-genres")

if errors:
    print("\n".join(errors)); print(f"\n{len(errors)} error(s)"); sys.exit(1)

# ---------- emit engine ----------
def js(x): return json.dumps(x, ensure_ascii=False)
def lst(v): return [x for x in v.split(",") if x]

def defines_for(o):
    if "defines" in o["kv"]: return lst(o["kv"]["defines"])
    fams = []
    for m in lst(o["kv"].get("mains", "")):
        for f in lst(mains[m]["kv"].get("defines", "")):
            if f not in fams: fams.append(f)
    return fams

def engine(o):
    d = dict(id=o["id"], label=o["label"], meaning=o["meaning"], clause=o["clause"], short=o["short"])
    if o["cat"] == "genre": d["defines"] = lst(o["kv"].get("defines", ""))
    elif o["cat"] == "subgenre":
        d["mains"] = lst(o["kv"]["mains"]); d["defines"] = defines_for(o)
        if o["kv"].get("flagship"): d["flagship"] = True
    elif "fam" in o["kv"]: d["families"] = lst(o["kv"]["fam"])
    if "tags" in o["kv"]: d["tags"] = lst(o["kv"]["tags"])
    if "conflicts" in o["kv"]: d["conflicts"] = lst(o["kv"]["conflicts"])
    return "  " + js(d) + ","

cats = []
for o in opts:
    if o["cat"] not in cats: cats.append(o["cat"])
out = ["// Generated by scripts/catalogue/build.py from scripts/catalogue/*.txt. Do not edit by hand.",
       'import type { CategoryId } from "@sonora/blueprint";',
       'import type { CatalogueOption } from "./catalogue-types";', ""]
out.append("/** Sub-genre ids that predate the main/sub split, with the main genres they sit under. */")
out.append(f"export const EXISTING_SUB_MAINS: Readonly<Record<string, string[]>> = {js(existing_mains)};")
out.append("")
out.append("/** Options added per category (main genres, sub-genres, extended pools). */")
out.append("export const EXTRA_OPTIONS: Partial<Record<CategoryId, CatalogueOption[]>> = {")
for c in cats:
    out.append(f"  {c}: [")
    out += ["  " + engine(o) for o in opts if o["cat"] == c]
    out.append("  ] as CatalogueOption[],")
out.append("};")
CHECK = "--check" in sys.argv
drift = []
def emit_file(rel, text):
    path = ROOT / rel
    if CHECK:
        if not path.exists() or path.read_text(encoding="utf-8") != text: drift.append(rel)
    else:
        path.write_text(text, encoding="utf-8")
emit_file("packages/question-engine/src/catalogue-extra.ts", "\n".join(out) + "\n")

# ---------- emit i18n ----------
keep, lower, same = set(), set(), set()
o2 = ["// Generated by scripts/catalogue/build.py from scripts/catalogue/*.txt. Do not edit by hand.",
      'import type { OptionCopy, Tri } from "./types";', "",
      "/** Display copy for the main genres, sub-genres and extended option pools. */",
      "export const OPTIONS_C: Record<string, OptionCopy> = {"]
u2 = ["/** “When to choose it” sentence for the same options. */", "export const USES_C: Record<string, Tri> = {"]
for o in opts:
    t = o["tri"]; de_label = t["de"][0]
    first = de_label.lstrip("~").split(" ")[0].rstrip(",")
    if de_label.startswith("~"): lower.add(first)
    elif re.match(r"^\p{Lu}" if False else r"^[A-ZÄÖÜ]", first): keep.add(first)
    de_label = de_label.lstrip("~")
    for l in ("cs", "de"):
        if (de_label if l == "de" else t[l][0]) == o["label"]: same.add(o["label"])
    label = {"en": o["label"], "cs": t["cs"][0], "de": de_label}
    summary = {"en": t["en"][1], "cs": t["cs"][1], "de": t["de"][1]}
    use = {"en": t["en"][2], "cs": t["cs"][2], "de": t["de"][2]}
    o2.append(f"  {js(o['id'])}: {{ label: {js(label)}, summary: {js(summary)} }},")
    u2.append(f"  {js(o['id'])}: {js(use)},")
clash = keep & lower
_v = (ROOT / "packages/i18n/src/views.ts").read_text(encoding="utf-8") if (ROOT / "packages/i18n/src/views.ts").exists() else ""
def _set(name):
    m = re.search(name + r"[^=]*= new Set\(\[(.*?)\]\)", _v, re.S)
    return set(re.findall(r'"([^"]+)"', m.group(1))) if m else set()
clash |= (keep & _set("DE_LOWERCASE_FIRST")) | (lower & _set("DE_KEEP_CAPITALISED"))
if clash: print("German first words classified both ways:", sorted(clash)); sys.exit(1)
o2.append("};"); u2.append("};")
tail = ["", "/** German first words added by this copy: nouns and names keep their capital; adjectives may be lowercased in lists. */",
        f"export const DE_KEEP_C: readonly string[] = {js(sorted(keep))};",
        f"export const DE_LOWER_C: readonly string[] = {js(sorted(lower))};",
        "/** Labels that are international genre or instrument names and read the same in Czech or German. */",
        f"export const SAME_LABELS_C: readonly string[] = {js(sorted(same))};"]
emit_file("packages/i18n/src/options-c.ts", "\n".join(o2 + [""] + u2 + tail) + "\n")
if CHECK:
    if drift: print("Generated files are out of date; run python3 scripts/catalogue/build.py:", ", ".join(drift)); sys.exit(1)
    print("Generated catalogue files are in sync."); sys.exit(0)
print(f"{len(opts)} options in {len(cats)} categories; mains {len(mains)}; subs {len(subs)} + {len(existing_mains)} existing")
print("per main:", ", ".join(f"{m}={n}" for m, n in count.items()))
