import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { apiRequest } from '@/lib/api-client'
import { LessonQuizPage } from './lesson-quiz-page'

vi.mock('@/lib/api-client', () => ({ apiRequest: vi.fn<() => void>() }))

it('opens a real linked quiz, records its answer, and shows the result', async () => {
  const request = vi.mocked(apiRequest)
  request.mockImplementation(async (path) => {
    if (path.endsWith('/attempts')) return { attempt: { id: 'attempt-1' }, questions: [
      { id: 'question-1', text: 'Which answer?', options: [{ id: 'option-1', text: 'First answer' }, { id: 'option-2', text: 'Second answer' }] },
    ] } as never
    if (path.endsWith('/answers')) return {} as never
    if (path.endsWith('/complete')) return { attempt: { percentage: 100, isPassed: true } } as never
    throw new Error('Unexpected quiz request')
  })
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/quizzes/church-1/quiz-1']}><Routes>
    <Route path="/quizzes/:churchId/:quizId" element={<LessonQuizPage />} />
    <Route path="/lessons" element={<p>Lessons</p>} />
  </Routes></MemoryRouter>)
  await user.click(screen.getByRole('button', { name: 'Start quiz' }))
  expect(await screen.findByRole('heading', { name: 'Which answer?' })).toBeInTheDocument()
  await user.click(screen.getByRole('radio', { name: 'First answer' }))
  await user.click(screen.getByRole('button', { name: 'Finish quiz' }))
  expect(await screen.findByText('Score: 100%')).toBeInTheDocument()
  expect(request).toHaveBeenCalledTimes(3)
})
