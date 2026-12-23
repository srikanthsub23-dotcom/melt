"""Join the checked extract to our own descriptions and write the subject pack.

    python3 -I tools/build_spec.py EXTRACT.json data/subjects/aqa-chemistry-8462
"""
import json
import pathlib
import re
import sys


def read_summaries(path):
    out = {}
    for number, line in enumerate(path.read_text(encoding="utf8").splitlines(), 1):
        if not line.strip() or line.startswith("#"):
            continue
        ref, text, *higher = [part.strip() for part in line.split(" | ")]
        if ref in out:
            raise SystemExit(f"{path.name}:{number} {ref} is described twice")
        tidy = lambda s: re.sub(r"dm3\b", "dm³", re.sub(r"cm3\b", "cm³", s)).replace("10^23", "10²³")
        out[ref] = tidy(text), [tidy(h.removeprefix("HT:").strip()) for h in higher]
    return out


def main(extract, folder):
    folder = pathlib.Path(folder)
    data = json.load(open(extract, encoding="utf8"))
    text = read_summaries(folder / "summaries.txt")
    inside = {}
    for rp in data["practicals"]:
        inside.setdefault(rp["insideRef"], []).append(rp["ref"])

    points = []

    def add(ref, kind, title, page, topic=None, section=None, higher="none", separate="none", related=()):
        if ref not in text:
            raise SystemExit(f"{ref} has no description")
        summary, higher_parts = text.pop(ref)
        if (higher == "part") != bool(higher_parts):
            raise SystemExit(f"{ref} is flagged {higher!r} for Higher but its description says otherwise")
        points.append({
            "ref": ref, "kind": kind, "topicRef": topic, "section": section, "title": title, "summary": summary,
            "higher": higher, "higherParts": higher_parts, "separateOnly": separate, "separateParts": [],
            "page": page, "relatedRefs": sorted(related),
        })

    for p in data["points"]:
        key_ideas = p["ref"] == "4.11"
        add(p["ref"], "key-ideas" if key_ideas else "content", p["title"], p["page"],
            None if key_ideas else p["topicRef"], p["section"], p["higher"], p["separateOnly"],
            [*p["skills"], *inside.get(p["ref"], [])])
    for rp in data["practicals"]:
        add(rp["ref"], "practical", f"Required practical {rp['ref'][2:]}", rp["page"],
            ".".join(rp["insideRef"].split(".")[:2]), None, rp["higher"], rp["separateOnly"], [rp["insideRef"]])
    for ws in data["workingScientifically"]:
        add(ws["ref"], "working-scientifically", ws["ref"], ws["page"])
    for ref in data["maths"]:
        add(ref, "maths", ref, data["mathsPage"])
    for ref in data["apparatus"]:
        add(ref, "apparatus", ref, data["apparatusPage"], separate="all" if ref == data["apparatusChemistryOnly"] else "none")
    if text:
        raise SystemExit(f"Descriptions with no matching point in the specification: {sorted(text)}")

    pack = {
        "id": "aqa-chemistry-8462-higher",
        "subject": "Chemistry", "board": "AQA", "specCode": "8462", "tier": "higher",
        "specVersion": f"{data['version']}, {data['versionDate']}",
        "specUrl": "https://filestore.aqa.org.uk/resources/chemistry/specifications/AQA-8462-SP-2016.PDF",
        "subjectPageUrl": "https://www.aqa.org.uk/subjects/chemistry/gcse/chemistry-8462/specification",
        "pastPapersUrl": "https://www.aqa.org.uk/subjects/chemistry/gcse/chemistry-8462/assessment-resources",
        "separateOnlyLabel": "Chemistry only",
        "papers": [
            {"id": "paper-1", "name": "Paper 1", "topicRefs": [f"4.{n}" for n in range(1, 6)], "marks": 100, "minutes": 105},
            {"id": "paper-2", "name": "Paper 2", "topicRefs": [f"4.{n}" for n in range(6, 11)], "marks": 100, "minutes": 105,
             "alsoDrawsOn": ["4.1", "4.2", "4.3"]},
        ],
        "topics": [{"ref": t["ref"], "title": t["title"], "paperId": "paper-1" if int(t["ref"][2:]) <= 5 else "paper-2"}
                   for t in data["topics"] if t["ref"] != "4.11"],
    }
    for name, value in (("pack.json", pack), ("spec-points.json", points)):
        (folder / name).write_text(json.dumps(value, indent=1, ensure_ascii=False) + "\n", encoding="utf8")
    print(f"{len(points)} points written")


if __name__ == "__main__":
    main(*sys.argv[1:3])
