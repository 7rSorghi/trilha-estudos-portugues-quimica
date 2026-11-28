export type Subject = 'portugues' | 'quimica'

export type LessonSection = {
  heading: string
  paragraphs: string[]
  bullets?: string[]
}

export type Lesson = {
  id: string
  title: string
  intro: string
  sections: LessonSection[]
  example: { prompt: string; steps: string[]; answer: string }
  attention: string
  commonError: string
  recap: string
  source: string[]
  complement?: string
}

export type Module = {
  id: string
  subject: Subject
  title: string
  subtitle: string
  level: 'Iniciante' | 'Intermediário' | 'Avançado'
  lessonIds: string[]
  map: { root: string; branches: { title: string; items: string[] }[] }
  reference: { title: string; headers: string[]; rows: string[][] }
  quickReview?: string[]
  note?: string
}

export type Question = {
  id: string
  moduleId: string
  kind: 'choice' | 'truefalse' | 'text' | 'fill'
  difficulty: 'Fácil' | 'Médio' | 'Difícil'
  stem: string
  choices?: string[]
  answer: string
  explanation: string
  steps?: string[]
  distractors?: Record<string, string>
}

export type Flashcard = { id: string; moduleId: string; front: string; back: string }

export const isQuestionCorrect = (question: Question, raw: string) => {
  const normalize = (value: string) => value.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g, '').replace(/[−–]/g,'-').replace(/[₀-₉]/g, (digit) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(digit))).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,(digit)=>String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(digit)))
  const accepted = question.answer.split('|').map(normalize)
  return accepted.includes(normalize(raw))
}
