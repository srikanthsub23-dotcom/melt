/**
 * Subject packs: everything that is the same for every student.
 * A pack is JSON under data/subjects/<pack id>/. Adding a subject means adding
 * a folder, not code, so nothing in here may mention chemistry.
 */

/** 'all' = whole point is Higher only. 'part' = only some of it is; see higherParts. */
export type HigherFlag = 'none' | 'part' | 'all'

export interface SubjectPack {
  id: string
  subject: string
  board: string
  specCode: string
  /** null for subjects without tiers. */
  tier: 'higher' | 'foundation' | null
  specVersion: string
  specUrl: string
  subjectPageUrl: string
  pastPapersUrl: string
  /** Name of the version of the course that has extra content, e.g. "Chemistry only". */
  separateOnlyLabel: string | null
  papers: Paper[]
  topics: Topic[]
}

export interface Paper {
  id: string
  name: string
  topicRefs: string[]
  marks: number
  minutes: number
  /** Topics from the other paper whose ideas can still come up here. */
  alsoDrawsOn?: string[]
}

export interface Topic {
  ref: string
  title: string
  paperId: string
}

/**
 * 'key-ideas' and the three skill kinds run through every topic, so they are
 * practised inside topic questions rather than having cards of their own.
 */
export type SpecPointKind =
  | 'content'
  | 'practical'
  | 'key-ideas'
  | 'working-scientifically'
  | 'maths'
  | 'apparatus'

export interface SpecPoint {
  /** The board's own number, e.g. "4.1.1.1", "RP3", "WS 1.2", "MS 1a". Unique in a pack. */
  ref: string
  kind: SpecPointKind
  /** Null for skills that run through every topic. */
  topicRef: string | null
  /** The numbered heading this point sits under, for grouping on screen. */
  section: string | null
  /** The board's short heading, kept so a parent can match it to the PDF. */
  title: string
  /** What it means, in our own words. Never the board's wording. */
  summary: string
  higher: HigherFlag
  /** Our own short note on which part is Higher only. Required when higher is 'part'. */
  higherParts: string[]
  /** Not in the combined science course. */
  separateOnly: HigherFlag
  separateParts: string[]
  /** Printed page number in the specification PDF. */
  page: number
  /** Skills and practicals the board links to this point. */
  relatedRefs: string[]
}

/** Changes every year, so it lives in its own file and a parent can edit it in the app. */
export interface GradeBoundarySet {
  series: string
  tier: SubjectPack['tier']
  maxMarks: number
  /** grade -> lowest mark for that grade */
  boundaries: Record<string, number>
  /** Paper id -> grade -> mark out of that paper. Illustrative only, for a mock of one paper. */
  perPaperGuide?: Record<string, Record<string, number>>
  source: string
}

export interface PaceSuggestion {
  targetGrade: number
  daysPerWeek: number
  minutesPerDay: number
  /** Shown beside the number so nobody reads it as a research finding. */
  caveat: string
}
