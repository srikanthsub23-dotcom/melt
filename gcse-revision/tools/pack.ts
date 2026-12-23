import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { LearningItem } from '../src/model/items.ts'
import type { SpecPoint, SubjectPack } from '../src/model/subject.ts'

const root = join(import.meta.dirname, '..')
const subjects = join(root, 'data/subjects')
const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8'))

export interface LoadedPack {
  folder: string
  pack: SubjectPack
  points: SpecPoint[]
  items: LearningItem[]
}

export const reports = join(root, 'reports')

export function loadPacks(): LoadedPack[] {
  return readdirSync(subjects).map((folder) => {
    const dir = join(subjects, folder)
    const itemsDir = join(dir, 'items')
    const files = existsSync(itemsDir) ? readdirSync(itemsDir).filter((f) => f.endsWith('.json')) : []
    return {
      folder,
      pack: read<SubjectPack>(join(dir, 'pack.json')),
      points: read<SpecPoint[]>(join(dir, 'spec-points.json')),
      items: files.flatMap((f) => read<LearningItem[]>(join(itemsDir, f))),
    }
  })
}

/** Points that must have their own cards and questions. Skills are practised inside these. */
export const needsItems = (p: SpecPoint) => p.kind === 'content' || p.kind === 'practical'
