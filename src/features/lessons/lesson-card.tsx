import { BookOpen } from 'lucide-react'
import { Link } from 'react-router'
import type { LessonSummary } from './learning-api'
import './lesson-card.scss'

export function LessonCard({ lesson }: { lesson: LessonSummary }) {
  return <Link className="lesson-card" to={`/lessons/${encodeURIComponent(lesson.id)}`}>
    <span className="lesson-photo-frame">
      {lesson.coverImageUrl ? <img className="lesson-photo" src={lesson.coverImageUrl} alt="" loading="lazy" /> :
        <span className="lesson-photo lesson-photo-placeholder" aria-hidden="true"><BookOpen size={32} /></span>}
    </span>
    <span className="lesson-title">{lesson.title}</span>
    <span className="lesson-meta">{lesson.series ?? lesson.category ?? 'Bible lesson'} · {lesson.scope === 'global' ? 'FaithLink' : 'Your church'}</span>
    <span className="lesson-progress">{lesson.completedAt ? 'Completed' : 'Open lesson'}</span>
  </Link>
}
