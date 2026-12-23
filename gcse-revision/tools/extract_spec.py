"""Pull the numbered points and their flags out of an AQA science specification PDF.

    python3 -I tools/extract_spec.py SPEC.pdf OUT.json

Needs pdftotext (poppler). Writes only facts: reference numbers, AQA's short
headings, page numbers, tier and course flags, and skill references. AQA's own
content statements are not saved, and the PDF is not kept in this repository.
"""
import json
import re
import subprocess
import sys

HEADING = re.compile(r"^\s{0,6}(4\.\d+(?:\.\d+)*)\s+(\S.*?)\s*$")
FOOTER = re.compile(r"Visit aqa\.org\.uk|Version \d\.\d \d\d \w+ \d{4}")
HIGHER = re.compile(r"\(HT only\)|for the Higher Tier", re.I)
WHOLE_SECTION_HIGHER = re.compile(r"Throughout Section (4\.\d+\.\d+) Higher Tier")
SEPARATE = re.compile(r"\(chemistry only\)", re.I)
PRACTICAL = re.compile(r"Required practical (\d+):")
SKILL = re.compile(r"\b(WS|MS|AT)\s?((?:\d(?:\.\d)?[a-h]?)(?:\s*,?\s+\d(?:\.\d)?[a-h]?\b|,\d(?:\.\d)?[a-h]?\b)*)")


def clean_title(text):
    text = re.sub(r"\(chemistry only\)|\(HT only\)|\(common content with physics\)", "", text, flags=re.I)
    text = re.sub(r"dm\s*3", "dm³", text)
    return re.sub(r"\s+", " ", text).strip()


def skills(text):
    """'WS 4.3, 4' means 4.3 and 4.4: a bare number keeps the earlier major number."""
    found = set()
    for family, numbers in SKILL.findall(text):
        major = None
        for n in re.findall(r"\d(?:\.\d)?[a-h]?", numbers):
            if family == "WS":
                if "." in n:
                    major = n.split(".")[0]
                elif major:
                    n = f"{major}.{n}"
                else:
                    continue
            elif family == "MS" and not n[-1].isalpha():
                continue
            found.add(f"{family} {n}")
    return sorted(found)


