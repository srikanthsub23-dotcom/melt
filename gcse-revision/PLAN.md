# Plan

## What we are building

A phone-first revision app. The student does a short daily session, one question per screen, and each session has a clear end. Every numbered point in the exam board's specification has its own cards, questions and rating, so gaps are always visible. The home screen shows real progress, and a parent has a calmer view of the same data.

## Order of work

The January exams are close, so stage 5 comes before stage 4, as the brief allows.

1. Plan, data model and spec checklist. **Done.**
2. Three clickable designs: home screen and one question card.
3. Working app for topic 4.1 in the chosen design.
4. (was 5) Content for the January topics, one at a time.
5. (was 4) Login, sync, parent view, exam dates and planner.
6. All remaining topics, until the coverage report shows no gaps.
7. Collection, boss battles, themes, mock mode and the final design pass.

Until login exists, progress lives in one browser on one device. Stage 3 therefore includes an export and import button, so nothing is lost when sync arrives.

## Tools

The suggested stack is right: React, TypeScript and Vite, Supabase, Cloudflare Pages. Two additions:

- **The app keeps its own copy of everything and syncs when it can.** If Supabase pauses the free project, revision carries on and catches up later.
- **A parent signs in once on each device, and the student then picks a profile and types a PIN.** A short PIN alone is too weak to protect an account on the open internet. This way it only separates people who share a device.

## Data model

```
Subject pack (files, same for everyone)       Family (private, one per parent)
  pack.json          papers and topics          Student   nickname and avatar only
  spec-points.json   every numbered point       Enrolment target grade, days, minutes
  items/4.1.json     cards and questions        Exam      name, date, ticked points
  grade-boundaries.json                         Attempt   every answer, never edited
  pace.json                                     MistakeTag, MockResult
                                                ContentCheck, ContentReport
```

Adding a subject means adding a folder under `data/subjects/`. Definitions are in `src/model/`.

- **Ratings, due dates, XP and streaks are worked out from the list of answers**, not stored. A phone and a laptop can both be offline and still agree afterwards.
- **"Checked" belongs to one version of a question.** Editing the question makes it unchecked again.
- **Marking sits behind one interface** (`Marker`). Self-marking comes first; an AI marker can be added later on the server.

## Learning rules to start with

These are design choices, not research findings, and are easy to change.

| Rating | Rule |
|---|---|
| Grey | No answers yet |
| Red | Under half right in the last five answers |
| Amber | Anything between red and green |
| Green | At least 80% in the last five, the latest one right, and right answers on two or more separate days |

A wrong answer comes back later in the same session and again the next day. Right answers return after 1, 3, 7, 16 and then 35 days. Gaps shorten before an exam so every ticked point comes back at least once.

## What the specification says that affects the plan

- The current version is 1.1, dated 4 October 2019, although the file name says 2016.
- There are 124 numbered points in topics 4.1 to 4.10, plus 8 required practicals. At one card, five quick questions and one written question each, that is at least 924 items.
- Fifteen points are only partly Higher tier. Section 4.4.3 has one Higher sentence covering four of its points, which is easy to miss.
- Paper 2 can use ideas from topics 4.1 to 4.3, so those stay in the mix all year.
- A short section 4.11, Key ideas, repeats the main themes. It is listed but needs no cards of its own.

## Not decided yet

- Which topics are in the January exam, and the date.
- Whether this app moves to its own repository. For now it is a separate folder beside the Melt site and shares nothing with it.
- Sign-up stays closed to other families until the UK GDPR and Children's Code review is done.
