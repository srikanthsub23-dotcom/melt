/**
 * Everything that belongs to one family. Local storage first, Supabase later,
 * same shapes in both.
 *
 * Attempts are only ever added, never edited. Ratings, due dates, XP and streaks
 * are all worked out from them, so a phone and a laptop that were both offline
 * merge by putting the two lists together.
 */

export type Id = string
/** ISO timestamp, UTC. */
export type Timestamp = string
/** yyyy-mm-dd in the student's own time zone. "Two separate days" is judged on this. */
export type LocalDay = string

export interface Student {
  id: Id
  familyId: Id
  /** The only thing we hold that names them. The form warns against using a real name. */
  nickname: string
  avatarId: string
  themeId: string
  createdAt: Timestamp
  // The PIN hash is in a server-only table and is never sent to the browser.
}

export interface Enrolment {
  studentId: Id
  packId: string
  targetGrade: number
  studyDaysPerWeek: number
  minutesPerDay: number
}

export interface Exam {
  id: Id
  studentId: Id
  packId: string
  name: string
  date: LocalDay
  kind: 'internal' | 'mock' | 'final'
  /** Ticked spec points. Ticking a topic adds every point in it. */
  specRefs: string[]
}

export type MistakeReason = 'didnt-know' | 'misread' | 'maths-slip' | 'wording'

export interface Attempt {
  id: Id
  studentId: Id
  packId: string
  itemId: string
  itemVersion: number
  specRefs: string[]
  at: Timestamp
  day: LocalDay
  mode: 'diagnostic' | 'session' | 'bonus' | 'challenge' | 'boss' | 'mock'
  /** 0 to 1. Written answers use marks gained / marks available. */
  score: number
  seconds: number
  response: string
  markPointsHit?: string[]
  markedBy: MarkerId
}

/** Added after a wrong answer; the reason can be filled in later. */
export interface MistakeTag {
  attemptId: Id
  studentId: Id
  reason: MistakeReason
  at: Timestamp
}

export interface MockResult {
  id: Id
  studentId: Id
  packId: string
  paperId: string
  name: string
  day: LocalDay
  timed: boolean
  minutesTaken: number
  questions: { label: string; specRefs: string[]; marks: number; outOf: number }[]
}

export interface ContentCheck {
  familyId: Id
  itemId: string
  itemVersion: number
  checkedAt: Timestamp
}

export interface ContentReport {
  id: Id
  familyId: Id
  studentId: Id | null
  itemId: string
  itemVersion: number
  note: string
  at: Timestamp
  resolvedAt: Timestamp | null
}

/** Worked out from attempts, never stored as the truth. */
export type Rating = 'grey' | 'red' | 'amber' | 'green'

export interface PointState {
  specRef: string
  rating: Rating
  correctDays: LocalDay[]
  dueOn: LocalDay | null
  /** Position in the spacing ladder. */
  step: number
}

// Marking: one interface, so an AI marker can replace self-marking without
// touching any screen. An AI marker must call our own server function; the key
// never reaches the browser.

export type MarkerId = 'auto' | 'self' | 'ai'

export interface MarkRequest {
  itemId: string
  itemVersion: number
  answer: string
  /** Filled in by the student when self-marking. */
  tickedMarkPoints?: string[]
}

export interface MarkResult {
  markedBy: MarkerId
  marks: number
  outOf: number
  markPointsHit: string[]
  feedback?: string
}

export interface Marker {
  readonly id: MarkerId
  mark(request: MarkRequest): Promise<MarkResult>
}
