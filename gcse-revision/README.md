# GCSE revision app

Stage 1: the plan, the data model and the specification checklist. There is no app to run yet.

- `PLAN.md`: what we are building and in what order
- `reports/checklist-aqa-chemistry-8462.html`: open in a browser and tick off against the AQA PDF
- `reports/coverage-aqa-chemistry-8462.md`: cards and questions for each point (all empty at this stage)
- `data/subjects/`: one folder for each subject

## Commands

Needs Node 22.18 or newer. Nothing to install.

```
npm run check       # is every subject complete and consistent?
npm run coverage    # rebuild the coverage report
npm run checklist   # rebuild the checklist page
```

## Rebuild the specification data

Needs Python 3 and `pdftotext`. AQA's PDF and web pages are not stored here, because they are AQA's copyright.

```
python3 -I tools/extract_spec.py SPEC.pdf extract.json
python3 -I tools/crosscheck_web.py extract.json checked.json TOPIC_PAGES.html...
python3 -I tools/build_spec.py checked.json data/subjects/aqa-chemistry-8462
```

The second step compares the PDF with the web version of the specification and stops if they disagree. The third stops if any point has no description.
