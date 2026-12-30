import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { LessonSection } from '@/features/lessons/learning-api'
import { useAsyncData } from '@/lib/use-async-data'
import { churchLessonApi } from './church-lesson-api'

type Props = { churchId: string; lessonId?: string; onClose: () => void; onSaved: () => void }

const slugFrom = (title: string) => title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100)

export function ChurchLessonEditor({ churchId, lessonId, onClose, onSaved }: Props) {
  const [id, setId] = useState(lessonId)
  const loaded = useAsyncData(() => id ? churchLessonApi.detail(churchId, id) : Promise.resolve(undefined), [churchId, id])
  const documents = useAsyncData(() => id ? churchLessonApi.documents(churchId, id) : Promise.resolve({ documents: [] }), [churchId, id])
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [sections, setSections] = useState<LessonSection[]>([])
  const [referenceText, setReferenceText] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [preview, setPreview] = useState(false)
  const [dirty, setDirty] = useState(false)

  /* eslint-disable react/set-state-in-effect -- A loaded revision seeds a separate editable form. */
  useEffect(() => {
    if (!loaded.data) return
    const revision = loaded.data.draftRevision ?? loaded.data.publishedRevision
    setTitle(revision?.title ?? loaded.data.lesson.title)
    setSummary(revision?.summary ?? loaded.data.lesson.summary ?? '')
    setSections(revision?.sections ?? [])
    setReferenceText(Object.fromEntries((revision?.sections ?? []).map((section) => [section.id, section.scriptureReferences.join(', ')])))
    setDirty(false)
  }, [loaded.data])
  /* eslint-enable react/set-state-in-effect */

  const changeSection = (index: number, patch: Partial<LessonSection>) => {
    setDirty(true)
    setSections((current) => current.map((section, at) => at === index ? { ...section, ...patch } : section))
  }
  const ordered = (items: LessonSection[]) => items.map((section, orderIndex) => ({ ...section, orderIndex }))
  const createSection = () => { setDirty(true); setSections((current) => [...current, {
    id: crypto.randomUUID(), title: `Section ${current.length + 1}`, body: '', scriptureReferences: [], orderIndex: current.length,
  }]) }
  const move = (index: number, direction: number) => { setDirty(true); setSections((current) => {
    const copy = [...current]
    const target = index + direction
    if (target < 0 || target >= copy.length) return current
    ;[copy[index], copy[target]] = [copy[target]!, copy[index]!]
    return ordered(copy)
  }) }
  const referencesFor = (section: LessonSection) => (referenceText[section.id] ?? section.scriptureReferences.join(', '))
    .split(',').map((reference) => reference.trim()).filter(Boolean)
  const close = () => { if (!dirty || window.confirm('Discard unsaved lesson changes?')) onClose() }

  async function saveDraft() {
    if (title.trim().length < 2) throw new Error('Enter a lesson title of at least two characters.')
    if (sections.some((section) => !section.title.trim() || !section.body.trim())) throw new Error('Add a heading and text to each section before saving.')
    const nextSections = ordered(sections.map((section) => ({ ...section, scriptureReferences: referencesFor(section) })))
    let currentId = id
    if (!currentId) {
      const slug = slugFrom(title)
      if (slug.length < 2) throw new Error('Use letters or numbers in the lesson title.')
      const created = await churchLessonApi.create(churchId, title.trim(), slug, summary.trim(), nextSections)
      currentId = created.lesson.id
      setId(currentId)
    } else {
      await churchLessonApi.update(churchId, currentId, { title: title.trim(), summary: summary.trim(),
        sections: nextSections, status: 'draft' })
    }
    setDirty(false)
    onSaved()
    setNotice('Draft saved. Members can only read a published version.')
    return currentId
  }

  async function act(action: 'save' | 'publish' | 'archive') {
    setBusy(true); setError(''); setNotice('')
    try {
      if (action === 'archive') {
        if (!id) throw new Error('Save this lesson before archiving it.')
        await churchLessonApi.update(churchId, id, { status: 'archived' })
        setNotice('Lesson archived. Members can no longer open it.')
      } else {
        if (action === 'publish' && !sections.length) throw new Error('Add at least one section before publishing.')
        const currentId = await saveDraft()
        if (action === 'publish') {
          await churchLessonApi.update(churchId, currentId, { status: 'published' })
          setNotice('Lesson published for this church’s members.')
        }
      }
      loaded.reload(); documents.reload(); onSaved()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save the lesson.') }
    finally { setBusy(false) }
  }

  async function importFile(file: File) {
    if (!id) { setError('Save the draft before uploading a document.'); return }
    if (sections.length && !window.confirm('Replace the current draft sections with this document?')) return
    setBusy(true); setError(''); setNotice('')
    try {
      const result = await churchLessonApi.importDocument(churchId, id, file)
      setSections(result.sections)
      setReferenceText(Object.fromEntries(result.sections.map((section) => [section.id, section.scriptureReferences.join(', ')])))
      setDirty(true)
      documents.reload()
      setNotice(`${result.document.originalName} was imported. Review every section before publishing.`)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not import this document.') }
    finally { setBusy(false) }
  }

  async function download(documentId: string) {
    if (!id) return
    try {
      const { url } = await churchLessonApi.download(churchId, id, documentId)
      window.location.assign(url)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not download this document.') }
  }

  if (loaded.isLoading && id && !loaded.data) return <output>Loading lesson draft…</output>
  if (loaded.error && !loaded.data) return <Alert variant="danger">Could not open this draft. <Button size="xs" onClick={loaded.reload}>Try again</Button></Alert>

  return <section className="space-y-5 rounded-card bg-surface p-4 shadow-raised sm:p-6" aria-label="Church lesson editor">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-semibold text-fg">{id ? 'Edit Bible lesson' : 'Create Bible lesson'}</h2>
      <Button variant="ghost" size="xs" onClick={close}>Close editor</Button>
    </div>
    {error && <Alert variant="danger">{error}</Alert>}
    {notice && <Alert variant="success">{notice}</Alert>}
    <label htmlFor="church-lesson-title" className="block space-y-1 text-sm font-medium">Lesson title
      <Input id="church-lesson-title" value={title} onChange={(event) => { setTitle(event.target.value); setDirty(true) }} maxLength={255} required />
    </label>
    <label htmlFor="church-lesson-summary" className="block space-y-1 text-sm font-medium">Description
      <textarea id="church-lesson-summary" className="min-h-24 w-full rounded-control bg-surface p-3 shadow-raised focus-visible:outline-2 focus-visible:outline-ring" value={summary}
        onChange={(event) => { setSummary(event.target.value); setDirty(true) }} maxLength={1000} />
    </label>
    <div className="space-y-2">
      <h3 className="font-semibold">Teaching material</h3>
      <p className="text-sm text-fg-muted">Write below, or save this draft and import a PDF or DOCX file (up to 10 MB). Legacy .doc files and scanned PDFs need manual entry.</p>
      <input aria-label="Import PDF or DOCX" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        disabled={busy || !id} onChange={(event) => { const file = event.target.files?.[0]; if (file) void importFile(file); event.target.value = '' }} />
    </div>
    {documents.data?.documents.map((document) => <div className="flex flex-wrap items-center gap-2 text-sm" key={document.id}>
      <span>{document.originalName} ({document.revisionStatus})</span>
      <Button variant="ghost" size="xs" onClick={() => void download(document.id)}>Download original</Button>
    </div>)}
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h3 className="font-semibold">Lesson sections</h3>
        <Button id="church-add-section" variant="soft" size="xs" onClick={createSection}>Add section</Button></div>
      {sections.map((section, index) => <div key={section.id} className="space-y-3 rounded-card bg-subtle p-3">
        <label htmlFor={`church-section-title-${section.id}`} className="block space-y-1 text-sm">Heading
          <Input id={`church-section-title-${section.id}`} value={section.title} onChange={(event) => changeSection(index, { title: event.target.value })} maxLength={255} />
        </label>
        <label htmlFor={`church-section-body-${section.id}`} className="block space-y-1 text-sm">Teaching text
          <textarea id={`church-section-body-${section.id}`} className="min-h-36 w-full rounded-control bg-surface p-3 focus-visible:outline-2 focus-visible:outline-ring" value={section.body}
            onChange={(event) => changeSection(index, { body: event.target.value })} maxLength={100000} />
        </label>
        <label htmlFor={`church-section-refs-${section.id}`} className="block space-y-1 text-sm">KJV references (comma separated)
          <Input id={`church-section-refs-${section.id}`} value={referenceText[section.id] ?? section.scriptureReferences.join(', ')}
            onChange={(event) => { setReferenceText((current) => ({ ...current, [section.id]: event.target.value })); setDirty(true) }} />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="xs" aria-label={`Move section ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)}>Move up</Button>
          <Button variant="ghost" size="xs" aria-label={`Move section ${index + 1} down`} disabled={index === sections.length - 1} onClick={() => move(index, 1)}>Move down</Button>
          <Button variant="ghost" size="xs" aria-label={`Remove section ${index + 1}`} onClick={() => {
            document.getElementById('church-add-section')?.focus()
            setSections((current) => ordered(current.filter((_, at) => at !== index)))
            setDirty(true)
          }}>Remove section</Button>
        </div>
      </div>)}
    </div>
    <div className="flex flex-wrap gap-2">
      <Button disabled={busy} onClick={() => void act('save')}>{busy ? 'Working…' : 'Save draft'}</Button>
      <Button variant="soft" disabled={!sections.length} aria-expanded={preview} aria-controls="church-lesson-preview" onClick={() => setPreview((value) => !value)}>{preview ? 'Hide preview' : 'Preview'}</Button>
      <Button disabled={busy || !sections.length} onClick={() => void act('publish')}>Publish</Button>
      {id && <Button variant="ghost" disabled={busy} onClick={() => void act('archive')}>Archive</Button>}
      {id && loaded.data?.publishedRevision && <Link to={`/lessons/${id}`}>Open published lesson</Link>}
    </div>
    {preview && <article id="church-lesson-preview" className="space-y-4 border-t pt-4" aria-label="Lesson preview">
      <h3 className="text-xl font-semibold">{title}</h3>{summary && <p>{summary}</p>}
      {sections.map((section) => <section key={section.id} className="space-y-2"><h4 className="font-semibold">{section.title}</h4>
        {referencesFor(section).length > 0 && <p className="text-sm">KJV: {referencesFor(section).join(', ')}</p>}
        {section.body.split(/\n\n+/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </section>)}
    </article>}
  </section>
}
