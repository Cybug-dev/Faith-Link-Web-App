import { screen, within } from '@testing-library/react'
import { fakeSession } from '@/test/fake-auth-client'
import { LAZY_ROUTE } from '@/test/lazy-route'
import { renderRoute } from '@/test/render-route'
import { learningApi, type LessonDetail, type LessonSummary } from './learning-api'

vi.mock('./learning-api', () => ({ learningApi: {
  list: vi.fn<() => void>(), detail: vi.fn<() => void>(), savePosition: vi.fn<() => void>(), complete: vi.fn<() => void>(), history: vi.fn<() => void>(),
} }))

const lesson: LessonSummary = {
  id: '58d35bf5-b7ca-4b6e-aa1a-b58894873117', title: 'Faith and courage', summary: 'A study of trust',
  category: 'Life Lessons', series: 'Growing in faith', topic: 'Faith', coverImageUrl: null,
  scope: 'church', churchId: '7a063bfa-4630-463a-906f-3ed4109cf6de',
  revisionId: '23a6e499-7331-4715-a003-8645cde991af', revisionNumber: 1, completedAt: null,
}
const detail: LessonDetail = {
  lesson: { ...lesson, churchName: 'Grace Chapel', publisherName: 'Pastor Ada' }, revision: { id: lesson.revisionId, number: 1, sections: [
    { id: 'f5eed70e-3821-4961-a802-a1c484a8aa0f', title: 'Begin', body: 'First paragraph', scriptureReferences: ['Psalm 1:1 (KJV)'], orderIndex: 0 },
    { id: '1375702c-ea5c-436c-b21c-b36c4fa003db', title: 'Continue', body: 'Second paragraph', scriptureReferences: [], orderIndex: 1 },
  ] }, progress: { sectionId: '1375702c-ea5c-436c-b21c-b36c4fa003db', completedAt: null },
  quiz: { id: '0d4f6219-f21c-45a0-bddc-26293e3621aa', churchId: lesson.churchId! },
}

describe('real Bible lessons', () => {
  beforeAll(() => Promise.all([import('@/features/app-shell/app-shell'), import('./lessons-page'), import('./lesson-reader-page')]), 60000)
  beforeEach(() => {
    fakeSession.signIn()
    vi.mocked(learningApi.list).mockResolvedValue({ lessons: [lesson] })
    vi.mocked(learningApi.detail).mockResolvedValue(detail)
    vi.mocked(learningApi.savePosition).mockResolvedValue({ progress: { sectionId: detail.revision.sections[0]!.id } })
    vi.mocked(learningApi.complete).mockResolvedValue({ completedAt: '2026-12-29T10:00:00.000Z' })
  })
  afterEach(() => vi.clearAllMocks())

  it('loads a real lesson and filters by backend category', async () => {
    const { user } = renderRoute('/lessons')
    await screen.findByRole('heading', { level: 1, name: 'Bible Learning' }, LAZY_ROUTE)
    expect(await screen.findByRole('link', { name: /Faith and courage/ })).toHaveAttribute('href', `/lessons/${lesson.id}`)
    expect(learningApi.list).toHaveBeenCalled()
    const category = within(screen.getByRole('group', { name: 'Category' })).getByRole('button', { name: 'Life Lessons' })
    await user.click(category)
    expect(category).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows a network error and retries without sample content', async () => {
    vi.mocked(learningApi.list).mockRejectedValueOnce(new Error('Network unavailable'))
    const { user } = renderRoute('/lessons')
    expect(await screen.findByRole('alert')).toHaveTextContent('Network unavailable')
    expect(screen.queryByText('Faith and courage')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('link', { name: /Faith and courage/ })).toBeInTheDocument()
  })

  it('resumes the saved section, completes once, and links to its real quiz', async () => {
    const { user } = renderRoute(`/lessons/${lesson.id}`)
    expect(await screen.findByRole('heading', { name: 'Continue' }, LAZY_ROUTE)).toBeInTheDocument()
    expect(screen.getByText(/Grace Chapel · Published by Pastor Ada · Revision 1/)).toBeInTheDocument()
    expect(screen.getByText('Section 2 of 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Complete lesson' }))
    expect(await screen.findByRole('button', { name: 'Completed' })).toBeDisabled()
    expect(learningApi.complete).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('link', { name: /Continue to quiz/ })).toHaveAttribute('href', `/quizzes/${lesson.churchId}/${detail.quiz!.id}`)
  })
})
