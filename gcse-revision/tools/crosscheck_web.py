"""Compare the PDF extract with the web version of the same specification.

    python3 -I tools/crosscheck_web.py EXTRACT.json OUT.json TOPIC_PAGE.html...

The two are parsed separately. Any difference in reference numbers, headings or
flags stops the run. Skill references are joined, because the PDF's two-column
layout sometimes breaks a list across lines.
"""
import html
import json
import re
import sys

import importlib.util
import pathlib

here = pathlib.Path(__file__).resolve().parent
module = importlib.util.spec_from_file_location("extract_spec", here / "extract_spec.py")
pdf = importlib.util.module_from_spec(module)
module.loader.exec_module(pdf)


def page_text(path):
    s = open(path, encoding="utf8").read()
    s = re.sub(r"<script.*?</script>|<style.*?</style>", "", s, flags=re.S)
    main = re.search(r"<main.*?</main>", s, flags=re.S)
    s = re.sub(r"</?(?:sub|sup|strong|em|b|i|span)\b[^>]*>", "", main.group(0) if main else s)
    lines = [l.strip() for l in html.unescape(re.sub(r"<[^>]+>", "\n", s)).split("\n")]
    return [l for l in lines if l]


def norm(title):
    return re.sub(r"[^a-z0-9]", "", title.lower().replace("³", "3"))


def main(extract, out, *pages):
    data = json.load(open(extract, encoding="utf8"))
    found, titles, bodies = [], {}, {}
    for path in pages:
        ref = None
        lines = page_text(path)
        for i, line in enumerate(lines):
            m = re.fullmatch(r"(4\.\d+(?:\.\d+)*)", line)
            if m and i + 1 < len(lines):
                ref = m.group(1)
                found.append(ref)
                titles[ref], bodies[ref] = lines[i + 1], []
            elif re.fullmatch(r"[45]\.\d+\s+.*", line):
                ref = None if bodies else ref  # next/previous links at the foot of the page
            elif ref:
                bodies[ref].append(line)

    leaves = [r for r in found if not any(o.startswith(r + ".") for o in found)]
    rules = {m.group(1) for r in leaves for m in pdf.WHOLE_SECTION_HIGHER.finditer(" ".join(bodies[r]))}
    problems = []
    wanted = [p["ref"] for p in data["points"]]
    if leaves != wanted:
        problems.append(f"points differ: only PDF {sorted(set(wanted) - set(leaves))}, only web {sorted(set(leaves) - set(wanted))}")

    added = 0
    for p in data["points"]:
        ref = p["ref"]
        if ref not in titles:
            continue
        if norm(pdf.clean_title(titles[ref])) != norm(p["title"]):
            problems.append(f"{ref} heading: PDF {p['title']!r}, web {titles[ref]!r}")
        body = "\n".join(bodies[ref])
        cut = pdf.PRACTICAL.search(body)
        body = body[:cut.start()] if cut else body
        section = ".".join(ref.split(".")[:3])
        heading = titles[ref] + " " + titles.get(section, "")
        for key, pattern in (("higher", pdf.HIGHER), ("separateOnly", pdf.SEPARATE)):
            web = "all" if pattern.search(heading) else "part" if pattern.search(body) else "none"
            if key == "higher" and web == "none" and section in rules:
                web = "part"
            if web != p[key]:
                problems.append(f"{ref} {key}: PDF {p[key]}, web {web}")
        both = sorted(set(p["skills"]) | set(pdf.skills(body)))
        added += len(both) - len(p["skills"])
        p["skills"] = both

    for line in problems:
        print("DIFFERENT", line)
    if problems:
        raise SystemExit(1)
    json.dump(data, open(out, "w", encoding="utf8"), indent=1, ensure_ascii=False)
    print(f"PDF and web agree on all {len(wanted)} points, headings and flags. {added} skill references added from the web copy.")


if __name__ == "__main__":
    main(*sys.argv[1:])
