/** Writes reports/coverage-<pack>.md: cards and questions for every spec point. */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { loadPacks, needsItems, reports } from './pack.ts'

const TARGET = { cards: 1, quick: 5, written: 1 }

for (const { folder, pack, points, items } of loadPacks()) {
  const rows = points.filter(needsItems).map((point) => {
    const mine = items.filter((i) => i.specRefs[0] === point.ref)
    const cards = mine.filter((i) => i.type === 'learn').length
    const written = mine.filter((i) => i.type === 'written').length
    const quick = mine.length - cards - written
    const done = cards >= TARGET.cards && quick >= TARGET.quick && written >= TARGET.written
    return { point, cards, quick, written, status: mine.length === 0 ? 'EMPTY' : done ? 'Complete' : 'Partly done' }
  })
  const count = (list: typeof rows, status: string) => list.filter((r) => r.status === status).length

  const out = [
    `# Coverage: ${pack.board} ${pack.subject} ${pack.specCode}`,
    '',
    `Each point needs at least ${TARGET.cards} card, ${TARGET.quick} quick questions and ${TARGET.written} written question. An item counts only for the first point it lists.`,
    '',
    `**${count(rows, 'EMPTY')} of ${rows.length} points are empty.** ${count(rows, 'Partly done')} partly done, ${count(rows, 'Complete')} complete.`,
    '',
    '| Topic | Points | Empty | Partly done | Complete |',
    '|---|--:|--:|--:|--:|',
    ...pack.topics.map((t) => {
      const own = rows.filter((r) => r.point.topicRef === t.ref)
      return `| ${t.ref} ${t.title} | ${own.length} | ${count(own, 'EMPTY')} | ${count(own, 'Partly done')} | ${count(own, 'Complete')} |`
    }),
  ]
  for (const t of pack.topics) {
    out.push('', `## ${t.ref} ${t.title}`, '', '| Point | | Cards | Quick | Written | Status |', '|---|---|--:|--:|--:|---|')
    for (const r of rows.filter((r) => r.point.topicRef === t.ref)) {
      out.push(`| ${r.point.ref} | ${r.point.title} | ${r.cards} | ${r.quick} | ${r.written} | ${r.status === 'EMPTY' ? '**EMPTY**' : r.status} |`)
    }
  }
  writeFileSync(join(reports, `coverage-${folder}.md`), out.join('\n') + '\n')
  console.log(`${folder}: ${count(rows, 'EMPTY')} of ${rows.length} points empty`)
}
