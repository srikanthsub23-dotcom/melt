/** Learning items: what a student sees. Stored as JSON, one file per topic. */

interface ItemBase {
  id: string
  /** Bump on any edit. A parent's "checked" tick applies to one version only. */
  version: number
  /** First ref is the point this item is counted under; the rest are also practised by it. */
  specRefs: [string, ...string[]]
  higherOnly: boolean
  /** Path to one of our own SVGs, plus alt text. */
  diagram?: { src: string; alt: string }
}

export interface LearnCard extends ItemBase {
  type: 'learn'
  heading: string
  body: string
}

interface QuickBase extends ItemBase {
  prompt: string
  /** Shown after answering, right or wrong. */
  explanation: string
  /** 1 easy, 2 standard, 3 grade 8-9 */
  difficulty: 1 | 2 | 3
}

export interface ChoiceQuestion extends QuickBase {
  type: 'choice'
  /** "why" says which misconception a wrong option catches. */
  options: { text: string; correct: boolean; why?: string }[]
}

export interface GapQuestion extends QuickBase {
  type: 'gap'
  /** Text with {0}, {1} ... where the gaps go. */
  text: string
  gaps: { accept: string[]; bank?: string[] }[]
}

export interface MatchQuestion extends QuickBase {
  type: 'match'
  pairs: { left: string; right: string }[]
}

export interface OrderQuestion extends QuickBase {
  type: 'order'
  /** In the correct order; shuffled on screen. */
  steps: string[]
}

export interface BalanceQuestion extends QuickBase {
  type: 'balance'
  /** The content checker recounts the atoms on both sides. */
  left: { formula: string; coefficient: number }[]
  right: { formula: string; coefficient: number }[]
}

export interface CalculationQuestion extends QuickBase {
  type: 'calculation'
  given: Record<string, number>
  /** Arithmetic on the "given" names. The content checker works it out and compares it with "answer". */
  formula: string
  answer: number
  unit: string
  /** Absolute tolerance. */
  tolerance: number
  significantFigures?: number
  working: string[]
}

export type QuickQuestion =
  | ChoiceQuestion
  | GapQuestion
  | MatchQuestion
  | OrderQuestion
  | BalanceQuestion
  | CalculationQuestion

export interface MarkPoint {
  id: string
  text: string
  marks: number
  /** Other wordings that also earn it. */
  accept?: string[]
}

export interface WrittenQuestion extends ItemBase {
  type: 'written'
  prompt: string
  commandWord: string
  maxMarks: number
  markPoints: MarkPoint[]
  /** Statements that earn nothing, e.g. "covalent bonds break". */
  noCredit: string[]
  /** 6-mark questions are marked by level, with markPoints as the likely content. */
  levels?: { level: 1 | 2 | 3; marks: [number, number]; descriptor: string }[]
  modelAnswer: string
}

export type LearningItem = LearnCard | QuickQuestion | WrittenQuestion
