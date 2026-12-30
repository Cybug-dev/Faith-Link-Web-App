import { apiRequest } from '@/lib/api-client'
import type { LessonSection } from '@/features/lessons/learning-api'

export type ChurchLesson = {
  id: string
  title: string
  slug: string
  summary: string | null
  status: 'draft' | 'published' | 'archived'
  isCompleted: boolean
}

export type ChurchRevision = { id: string; number: number; title: string; summary: string | null; sections: LessonSection[] }
export type ChurchLessonDetail = {
  lesson: ChurchLesson
  draftRevision: ChurchRevision | null
  publishedRevision: ChurchRevision | null
}

const base = (churchId: string) => `/api/churches/${encodeURIComponent(churchId)}/lessons`
const one = (churchId: string, lessonId: string) => `${base(churchId)}/${encodeURIComponent(lessonId)}`

export const churchLessonApi = {
  list: (churchId: string) => apiRequest<{ lessons: ChurchLesson[] }>(base(churchId)),
  detail: (churchId: string, lessonId: string) => apiRequest<ChurchLessonDetail>(one(churchId, lessonId)),
  create: (churchId: string, title: string, slug: string, summary: string, sections: LessonSection[]) =>
    apiRequest<{ lesson: ChurchLesson }>(base(churchId), { method: 'POST',
      body: { title, slug, summary, sections, content: '', status: 'draft' } }),
  update: (churchId: string, lessonId: string, input: { title?: string; summary?: string; sections?: LessonSection[]; status?: ChurchLesson['status'] }) =>
    apiRequest<{ lesson: ChurchLesson }>(one(churchId, lessonId), { method: 'PUT', body: input }),
  importDocument: (churchId: string, lessonId: string, file: File) => {
    const body = new FormData()
    body.append('file', file)
    return apiRequest<{ sections: LessonSection[]; document: { id: string; originalName: string } }>(`${one(churchId, lessonId)}/documents`,
      { method: 'POST', body })
  },
  documents: (churchId: string, lessonId: string) =>
    apiRequest<{ documents: Array<{ id: string; originalName: string; revisionStatus: string }> }>(`${one(churchId, lessonId)}/documents`),
  download: (churchId: string, lessonId: string, documentId: string) =>
    apiRequest<{ url: string }>(`${one(churchId, lessonId)}/documents/${encodeURIComponent(documentId)}/download`),
}
