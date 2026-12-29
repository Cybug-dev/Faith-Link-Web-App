import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useDocumentTitle } from '@/lib/use-document-title'
import { LessonCard } from './lesson-card'
import { ALL_TOPICS, LessonFilters } from './lesson-filters'
import { learningApi, type LessonSummary } from './learning-api'
import './lessons-page.scss'

export function LessonsPage() {
  useDocumentTitle('Bible Learning')
  const [lessons, setLessons] = useState<LessonSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [moreError, setMoreError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [moreBusy, setMoreBusy] = useState(false)
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState(ALL_TOPICS)
  const [category, setCategory] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    learningApi.list(0, controller.signal).then(({ lessons: items }) => { setLessons(items); setHasMore(items.length === 20) })
      .catch((reason: unknown) => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not load lessons.') })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [reload])

  const categories = useMemo(() => [...new Set(lessons.map((item) => item.category).filter((item): item is string => Boolean(item)))].sort(), [lessons])
  const topics = useMemo(() => [...new Set(lessons.map((item) => item.topic).filter((item): item is string => Boolean(item)))].sort(), [lessons])
  const shown = lessons.filter((item) =>
    `${item.title} ${item.summary ?? ''} ${item.series ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!topic || item.topic === topic) && (!category || item.category === category))

  async function loadMore() {
    if (moreBusy) return
    setMoreBusy(true); setMoreError(null)
    try {
      const response = await learningApi.list(lessons.length)
      setLessons((current) => [...current, ...response.lessons])
      setHasMore(response.lessons.length === 20)
    } catch (reason) { setMoreError(reason instanceof Error ? reason.message : 'Could not load more lessons. Try again.') }
    finally { setMoreBusy(false) }
  }

  return <div className="lessons-page">
    <header><h1 className="lessons-title">Bible Learning</h1><p className="lessons-subtitle">Explore lessons and grow in God’s word.</p></header>
    <LessonFilters query={query} onQueryChange={setQuery} topic={topic} topics={topics} onTopicChange={setTopic}
      category={category} categories={categories} onCategoryChange={setCategory} />
    <output className="lessons-count">{shown.length} lessons shown</output>
    {loading ? <output>Loading lessons…</output> : error ?
      <div className="lessons-empty" role="alert"><p>{error}</p><Button variant="soft" size="xs" onClick={() => { setLoading(true); setError(null); setReload((value) => value + 1) }}>Try again</Button></div> :
      shown.length ? <><ul aria-label="Lessons" className="lessons-grid">{shown.map((item) =>
        <li key={item.id}><LessonCard lesson={item} /></li>)}</ul>
        {moreError && <p role="alert">{moreError}</p>}
        {hasMore && <Button variant="soft" disabled={moreBusy} onClick={loadMore}>{moreBusy ? 'Loading…' : 'Load more lessons'}</Button>}</> :
        <div className="lessons-empty"><output>{lessons.length ? 'No lessons match your filters.' : 'No published lessons are available yet.'}</output>
          {moreError && <p role="alert">{moreError}</p>}
          {lessons.length > 0 && <Button variant="soft" size="xs" onClick={() => { setQuery(''); setTopic(''); setCategory(null) }}>Clear filters</Button>}
          {hasMore && <Button variant="soft" size="xs" disabled={moreBusy} onClick={loadMore}>{moreBusy ? 'Loading…' : 'Load more lessons'}</Button>}</div>}
  </div>
}
