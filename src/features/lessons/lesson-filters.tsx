import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import './lesson-filters.scss'

export const ALL_TOPICS = ''

type LessonFiltersProps = {
  query: string
  onQueryChange: (query: string) => void
  topic: string
  topics: readonly string[]
  onTopicChange: (topic: string) => void
  category: string | null
  categories: readonly string[]
  onCategoryChange: (category: string | null) => void
}

export function LessonFilters({
  query,
  onQueryChange,
  topic,
  topics,
  onTopicChange,
  category,
  categories,
  onCategoryChange,
}: LessonFiltersProps) {
  const chips: { label: string; value: string | null }[] = [
    { label: 'All', value: null },
    ...categories.map((value) => ({ label: value, value })),
  ]

  return (
    <div className="lesson-filters">
      <div className="lesson-filter-row">
        <Input
          type="search"
          aria-label="Search lessons"
          placeholder="Search lessons..."
          startIcon={Search}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <Select isCompactOnPhone aria-label="Topic" value={topic} onChange={(event) => onTopicChange(event.target.value)}>
          <option value={ALL_TOPICS}>All Topics</option>
          {topics.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </Select>
      </div>

      <fieldset className="lesson-chips">
        <legend className="visually-hidden">Category</legend>
        {chips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            aria-pressed={category === chip.value}
            className="lesson-chip"
            onClick={() => onCategoryChange(chip.value)}
          >
            {chip.label}
          </button>
        ))}
      </fieldset>
    </div>
  )
}
