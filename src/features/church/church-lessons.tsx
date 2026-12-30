import { useState } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useAsyncData } from '@/lib/use-async-data'
import { churchLessonApi } from './church-lesson-api'
import { ChurchLessonEditor } from './church-lesson-editor'

type Props = { churchId: string; canManage: boolean }

export function ChurchLessons({ churchId, canManage }: Props) {
  const lessons = useAsyncData(() => churchLessonApi.list(churchId), [churchId])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  return <section className="space-y-5" aria-label="Church Bible Lessons">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl font-semibold text-fg">Bible Lessons</h2>
        <p className="text-sm text-fg-muted">Lessons published by this church for its members.</p></div>
      {canManage && <Button onClick={() => { setEditingId(null); setCreating(true) }}>Create lesson</Button>}
    </div>
    {(creating || editingId) && <ChurchLessonEditor key={editingId ?? 'new'} churchId={churchId} lessonId={editingId ?? undefined}
      onClose={() => { setEditingId(null); setCreating(false); lessons.reload() }} onSaved={lessons.reload} />}
    {Boolean(lessons.error) && <Alert variant="danger">Couldn’t load church lessons. <Button size="xs" onClick={lessons.reload}>Try again</Button></Alert>}
    {lessons.isLoading && !lessons.data && <output>Loading Bible lessons…</output>}
    {lessons.data && lessons.data.lessons.length === 0 && <p className="rounded-card bg-surface p-5 text-fg-muted shadow-raised">
      {canManage ? 'No lessons yet. Create a draft to start teaching your church.' : 'No Bible lessons have been published by this church yet.'}
    </p>}
    <ul className="space-y-3">{lessons.data?.lessons.map((lesson) => <li key={lesson.id} className="rounded-card bg-surface p-4 shadow-raised">
      <div className="flex flex-wrap items-start justify-between gap-3"><div>
        <h3 className="font-semibold">{lesson.title}</h3>
        {lesson.summary && <p className="text-sm text-fg-muted">{lesson.summary}</p>}
        {canManage && <p className="text-xs text-fg-muted">{lesson.status}</p>}
      </div><div className="flex flex-wrap gap-2">
        {lesson.status === 'published' && <Link aria-label={`Read ${lesson.title}`} to={`/lessons/${lesson.id}`}>Read lesson</Link>}
        {canManage && <Button variant="soft" size="xs" aria-label={`Edit ${lesson.title}`} onClick={() => { setCreating(false); setEditingId(lesson.id) }}>Edit lesson</Button>}
      </div></div>
    </li>)}</ul>
  </section>
}