def main(pdf, out):
    raw = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True, check=True).stdout
    version = re.search(r"Version (\d\.\d) (\d\d \w+ \d{4})", raw)
    pages = raw.split("\f")

    start = next(i for i, p in enumerate(pages) if re.search(r"^\s*4 Subject content\s*$", p, re.M) and "two column format" in p)
    end = next(i for i, p in enumerate(pages) if i > start and re.search(r"^\s*5 Scheme of assessment\s*$", p, re.M))

    lines = []
    for index in range(start, end):
        for line in pages[index].splitlines():
            if not FOOTER.search(line):
                lines.append((index + 1, line))

    heads = []
    for i, (page, line) in enumerate(lines):
        m = HEADING.match(line)
        if not m:
            continue
        ref, title = m.groups()
        depth = ref.count(".")
        j = i + 1
        # Long headings wrap. Topic titles (4.1) are followed by an overview, so leave those.
        while depth >= 2 and j < len(lines):
            nxt = lines[j][1].strip()
            if not nxt or nxt.startswith("Content") or HEADING.match(lines[j][1]):
                break
            title += " " + nxt
            j += 1
        heads.append({"ref": ref, "raw": title, "page": page, "from": j, "at": i})

    refs = [h["ref"] for h in heads]
    if len(refs) != len(set(refs)):
        raise SystemExit("A reference number appears twice: check the heading pattern.")

    by_ref = {h["ref"]: h for h in heads}
    leaves = [h for h in heads if not any(r.startswith(h["ref"] + ".") for r in refs)]
    points, practicals, section_rules = [], [], set()

    for h in leaves:
        k = heads.index(h)
        stop = heads[k + 1]["at"] if k + 1 < len(heads) else len(lines)
        body = "\n".join(line for _, line in lines[h["from"]:stop])
        for m in WHOLE_SECTION_HIGHER.finditer(body):
            section_rules.add(m.group(1))
        cut = PRACTICAL.search(body)
        if cut:
            box = body[cut.start():]
            practicals.append({
                "ref": f"RP{cut.group(1)}",
                "insideRef": h["ref"],
                "higher": "part" if HIGHER.search(box) else "none",
            })
            body = body[:cut.start()]

        parents = [by_ref[r] for r in (h["ref"].rsplit(".", n)[0] for n in range(1, h["ref"].count("."))) if r in by_ref]
        heading_text = " ".join([h["raw"], *(p["raw"] for p in parents)])

        def flag(pattern):
            return "all" if pattern.search(heading_text) else "part" if pattern.search(body) else "none"

        parts = h["ref"].split(".")
        section = ".".join(parts[:3]) if len(parts) == 4 else None
        points.append({
            "ref": h["ref"],
            "topicRef": ".".join(parts[:2]),
            "section": section and f"{section} {clean_title(by_ref[section]['raw'])}",
            "title": clean_title(h["raw"]),
            "page": h["page"],
            "higher": flag(HIGHER),
            "separateOnly": flag(SEPARATE),
            "skills": skills(body),
        })

    for p in points:
        if p["higher"] == "none" and any(p["ref"].startswith(s + ".") for s in section_rules):
            p["higher"] = "part"

    practical_pages = {}
    for index in range(end, len(pages)):
        for m in re.finditer(r"^\s*8\.2\.(\d) Required practical activity \d", pages[index], re.M):
            practical_pages[f"RP{m.group(1)}"] = index + 1
    chem_only = re.search(r"Practicals (\d) and (\d) are GCSE\s+Chemistry only", raw)
    for rp in practicals:
        rp["page"] = practical_pages[rp["ref"]]
        rp["separateOnly"] = "all" if chem_only and rp["ref"][2:] in chem_only.groups() else "none"

    skill_pages = {}
    ws_start = next(i for i, p in enumerate(pages) if re.search(r"^\s*3 Working scientifically\s*$", p, re.M) and "Development of scientific" in p)
    for index in range(ws_start, start):
        for m in re.finditer(r"^\s*(WS \d\.\d) ", pages[index], re.M):
            skill_pages.setdefault(m.group(1), index + 1)

    maths_page = next(i + 1 for i, p in enumerate(pages) if re.search(r"^\s*7 Mathematical requirements\s*$", p, re.M) and "Arithmetic" in p)
    maths, group = [], None
    for line in pages[maths_page - 1].splitlines():
        if m := re.match(r"^\s*([1-5])\s{2,}[A-Z]", line):
            group = m.group(1)
        elif group and (m := re.match(r"^\s*([a-h])\s{2,}[A-Z]", line)):
            maths.append(f"MS {group}{m.group(1)}")
    apparatus_page = next(i + 1 for i, p in enumerate(pages) if re.search(r"^\s*AT 1\s{2,}", p, re.M))
    apparatus = re.findall(r"^\s*(AT \d)\s{2,}", pages[apparatus_page - 1], re.M)
    apparatus_only = re.search(r"(AT \d) is chemistry only", pages[apparatus_page - 1])

    result = {
        "version": version.group(1),
        "versionDate": version.group(2),
        "topics": [{"ref": h["ref"], "title": h["raw"], "page": h["page"]} for h in heads if h["ref"].count(".") == 1],
        "points": points,
        "practicals": sorted(practicals, key=lambda r: r["ref"]),
        "workingScientifically": [{"ref": r, "page": p} for r, p in sorted(skill_pages.items())],
        "maths": maths,
        "mathsPage": maths_page,
        "apparatus": apparatus,
        "apparatusPage": apparatus_page,
        "apparatusChemistryOnly": apparatus_only.group(1),
    }
    with open(out, "w", encoding="utf8") as f:
        json.dump(result, f, indent=1, ensure_ascii=False)
    print(f"{len(result['topics'])} topics, {len(points)} points, {len(practicals)} practicals, {len(skill_pages)} working scientifically, {len(maths)} maths, {len(apparatus)} apparatus")


if __name__ == "__main__":
    main(*sys.argv[1:3])
