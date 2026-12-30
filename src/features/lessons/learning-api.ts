import { apiRequest } from '@/lib/api-client'

export type LessonSummary = {
  id: string
  title: string
  summary: string | null
  category: string | null
  series: string | null
  topic: string | null
  coverImageUrl: string | null
  scope: 'global' | 'church'
  churchId: string | null
  revisionId: string
  revisionNumber: number
  completedAt: string | null
}

export type LessonSection = { id: string; title: string; body: string; scriptureReferences: string[]; orderIndex: number }
export type LessonDetail = {
  lesson: Pick<LessonSummary, 'id' | 'title' | 'summary' | 'category' | 'series' | 'topic' | 'coverImageUrl' | 'scope' | 'churchId'> & {
    churchName?: string | null; publisherName?: string | null
  }
  revision: { id: string; number: number; sections: LessonSection[] }
  progress: { sectionId: string | null; completedAt: string | null } | null
  quiz: { id: string; churchId: string } | null
}

const path = (id: string) => `/api/lessons/${encodeURIComponent(id)}`

export const learningApi = {
  list: (offset = 0, signal?: AbortSignal) => apiRequest<{ lessons: LessonSummary[] }>('/api/lessons', { signal, query: { offset, limit: 20 } }),
  detail: (id: string, signal?: AbortSignal) => apiRequest<LessonDetail>(path(id), { signal }),
  savePosition: (id: string, revisionId: string, sectionId: string) =>
    apiRequest<{ progress: { sectionId: string } }>(`${path(id)}/progress`, { method: 'PUT', body: { revisionId, sectionId } }),
  complete: (id: string, revisionId: string) =>
    apiRequest<{ completedAt: string }>(`${path(id)}/complete`, { method: 'POST', body: { revisionId } }),
  history: (id: string) => apiRequest<{ history: Array<{ revisionId: string | null; completedAt: string }> }>(`${path(id)}/history`),
}
