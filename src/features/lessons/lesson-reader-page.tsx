import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { useDocumentTitle } from '@/lib/use-document-title'
import { learningApi, type LessonDetail } from './learning-api'
import './lesson-reader-page.scss'

export function LessonReaderPage() {
  const { lessonId = '' } = useParams()
  return <LessonReader key={lessonId} lessonId={lessonId} />
}

function LessonReader({ lessonId }: { lessonId: string }) {
  const [detail, setDetail] = useState<LessonDetail | null>(null)
  const [sectionIndex, setSectionIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [reload, setReload] = useState(0)
  useDocumentTitle(detail?.lesson.title ?? 'Bible lesson')

  useEffect(() => {
    const controller = new AbortController()
    learningApi.detail(lessonId, controller.signal).then((result) => {
      setDetail(result)
      const position = result.revision.sections.findIndex((section) => section.id === result.progress?.sectionId)
      setSectionIndex(Math.max(position, 0))
    }).catch((reason: unknown) => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not open this lesson.')
    }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [lessonId, reload])

  const sections = detail?.revision.sections ?? []
  const section = sections[sectionIndex]
  const completed = Boolean(detail?.progress?.completedAt)

  async function moveTo(index: number) {
    if (!detail || !sections[index] || busy) return
    setBusy(true)
    setActionError(null)
    try {
      await learningApi.savePosition(lessonId, detail.revision.id, sections[index].id)
      setSectionIndex(index)
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : 'Could not save your place. Try again.')
    } finally { setBusy(false) }
  }

  async function complete() {
    if (!detail || busy || completed) return
    setBusy(true)
    setActionError(null)
    try {
      const result = await learningApi.complete(lessonId, detail.revision.id)
      setDetail({ ...detail, progress: { sectionId: sections[sectionIndex]?.id ?? null, completedAt: result.completedAt } })
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : 'Could not complete this lesson. Try again.')
    } finally { setBusy(false) }
  }

  return <main className="lesson-reader">
    <Link className="lesson-reader-back" to="/lessons">← All lessons</Link>
    {loading ? <output>Opening lesson…</output> : error ?
      <div role="alert"><p>{error}</p><Button variant="soft" onClick={() => { setLoading(true); setError(null); setReload((value) => value + 1) }}>Try again</Button></div> :
      !detail || !section ? <output>This lesson has no readable sections yet.</output> : <>
        <header className="lesson-reader-head">
          <p>{detail.lesson.scope === 'global' ? 'FaithLink lesson' : detail.lesson.churchName ?? 'Church lesson'}
            {detail.lesson.scope === 'church' && detail.lesson.publisherName ? ` · Published by ${detail.lesson.publisherName}` : ''}
            {' · '}Revision {detail.revision.number}</p>
          <h1>{detail.lesson.title}</h1>
          {detail.lesson.summary && <p>{detail.lesson.summary}</p>}
        </header>
        <article className="lesson-reader-content" aria-label={section.title}>
          <p className="lesson-reader-step">Section {sectionIndex + 1} of {sections.length}</p>
          <h2>{section.title}</h2>
          {section.scriptureReferences.length > 0 && <p className="lesson-reader-scripture">KJV references: {section.scriptureReferences.join(', ')}</p>}
          {section.body.split(/\n\n+/).map((paragraph, index) => <p key={`${section.id}-${index}`}>{paragraph}</p>)}
        </article>
        {actionError && <p role="alert">{actionError}</p>}
        <nav className="lesson-reader-actions" aria-label="Lesson sections">
          <Button variant="soft" disabled={sectionIndex === 0 || busy} onClick={() => moveTo(sectionIndex - 1)}>Previous</Button>
          {sectionIndex < sections.length - 1 ? <Button disabled={busy} onClick={() => moveTo(sectionIndex + 1)}>Next section</Button> :
            <Button disabled={busy || completed} onClick={complete}>{completed ? 'Completed' : busy ? 'Saving…' : 'Complete lesson'}</Button>}
        </nav>
        {completed && detail.quiz && <Link className="lesson-reader-quiz" to={`/quizzes/${detail.quiz.churchId}/${detail.quiz.id}`}>
          Continue to quiz →</Link>}
      </>}
  </main>
}
