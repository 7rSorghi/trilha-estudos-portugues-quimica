import { useEffect, useState } from 'react'

export type Preferences = { theme: 'light' | 'dark'; subject: 'portugues' | 'quimica'; focus: boolean }
export type Attempt = { id: string; sessionId: string; questionId: string; moduleId: string; subject: 'portugues' | 'quimica'; correct: boolean; answer: string; at: string }
export type SimulationResult = { id: string; title: string; subjectLabel: string; correct: number; total: number; elapsedSeconds: number; moduleScores: Record<string, { correct: number; total: number }>; questionIds: string[]; at: string }
export type CardProgress = { level: number; dueAt: string; seen: number }
export type StudySession = { id: string; subject: 'portugues' | 'quimica'; minutes: number; at: string }

const VERSION = 1
const KEYS = {
  preferences: 'trilha.preferences.v1',
  completed: 'trilha.lessons.v1',
  started: 'trilha.started.v1',
  attempts: 'trilha.attempts.v1',
  simulations: 'trilha.simulations.v1',
  cards: 'trilha.flashcards.v1',
  notes: 'trilha.notes.v1',
  favorites: 'trilha.favorites.v1',
  sessions: 'trilha.sessions.v1',
}

function readValue<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as { version?: number; value?: T }
    if (parsed.version === VERSION && parsed.value !== undefined) return parsed.value
    return fallback
  } catch {
    return fallback
  }
}

export function useStoredState<T>(name: keyof typeof KEYS, fallback: T) {
  const key = KEYS[name]
  const [value, setValue] = useState<T>(() => readValue(key, fallback))
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify({ version: VERSION, value })) } catch { /* storage can be unavailable in private browsing */ }
  }, [key, value])
  return [value, setValue] as const
}

export function clearStoredData() {
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key))
}

export const isoNow = () => new Date().toISOString()
export const randomId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

