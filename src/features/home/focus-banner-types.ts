type BannerTone = 'amber' | 'green' | 'blue'
type BannerImage = { src: string; srcSet?: string; alt: string }
type BannerQuote = { text: string; reference: string }

export type BannerAction =
  | { type: 'link'; label: string; to: string }
  | { type: 'coming-soon'; label: string; feature: string }

/** Presentation data; API selection and date formatting belong outside the card. */
export type FeaturedContent = {
  id: string
  title: string
  status?: { label: string; tone: BannerTone }
  detail?: string
  image?: BannerImage
  quote?: BannerQuote
  action?: BannerAction
}

export type ActivitySummary = {
  title: string
  description?: string
  quote?: BannerQuote
  image?: BannerImage
  metrics: {
    id: string
    value: string
    label: string
    icon: 'flame' | 'star' | 'chart'
    tone: BannerTone
  }[]
}
