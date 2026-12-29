import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { apiRequest } from '@/lib/api-client'
import { useDocumentTitle } from '@/lib/use-document-title'
import './lesson-reader-page.scss'

type QuizQuestion = { id: string; text: string; options: Array<{ id: string; text: string }> }
type Started = { attempt: { id: string }; questions: QuizQuestion[] }

export function LessonQuizPage() {
  const { churchId = '', quizId = '' } = useParams()
  const [started, setStarted] = useState<Started | null>(null)
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState('')
  const [result, setResult] = useState<{ percentage: number; isPassed: boolean | null } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  useDocumentTitle('Lesson quiz')
  const base = `/api/churches/${encodeURIComponent(churchId)}`
  const question = started?.questions[index]

  async function start() {
    if (busy) return
    setBusy(true); setError(null)
    try {
      const response = await apiRequest<Started>(`${base}/quizzes/${encodeURIComponent(quizId)}/attempts`, { method: 'POST' })
      setStarted(response); setIndex(0); setChoice('')
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not start this quiz.') }
    finally { setBusy(false) }
  }

  async function submit() {
    if (!started || !question || !choice || busy) return
    setBusy(true); setError(null)
    try {
      const attempt = `${base}/attempts/${encodeURIComponent(started.attempt.id)}`
      await apiRequest(`${attempt}/answers`, { method: 'POST', body: { questionId: question.id, selectedOptionId: choice } })
      if (index + 1 < started.questions.length) { setIndex(index + 1); setChoice('') }
      else {
        const response = await apiRequest<{ attempt: { percentage: number; isPassed: boolean | null } }>(`${attempt}/complete`, { method: 'POST' })
        setResult(response.attempt)
      }
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save your answer. Try again.') }
    finally { setBusy(false) }
  }

  return <main className="lesson-reader">
    <Link className="lesson-reader-back" to="/lessons">← All lessons</Link>
    <header className="lesson-reader-head"><h1>Lesson quiz</h1><p>Answer each question, then see your result.</p></header>
    {error && <p role="alert">{error}</p>}
    {result ? <section aria-label="Quiz result"><h2>Quiz complete</h2><p>Score: {result.percentage}%</p>
      <p>{result.isPassed === null ? 'Your result is saved.' : result.isPassed ? 'Passed' : 'Keep learning and try again.'}</p></section> :
      !started ? <Button disabled={busy} onClick={start}>{busy ? 'Starting…' : 'Start quiz'}</Button> : question ?
        <section className="lesson-reader-content">
          <p className="lesson-reader-step">Question {index + 1} of {started.questions.length}</p><h2>{question.text}</h2>
          <fieldset><legend className="visually-hidden">Choose an answer</legend>{question.options.map((option) =>
            <label key={option.id} className="lesson-quiz-choice"><input type="radio" name="answer" checked={choice === option.id}
              onChange={() => setChoice(option.id)} /> {option.text}</label>)}</fieldset>
          <div className="lesson-reader-actions"><Button disabled={!choice || busy} onClick={submit}>{busy ? 'Saving…' : index + 1 === started.questions.length ? 'Finish quiz' : 'Next question'}</Button></div>
        </section> : <p role="alert">This quiz has no questions available.</p>}
  </main>
}
