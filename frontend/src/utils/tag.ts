export const getTagSlug = (tag: string): string =>
  encodeURIComponent(tag.replace(/^#/, '').trim().toLowerCase())

export const formatTagLabel = (tag: string): string =>
  tag.replace(/^#/, '').trim()