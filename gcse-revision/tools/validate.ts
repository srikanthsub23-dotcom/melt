/** Checks that every subject pack is complete and consistent. Exits 1 if not. */
import { loadPacks } from './pack.ts'

const problems: string[] = []

for (const { folder, pack, points, items } of loadPacks()) {
  const bad = (message: string) => problems.push(`${folder}: ${message}`)
  const refs = new Set(points.map((p) => p.ref))
  const topics = new Set(pack.topics.map((t) => t.ref))

  if (refs.size !== points.length) bad('a reference number is used twice')
  for (const topic of pack.topics) {
    const papers = pack.papers.filter((p) => p.topicRefs.includes(topic.ref))
    if (papers.length !== 1 || papers[0].id !== topic.paperId) bad(`topic ${topic.ref} is not on exactly one paper`)
    if (!points.some((p) => p.topicRef === topic.ref && p.kind === 'content')) bad(`topic ${topic.ref} has no points`)
  }
  for (const p of points) {
    if (!p.summary || !p.title || !(p.page > 0)) bad(`${p.ref} is missing a title, description or page`)
    if (p.topicRef && !topics.has(p.topicRef)) bad(`${p.ref} belongs to unknown topic ${p.topicRef}`)
    if (p.kind === 'content' && !p.ref.startsWith(`${p.topicRef}.`)) bad(`${p.ref} is filed under topic ${p.topicRef}`)
    if ((p.higher === 'part') !== p.higherParts.length > 0) bad(`${p.ref} does not say which part is Higher only`)
    for (const r of p.relatedRefs) if (!refs.has(r)) bad(`${p.ref} links to ${r}, which does not exist`)
  }

  const itemIds = new Set<string>()
  for (const item of items) {
    if (itemIds.has(item.id)) bad(`item ${item.id} appears twice`)
    itemIds.add(item.id)
    for (const r of item.specRefs) if (!refs.has(r)) bad(`item ${item.id} points at ${r}, which does not exist`)
  }
  console.log(`${folder}: ${points.length} points, ${items.length} items`)
}

for (const p of problems) console.error(`PROBLEM ${p}`)
console.log(problems.length ? `${problems.length} problems` : 'All packs are consistent.')
process.exitCode = problems.length ? 1 : 0
